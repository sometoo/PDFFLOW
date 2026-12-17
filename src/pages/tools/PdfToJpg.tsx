import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import DocLayout from '../../components/DocLayout';
import DoneNotice, { type DoneInfo } from '../../components/DoneNotice';
import type { PDFDocumentProxy } from 'pdfjs-dist/types/src/display/api';
import { loadPdfJs } from '../../lib/pdfjs';
import { copyPdfArrayBuffer, copyPdfData } from '../../lib/pdf';

interface PdfFile {
  file: File;
  name: string;
  size: number;
  pageCount: number;
  buffer: ArrayBuffer;
}

const PdfToJpg: React.FC = () => {
  const location = useLocation();
  const isEn = location.pathname.startsWith('/en');

  const [file, setFile] = useState<PdfFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState<DoneInfo | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [convertMode, setConvertMode] = useState<'all' | 'range'>('all');
  const [rangeInput, setRangeInput] = useState('');
  const [progressText, setProgressText] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await loadFile(e.target.files[0]);
    }
  };

  const loadFile = async (selectedFile: File) => {
    if (selectedFile.type !== 'application/pdf' && !selectedFile.name.toLowerCase().endsWith('.pdf')) {
      alert(isEn ? 'Not a valid PDF file.' : '올바른 형식의 PDF 파일이 아닙니다.');
      return;
    }

    setProcessing(true);
    setDone(null);
    setProgressText(isEn ? 'Analyzing file...' : '파일 분석 중...');
    try {
      const buffer = await selectedFile.arrayBuffer();
      // Load document using pdfjs
      const pdfjsLib = await loadPdfJs();
      const loadingTask = pdfjsLib.getDocument({ data: copyPdfData(buffer) });
      const pdf = await loadingTask.promise;
      const pageCount = pdf.numPages;

      setFile({
        file: selectedFile,
        name: selectedFile.name,
        size: selectedFile.size,
        pageCount,
        buffer: copyPdfArrayBuffer(buffer)
      });
    } catch (err: unknown) {
      console.error(err);
      if (err instanceof Error && (err.message.includes('encrypted') || err.message.includes('password'))) {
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
    setRangeInput('');
  };

  const executeConvert = async () => {
    if (!file) return;

    setProcessing(true);
    setDone(null);
    try {
      const pdfjsLib = await loadPdfJs();
      const loadingTask = pdfjsLib.getDocument({ data: copyPdfData(file.buffer) });
      const pdf = await loadingTask.promise;
      const baseName = file.name.replace(/\.[^/.]+$/, "");

      let pagesToRender: number[] = [];

      if (convertMode === 'all') {
        for (let i = 1; i <= file.pageCount; i++) {
          pagesToRender.push(i);
        }
      } else {
        // Parse range input
        const rangeStr = rangeInput.trim();
        if (!rangeStr) {
          alert(isEn ? 'Please enter the page ranges to convert. (e.g. 1, 3, 5-8)' : '변환할 페이지 범위를 입력해 주세요. (예: 1, 3, 5-8)');
          setProcessing(false);
          return;
        }

        const parts = rangeStr.split(',');
        for (let part of parts) {
          part = part.trim();
          if (!part) continue;

          if (/^\d+$/.test(part)) {
            const pageNum = parseInt(part, 10);
            if (pageNum < 1 || pageNum > file.pageCount) {
              alert(isEn 
                ? `Page number out of bounds. Must be between 1 and ${file.pageCount}.` 
                : `페이지 범위를 벗어났습니다. 1부터 ${file.pageCount} 사이의 숫자여야 합니다.`);
              setProcessing(false);
              return;
            }
            pagesToRender.push(pageNum);
          } else if (/^(\d+)\s*-\s*(\d+)$/.test(part)) {
            const match = part.match(/^(\d+)\s*-\s*(\d+)$/);
            if (match) {
              const start = parseInt(match[1], 10);
              const end = parseInt(match[2], 10);

              if (start < 1 || end > file.pageCount || start > end) {
                alert(isEn 
                  ? `Invalid range: ${part}. (Total pages: ${file.pageCount})` 
                  : `유효하지 않은 범위입니다: ${part}. (전체 페이지 수: ${file.pageCount})`);
                setProcessing(false);
                return;
              }

              for (let i = start; i <= end; i++) {
                pagesToRender.push(i);
              }
            }
          } else {
            alert(isEn 
              ? `Invalid page range format: "${part}". (e.g. 1, 3, 5-8)` 
              : `올바르지 않은 페이지 범위 형식입니다: "${part}". (예: 1, 3, 5-8)`);
            setProcessing(false);
            return;
          }
        }
      }

      // Remove duplicates and sort
      pagesToRender = Array.from(new Set(pagesToRender)).sort((a, b) => a - b);

      if (pagesToRender.length === 0) {
        alert(isEn ? 'No pages specified for conversion.' : '변환할 페이지가 지정되지 않았습니다.');
        setProcessing(false);
        return;
      }

      // Start rendering loop
      if (pagesToRender.length === 1) {
        const pageNum = pagesToRender[0];
        setProgressText(isEn ? `Rendering page ${pageNum}...` : `페이지 ${pageNum} 렌더링 중...`);
        const imgBlob = await renderPageToBlob(pdf, pageNum);
        if (imgBlob) {
          downloadFile(imgBlob, `${baseName}_page-${pageNum}.jpg`);
        }
      } else {
        const { default: JSZip } = await import('jszip');
        const zip = new JSZip();

        for (let idx = 0; idx < pagesToRender.length; idx++) {
          const pageNum = pagesToRender[idx];
          setProgressText(isEn 
            ? `Rendering page ${pageNum}... (${idx + 1}/${pagesToRender.length})` 
            : `페이지 ${pageNum} 렌더링 중... (${idx + 1}/${pagesToRender.length})`);
          
          const imgBlob = await renderPageToBlob(pdf, pageNum);
          if (imgBlob) {
            zip.file(`page-${pageNum}.jpg`, imgBlob);
          }
        }

        setProgressText(isEn ? 'Creating ZIP archive...' : '압축 파일 생성 중...');
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        downloadFile(zipBlob, `${baseName}_images.zip`);
        setDone((prev) => prev && { ...prev, files: pagesToRender.length });
      }

    } catch (err) {
      console.error(err);
      alert(isEn ? 'An error occurred during PDF conversion.' : 'PDF 변환 도중 에러가 발생했습니다.');
    } finally {
      setProcessing(false);
      setProgressText('');
    }
  };

  const renderPageToBlob = async (pdf: PDFDocumentProxy, pageNum: number): Promise<Blob | null> => {
    try {
      const page = await pdf.getPage(pageNum);
      // High-quality rendering scale
      const viewport = page.getViewport({ scale: 2.0 });
      
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      if (!context) return null;

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      const renderContext = {
        canvas,
        canvasContext: context,
        viewport: viewport
      };

      await page.render(renderContext).promise;

      return new Promise<Blob | null>((resolve) => {
        canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.9);
      });
    } catch (err) {
      console.error(`Page ${pageNum} render error:`, err);
      return null;
    }
  };

  const downloadFile = (data: Blob, filename: string) => {
    setDone({ fileName: filename, bytes: data.size });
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

  const instructions = isEn ? [
    'Choose the PDF you want as images, either by dropping it on the box above or by tapping the box.',
    'Choose Convert all pages, or choose Convert specific pages and type the page numbers, for example 1, 3, 5.',
    'Press Convert to JPG.',
    'A single page downloads as a JPG named after your file. Several pages arrive together in a ZIP.'
  ] : [
    '이미지로 바꿀 PDF를 위 상자에 놓거나 상자를 눌러 고릅니다.',
    '"모든 페이지 변환"을 고르거나, "특정 페이지 지정"을 고른 뒤 1, 3, 5처럼 번호를 입력합니다.',
    '[JPG로 변환하기] 버튼을 누릅니다.',
    '한 페이지는 원본 이름이 붙은 JPG 하나로, 여러 페이지는 ZIP 파일 하나로 내려받습니다.'
  ];

  const caveats = isEn ? [
    'Pages are drawn at twice their normal size before saving. Text stays sharp, but long documents take longer.',
    'A JPG is a picture of the page, so its text cannot be selected, copied or searched.',
    'Password-protected or encrypted PDFs cannot be opened. Use an unprotected copy you are allowed to convert.'
  ] : [
    '저장하기 전에 페이지를 원래 크기의 2배로 그립니다. 글씨는 선명해지지만 긴 문서는 시간이 더 걸립니다.',
    'JPG는 페이지를 찍은 그림이라 글자를 선택하거나 복사하거나 검색할 수 없습니다.',
    '암호가 걸리거나 암호화된 PDF는 열 수 없습니다. 변환 권한이 있는 보호 해제 사본을 사용하세요.'
  ];

  const faqs = isEn ? [
    {
      question: 'Will there be severe quality loss during the PDF to JPG conversion?',
      answer: 'Pages are rendered at 2× scale, equivalent to about 144 pixels per inch at the PDF page size, then saved as JPEG at quality 90%. JPEG is lossy; small text and low-resolution scans may look less clear. Check a sample page before converting a large document.'
    },
    {
      question: 'How are the output image filenames structured in the ZIP archive?',
      answer: 'Inside the ZIP, each image is named after its page number, such as page-1.jpg and page-2.jpg. A single converted page is named after your PDF instead, for example report_page-3.jpg.'
    },
    {
      question: 'Can I convert a PDF with hundreds of pages?',
      answer: 'Yes, but every page is drawn by your own device, so hundreds of pages can take a long time and may run out of memory on a phone. Converting about 30 pages at a time with the specific pages option is more reliable.'
    }
  ] : [
    {
      question: 'PDF를 이미지로 변환할 때 화질 저하가 심한가요?',
      answer: 'PDF 페이지 크기를 기준으로 약 144ppi에 해당하는 2배 배율로 렌더링하고 JPEG 품질 90%로 저장합니다. JPEG는 손실 압축이므로 작은 글자나 저해상도 스캔은 흐려질 수 있습니다. 많은 페이지를 변환하기 전에 한 장을 먼저 확인하세요.'
    },
    {
      question: '추출된 개별 이미지 파일들의 파일명은 어떻게 되나요?',
      answer: 'ZIP 안의 이미지는 page-1.jpg, page-2.jpg처럼 페이지 번호로 이름이 붙습니다. 한 페이지만 변환하면 report_page-3.jpg처럼 PDF 이름을 딴 파일 하나가 저장됩니다.'
    },
    {
      question: '한 번에 수백 장의 PDF를 변환하는 것도 기기 내에서 처리되나요?',
      answer: '네. 다만 모든 페이지를 사용자의 기기가 직접 그리므로 수백 페이지는 오래 걸리고 휴대폰에서는 메모리가 부족할 수 있습니다. "특정 페이지 지정"으로 30페이지 안팎씩 나눠 변환하는 편이 안정적입니다.'
    }
  ];

  const relatedTools = isEn ? [
    { name: 'JPG to PDF', path: '/en/jpg-to-pdf/', desc: 'Combine multiple images into a single PDF document.' },
    { name: 'Extract PDF Pages', path: '/en/pdf-extract-pages/', desc: 'Extract specific pages and compile them into a new PDF.' }
  ] : [
    { name: 'JPG PDF 변환', path: '/jpg-to-pdf/', desc: '여러 장의 촬영 이미지를 PDF 문서로 병합합니다.' },
    { name: 'PDF 페이지 추출', path: '/pdf-extract-pages/', desc: '필요한 페이지만 골라 새로운 PDF로 조립합니다.' }
  ];

  return (
    <DocLayout
      seoTitle={isEn ? "PDF to JPG - Convert PDF pages to JPG online | PDFFlow" : "PDF JPG 변환 - PDF 페이지를 이미지로 저장 | PDFFlow"}
      seoDesc={isEn ? "Convert PDF pages to JPG images in your browser. Download one image or package multiple selected pages in a ZIP archive." : "PDF 페이지를 브라우저에서 JPG 이미지로 변환하세요. 여러 페이지는 ZIP 파일로 내려받을 수 있습니다."}
      title={isEn ? "PDF to JPG" : "PDF JPG 변환"}
      description={isEn ? "Render selected PDF pages as high-resolution JPG images and download them individually or in a ZIP." : "선택한 PDF 페이지를 고해상도 JPG 이미지로 렌더링하고 개별 파일 또는 ZIP으로 저장하세요."}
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
            accept=".pdf"
            onChange={handleFileChange}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
          <div className="text-4xl mb-4">📷</div>
          <p className="text-sm font-semibold text-slate-800">
            {isEn ? 'Drag and drop a PDF file here, or click to browse' : '이미지로 변환할 PDF 파일을 드래그하거나 클릭하여 추가하세요'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isEn ? 'Add a single PDF file to render pages.' : '개별 페이지 렌더링을 위해 단일 PDF 파일을 등록합니다.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-sm font-semibold text-slate-700">
              {isEn ? 'Target PDF File' : '변환 대기 대상'}
            </span>
            <button 
              onClick={removeFile}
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

          {/* Form Options */}
          <div className="space-y-4 rounded-xl border border-slate-200 p-5 bg-white">
            <h3 className="text-sm font-bold text-slate-900">
              {isEn ? 'Conversion Options' : '변환 옵션 설정'}
            </h3>
            
            <div className="space-y-3">
              <label className="flex items-start gap-3 cursor-pointer p-3 border border-slate-100 rounded-lg hover:bg-slate-50">
                <input
                  type="radio"
                  name="convertMode"
                  value="all"
                  checked={convertMode === 'all'}
                  onChange={() => setConvertMode('all')}
                  className="mt-1 accent-violet-600"
                />
                <div>
                  <span className="text-sm font-semibold text-slate-800 block">
                    {isEn ? 'Convert all pages' : '모든 페이지 변환'}
                  </span>
                  <span className="text-xs text-slate-500 block mt-0.5">
                    {isEn ? `Extract all ${file.pageCount} pages as JPG images.` : `전체 ${file.pageCount} 페이지를 각각 JPG로 추출합니다.`}
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-3 cursor-pointer p-3 border border-slate-100 rounded-lg hover:bg-slate-50">
                <input
                  type="radio"
                  name="convertMode"
                  value="range"
                  checked={convertMode === 'range'}
                  onChange={() => setConvertMode('range')}
                  className="mt-1 accent-violet-600"
                />
                <div className="w-full">
                  <span className="text-sm font-semibold text-slate-800 block">
                    {isEn ? 'Convert specific pages' : '특정 페이지 지정'}
                  </span>
                  <span className="text-xs text-slate-500 block mt-0.5">
                    {isEn ? 'Render only selected page numbers or ranges as JPG images.' : '원하는 페이지 번호 또는 구간만 JPG 이미지로 렌더링합니다.'}
                  </span>
                  
                  {convertMode === 'range' && (
                    <div className="mt-3">
                      <input
                        type="text"
                        placeholder={isEn ? `e.g. 1, 3, 5-7 (Total: 1-${file.pageCount})` : `예: 1, 3, 5-7 (전체: 1-${file.pageCount})`}
                        value={rangeInput}
                        onChange={(e) => setRangeInput(e.target.value)}
                        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
                      />
                      <span className="text-[11px] text-slate-400 block mt-1">
                        {isEn ? 'Use commas (,) and hyphens (-) to specify page numbers.' : '콤마(,)와 하이픈(-)을 조합하여 페이지 번호를 기재하세요.'}
                      </span>
                    </div>
                  )}
                </div>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 items-center">
            {processing && (
              <span className="text-xs text-slate-500 font-medium animate-pulse">
                {progressText}
              </span>
            )}
            
            <button
              onClick={executeConvert}
              disabled={processing}
              className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-700 disabled:bg-violet-400 disabled:cursor-not-allowed transition flex items-center gap-2"
            >
              {processing ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  {isEn ? 'Converting...' : '변환 중...'}
                </>
              ) : (
                isEn ? 'Convert to JPG' : 'JPG로 변환하기'
              )}
            </button>
          </div>
          <DoneNotice info={done} isEn={isEn} />
        </div>
      )}
    </DocLayout>
  );
};

export default PdfToJpg;
