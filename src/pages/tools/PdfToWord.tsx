import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import DocLayout from '../../components/DocLayout';
import type { PDFPageProxy, PDFDocumentProxy, PDFDocumentLoadingTask } from 'pdfjs-dist/types/src/display/api';
import { loadPdfJs } from '../../lib/pdfjs';
import { copyPdfArrayBuffer, copyPdfData, inspectPdf, ProtectedPdfError } from '../../lib/pdf';
import { groupItemsIntoLines, groupLinesIntoParagraphs, buildDocx, type PdfTextItem } from '../../lib/wordExport';
import { MAX_OCR_PAGES, needsPageOcr, ocrRenderScale, ocrParagraphs } from '../../lib/ocrPolicy';
import type { OcrLanguage } from '../../lib/ocr';

interface WordFile {
  file: File;
  name: string;
  size: number;
  pageCount: number;
  buffer: ArrayBuffer;
}

const PdfToWord: React.FC = () => {
  const location = useLocation();
  const isEn = location.pathname.startsWith('/en');

  const [file, setFile] = useState<WordFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [language, setLanguage] = useState<OcrLanguage>('eng');
  const [forceOcr, setForceOcr] = useState(false);
  const [notice, setNotice] = useState('');
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await loadFile(e.target.files[0]);
    }
  };

  const loadFile = async (selectedFile: File) => {
    if (processing) return;
    if (selectedFile.size > 100 * 1024 * 1024) {
      alert(isEn ? 'Choose a PDF under 100 MB.' : '100MB 이하 PDF를 선택해 주세요.');
      return;
    }
    if (selectedFile.type !== 'application/pdf' && !selectedFile.name.toLowerCase().endsWith('.pdf')) {
      alert(isEn ? 'Not a valid PDF file.' : '올바른 형식의 PDF 파일이 아닙니다.');
      return;
    }

    setProcessing(true);
    setProgressText(isEn ? 'Analyzing file...' : '파일 분석 중...');
    try {
      const buffer = await selectedFile.arrayBuffer();
      const inspected = await inspectPdf(buffer);

      setFile({
        file: selectedFile,
        name: selectedFile.name,
        size: selectedFile.size,
        pageCount: inspected.pageCount,
        buffer: copyPdfArrayBuffer(inspected.bytes)
      });
    } catch (err: unknown) {
      console.error(err);
      if (err instanceof ProtectedPdfError) {
        alert(isEn
          ? 'This PDF file is protected and cannot be loaded. Please upload a document that is not protected.'
          : '이 PDF 파일은 비밀번호로 보호되어 있어 로드할 수 없습니다. 암호가 걸려 있지 않은 문서를 업로드해 주십시오.');
      } else {
        alert(isEn ? 'An error occurred while loading the PDF file.' : 'PDF 파일을 로드하는 동안 에러가 발생했습니다.');
      }
    } finally {
      setProcessing(false);
      setProgressText('');
    }
  };

  const extractPageParagraphs = async (page: PDFPageProxy) => {
    const content = await page.getTextContent();
    const items: PdfTextItem[] = [];

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const fontSize = Math.hypot(item.transform[2], item.transform[3]) || item.height;
      items.push({
        str: item.str,
        x: item.transform[4],
        y: item.transform[5],
        width: item.width,
        fontSize
      });
    }

    const viewport = page.getViewport({ scale: 1 });
    return {
      section: { widthPt: viewport.width, heightPt: viewport.height },
      paragraphs: groupLinesIntoParagraphs(groupItemsIntoLines(items))
    };
  };

  const executeConvert = async () => {
    if (!file || processing) return;
    const run = new AbortController();
    controller.current = run;
    let pdf: PDFDocumentProxy | undefined;
    let loadingTask: PDFDocumentLoadingTask | undefined;
    let ocr: Awaited<ReturnType<typeof import('../../lib/ocr')['createOcrSession']>> | undefined;
    let ocrPageCount = 0;
    const emptyPages: number[] = [];
    setNotice('');
    setProcessing(true);
    try {
      const pdfjsLib = await loadPdfJs();
      loadingTask = pdfjsLib.getDocument({ data: copyPdfData(file.buffer) });
      pdf = await loadingTask.promise;
      run.signal.throwIfAborted();

      const sections: { widthPt: number; heightPt: number }[] = [];
      const pageParagraphs: string[][] = [];
      let totalChars = 0;

      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        setProgressText(isEn
          ? `Extracting text: page ${pageNumber} of ${pdf.numPages}...`
          : `텍스트 추출 중: ${pdf.numPages}페이지 중 ${pageNumber}페이지...`);

        const page = await pdf.getPage(pageNumber);
        try {
          run.signal.throwIfAborted();
          const extracted = await extractPageParagraphs(page);
          if (needsPageOcr(extracted.paragraphs, forceOcr)) {
            ocrPageCount += 1;
            if (ocrPageCount > MAX_OCR_PAGES) throw new Error(isEn
              ? 'OCR supports up to 30 pages per conversion. Split this PDF into smaller files and try again.'
              : 'OCR은 한 번에 30페이지까지 지원합니다. PDF를 나누어 다시 변환해 주세요.');
            const report = (value: number) => setProgressText(isEn
              ? `OCR: page ${pageNumber} of ${pdf!.numPages} · ${Math.round(value * 100)}%`
              : `OCR: ${pdf!.numPages}페이지 중 ${pageNumber}페이지 · ${Math.round(value * 100)}%`);
            report(0);
            if (!ocr) {
              const { createOcrSession } = await import('../../lib/ocr');
              ocr = await createOcrSession(language, run.signal, (value) => setProgressText(isEn
                ? `Preparing OCR engine and language data · ${Math.round(value * 100)}%`
                : `OCR 엔진·언어 데이터 준비 중 · ${Math.round(value * 100)}%`));
            }
            run.signal.throwIfAborted();
            const viewport = page.getViewport({ scale: ocrRenderScale(extracted.section.widthPt, extracted.section.heightPt) });
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.floor(viewport.width));
            canvas.height = Math.max(1, Math.floor(viewport.height));
            const context = canvas.getContext('2d');
            if (!context) throw new Error('Canvas unavailable');
            try {
              const rendering = page.render({ canvasContext: context, canvas, viewport, background: '#ffffff' });
              const cancelRender = () => rendering.cancel();
              run.signal.addEventListener('abort', cancelRender, { once: true });
              try { await rendering.promise; } finally { run.signal.removeEventListener('abort', cancelRender); }
              extracted.paragraphs = ocrParagraphs(await ocr.recognize(canvas, report));
            } finally { canvas.width = 0; canvas.height = 0; }
          }
          sections.push(extracted.section);
          pageParagraphs.push(extracted.paragraphs);
          const chars = extracted.paragraphs.join('').replace(/\s/g, '').length;
          totalChars += chars;
          if (chars === 0) emptyPages.push(pageNumber);
        } finally {
          page.cleanup();
        }
      }

      if (totalChars === 0) {
        alert(isEn
          ? 'No readable text was found. Try a clearer scan and check the OCR language.'
          : '읽을 수 있는 글자를 찾지 못했습니다. 더 선명한 파일과 OCR 언어를 확인해 주세요.');
        return;
      }

      setProgressText(isEn ? 'Building DOCX document...' : 'DOCX 문서 생성 중...');
      const docxBytes = await buildDocx(pageParagraphs, sections[0] ?? { widthPt: 595, heightPt: 842 });
      run.signal.throwIfAborted();
      const baseName = file.name.replace(/\.[^/.]+$/, '');
      downloadFile(new Blob([copyPdfArrayBuffer(docxBytes)], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), `${baseName}.docx`);
      setNotice(emptyPages.length > 0
        ? (isEn ? `Downloaded. No text was recovered on pages ${emptyPages.join(', ')}. Check the result against the original.` : `다운로드 완료. ${emptyPages.join(', ')}페이지에서 글자를 찾지 못했습니다. 원본과 비교해 주세요.`)
        : (isEn ? 'Downloaded. Review OCR spelling, numbers and reading order before use.' : '다운로드 완료. OCR 글자·숫자·읽기 순서를 확인해 주세요.'));
    } catch (err) {
      if (run.signal.aborted) setNotice(isEn ? 'Conversion cancelled.' : '변환을 취소했습니다.');
      else {
        console.error(err);
        alert(err instanceof Error ? err.message : (isEn ? 'Conversion failed. Please try again.' : '변환에 실패했습니다. 다시 시도해 주세요.'));
      }
    } finally {
      ocr?.close();
      await loadingTask?.destroy().catch(() => {});
      controller.current = null;
      setProcessing(false);
      setProgressText('');
    }
  };

  const downloadFile = (data: Blob, filename: string) => {
    const url = URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await loadFile(e.dataTransfer.files[0]);
    }
  };

  const removeFile = () => {
    setFile(null);
  };

  const instructions = isEn ? [
    'Choose a text PDF or scanned PDF under 100 MB.',
    'Choose English or English + Korean for OCR, then click Convert to Word. Pages without usable text are recognized automatically.',
    'For pages containing both selectable text and text inside pictures, select OCR every page. OCR supports up to 30 pages per conversion.',
    'The generated DOCX file downloads automatically to your device.'
  ] : [
    '100MB 이하의 텍스트 또는 스캔 PDF를 선택합니다.',
    'OCR 언어를 선택하고 [Word로 변환]을 누릅니다. 글자가 없는 페이지는 자동으로 OCR 인식합니다.',
    '선택 가능한 글자와 사진 속 글자가 함께 있으면 [모든 페이지 OCR]을 선택하세요. 한 번에 OCR 30페이지까지 지원합니다.',
    '생성된 DOCX 파일이 자동으로 기기에 다운로드됩니다.'
  ];

  const caveats = isEn ? [
    'OCR (beta) recovers printed English and Korean text. Accuracy depends on scan quality; handwriting, equations and small text may not be recognized correctly.',
    'Tables, columns, images, and multi-column layouts are simplified into sequential paragraphs, so complex layouts need manual touch-up in Word.',
    'Complex layout conversion is experimental: table cells and original columns are not preserved. Fonts, colors and spacing may differ. Review the Word document before use.',
    'OCR downloads its engine and language data from jsDelivr on first use. Internet access is required for these downloads; your document stays in your browser.'
  ] : [
    'OCR(베타)은 영어·한글 인쇄 문자를 인식합니다. 손글씨, 수식, 작은 글자와 흐린 사진은 정확히 인식되지 않을 수 있습니다.',
    '표, 다단, 이미지, 복잡한 레이아웃은 순차적 문단으로 단순화되므로 Word에서 수동 정리가 필요할 수 있습니다.',
    '복잡한 배치 변환은 테스트 단계입니다. 표의 셀과 원래 다단 구성이 유지되지 않으며 글꼴·색상·간격도 달라질 수 있습니다. 결과를 확인해 주세요.',
    '처음 OCR을 사용할 때 jsDelivr에서 엔진과 언어 데이터를 내려받으므로 인터넷 연결이 필요합니다. 문서 파일은 브라우저 안에서 처리됩니다.'
  ];

  const faqs = isEn ? [
    {
      question: 'Can scanned PDFs be converted to Word?',
      answer: 'Yes. Pages with little or no selectable text use OCR to recover editable paragraphs. English is the default; choose English + Korean for Korean documents. Use OCR every page when a page mixes text and pictures of text. Tables, columns and images are not reproduced as their original objects.'
    },
    {
      question: 'How does the converter rebuild paragraphs?',
      answer: 'For text PDFs, items are grouped into lines by vertical position, then into paragraphs by line spacing. This can mix columns or move captions out of order. For scanned pages, paragraphs come from OCR. Compare the reading order with the source and edit it in Word when needed.'
    },
    {
      question: 'Is the Word file generated on a server?',
      answer: 'No. The DOCX package is assembled in your browser memory from the text extracted in your browser. The PDF is not uploaded, and the converted file is saved directly to your device.'
    }
  ] : [
    {
      question: '스캔한 PDF도 Word로 변환되나요?',
      answer: '네. 선택 가능한 글자가 거의 없는 페이지는 OCR로 인식해 편집 가능한 문단으로 만듭니다. 기본 언어는 영어이며 한글 문서는 영어+한글을 선택하세요. 사진 속 글자가 섞인 문서는 모든 페이지 OCR을 사용할 수 있습니다. 표·다단·이미지는 원래 형태로 복원되지 않습니다.'
    },
    {
      question: '문단은 어떻게 다시 만들어지나요?',
      answer: '텍스트 PDF는 글자의 세로 좌표로 줄을 묶고 줄 간격에 따라 문단을 나눕니다. 다단이나 그림 설명은 읽기 순서가 섞일 수 있습니다. 스캔 페이지는 OCR 결과에서 문단을 만듭니다. 원본과 비교하고 필요한 부분은 Word에서 수정하세요.'
    },
    {
      question: 'Word 파일이 서버에서 만들어지나요?',
      answer: '아니요. DOCX 패키지는 브라우저에서 추출한 텍스트로 브라우저 메모리 안에서 조립됩니다. PDF가 업로드되지 않으며 변환 결과 파일은 바로 사용자 기기에 저장됩니다.'
    }
  ];

  const relatedTools = isEn ? [
    { name: 'PDF to JPG', path: '/en/pdf-to-jpg', desc: 'Render PDF pages into high-resolution JPG images.' },
    { name: 'PDF Metadata Viewer', path: '/en/pdf-metadata-viewer', desc: 'Check the properties recorded in the source PDF.' }
  ] : [
    { name: 'PDF JPG 변환', path: '/pdf-to-jpg', desc: 'PDF 페이지를 고화질 JPG 이미지로 렌더링합니다.' },
    { name: 'PDF 메타데이터 확인', path: '/pdf-metadata-viewer', desc: '원본 PDF에 기록된 문서 정보를 먼저 확인합니다.' }
  ];

  return (
    <DocLayout
      seoTitle={isEn ? 'PDF to Word - Convert PDF to editable DOCX online | PDFFlow' : 'PDF to Word - PDF를 편집 가능한 Word(DOCX)로 변환 | PDFFlow'}
      seoDesc={isEn ? 'Convert text and scanned PDFs to editable Word in your browser. English and Korean OCR, no document uploads. Complex layouts may need editing.' : '텍스트·스캔 PDF를 브라우저에서 편집 가능한 Word로 변환합니다. 영어·한글 OCR 지원, 문서 업로드 없음. 복잡한 서식은 수정이 필요할 수 있습니다.'}
      title={isEn ? 'PDF to Word' : 'PDF Word 변환'}
      description={isEn ? 'Convert text or scanned PDFs into editable Word documents. English and Korean OCR runs in your browser.' : '텍스트·스캔 PDF를 편집 가능한 Word로 바꿉니다. 영어·한글 OCR이 브라우저에서 실행됩니다.'}
      instructions={instructions}
      caveats={caveats}
      faqs={faqs}
      relatedTools={relatedTools}
    >
      {!file ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center transition cursor-pointer ${
            isDragOver ? 'border-violet-500 bg-violet-50/50' : 'border-slate-300 hover:border-violet-500 hover:bg-slate-50'
          }`}
        >
          <input
            type="file"
            disabled={processing}
            accept=".pdf"
            onChange={handleFileChange}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
          <div className="text-4xl mb-4">📝</div>
          <p className="text-sm font-semibold text-slate-800">
            {isEn ? 'Drag and drop a PDF file here, or click to browse' : '변환할 PDF 파일을 드래그하거나 클릭하여 추가하세요'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {processing ? progressText : (isEn ? 'Text or scanned PDF · Up to 100 MB · OCR up to 30 pages' : '텍스트·스캔 PDF · 최대 100MB · OCR 최대 30페이지')}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-sm font-semibold text-slate-700">
              {isEn ? 'Target PDF File' : '변환 대상 파일'}
            </span>
            <button
              onClick={removeFile}
              disabled={processing}
              className="text-xs font-semibold text-red-500 hover:text-red-700 hover:bg-red-50 px-2.5 py-1 rounded"
            >
              {isEn ? 'Change File' : '파일 변경'}
            </button>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <span className="text-3xl">📄</span>
            <div className="min-w-0 flex-grow">
              <p className="text-sm font-bold text-slate-900 truncate" title={file.name}>
                {file.name}
              </p>
              <p className="text-xs text-slate-500">
                {formatBytes(file.size)} • {isEn ? `Total ${file.pageCount} pages` : `총 ${file.pageCount} 페이지`}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-5 bg-white">
            <label className="block text-sm font-semibold text-slate-800" htmlFor="ocr-language">{isEn ? 'OCR language' : 'OCR 언어'}</label>
            <select id="ocr-language" value={language} disabled={processing} onChange={(e) => setLanguage(e.target.value as OcrLanguage)} className="mt-2 mb-4 rounded border border-slate-300 p-2 text-sm">
              <option value="eng">English</option>
              <option value="eng+kor">English + Korean (한국어)</option>
            </select>
            <label className="mb-4 flex gap-2 text-sm text-slate-700"><input type="checkbox" checked={forceOcr} disabled={processing} onChange={(e) => setForceOcr(e.target.checked)} />{isEn ? 'OCR every page (for mixed text and images)' : '모든 페이지 OCR (글자와 사진이 섞인 문서)'}</label>
            <h3 className="text-sm font-bold text-slate-900">
              {isEn ? 'Conversion notes' : '변환 방식 요약'}
            </h3>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
              {(isEn
                ? ['Your PDF stays in your browser', 'OCR engine and languages download from jsDelivr when needed; internet required on first use', 'OCR is beta. Tables and columns become plain paragraphs; original formatting may not be preserved. Review the result.']
                : ['PDF 파일은 브라우저 안에서 처리됩니다', 'OCR 엔진·언어 데이터를 jsDelivr에서 내려받습니다. 첫 사용 시 인터넷이 필요합니다', 'OCR은 베타 기능입니다. 표·다단은 일반 문단으로 변환되어 원본 서식이 유지되지 않을 수 있습니다. 결과를 확인해 주세요.']
              ).map((item) => (
                <li key={item} className="flex gap-2"><span className="text-violet-600">✓</span><span>{item}</span></li>
              ))}
            </ul>
            <a href="/licenses/ocr-notices.txt" className="mt-3 inline-block text-xs text-violet-700 underline">{isEn ? 'OCR open-source notices' : 'OCR 오픈소스 고지'}</a>
          </div>

          {notice && <p role="status" className="text-sm text-slate-700">{notice}</p>}
          <div className="flex justify-end gap-3">
            {processing && <button onClick={() => controller.current?.abort()} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">{isEn ? 'Cancel' : '취소'}</button>}
            <button
              onClick={executeConvert}
              disabled={processing}
              className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-700 disabled:bg-violet-400 disabled:cursor-not-allowed transition flex items-center gap-2"
            >
              {processing ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  {progressText || (isEn ? 'Converting...' : '변환 중...')}
                </>
              ) : (
                isEn ? 'Convert to Word' : 'Word로 변환'
              )}
            </button>
          </div>
        </div>
      )}
    </DocLayout>
  );
};

export default PdfToWord;
