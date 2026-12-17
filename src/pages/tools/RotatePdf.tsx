import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import DocLayout from '../../components/DocLayout';
import DoneNotice, { type DoneInfo } from '../../components/DoneNotice';
import { copyPdfArrayBuffer, loadPdfForEditing, loadPdfLib, inspectPdf, ProtectedPdfError } from '../../lib/pdf';

interface RotateFile {
  file: File;
  name: string;
  size: number;
  pageCount: number;
  buffer: ArrayBuffer;
}

const RotatePdf: React.FC = () => {
  const location = useLocation();
  const isEn = location.pathname.startsWith('/en');

  const [file, setFile] = useState<RotateFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState<DoneInfo | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [rotationAngle, setRotationAngle] = useState<90 | 180 | 270>(90);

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
  };

  const executeRotation = async () => {
    if (!file) return;

    setProcessing(true);
    setDone(null);
    try {
      const { degrees } = await loadPdfLib();
      const pdfDoc = await loadPdfForEditing(file.buffer);
      const pages = pdfDoc.getPages();

      pages.forEach((page) => {
        const currentRotation = page.getRotation().angle;
        const newRotation = (currentRotation + rotationAngle) % 360;
        page.setRotation(degrees(newRotation));
      });

      const rotatedPdfBytes = await pdfDoc.save();
      const blob = new Blob([copyPdfArrayBuffer(rotatedPdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'rotated.pdf';
      setDone({ fileName: 'rotated.pdf', bytes: blob.size, pages: pdfDoc.getPageCount() });
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert(isEn ? 'An unexpected error occurred during PDF rotation.' : 'PDF 회전 처리 중 예기치 못한 에러가 발생했습니다.');
    } finally {
      setProcessing(false);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const instructions = isEn ? [
    'Open the PDF by dropping it on the box above or selecting it.',
    'Choose 90° Clockwise, Flip 180° or 90° Counter-clockwise.',
    'The turn is added to every page, including pages that already face the right way.',
    'Press Rotate PDF.',
    'The rotated copy downloads as rotated.pdf.'
  ] : [
    'PDF를 위 상자에 끌어다 놓거나 선택해 엽니다.',
    '우측으로 90°, 상하반전 180°, 좌측으로 90° 중 하나를 고릅니다.',
    '각도는 모든 페이지에 더해지므로 이미 바로 서 있는 페이지도 함께 돌아갑니다.',
    '[PDF 회전하기] 버튼을 누릅니다.',
    '회전된 사본이 rotated.pdf로 저장됩니다.'
  ];

  const caveats = isEn ? [
    'Files with edit restrictions or encryption cannot be opened, so they cannot be rotated here.',
    'Rotating a signed PDF changes the file, so viewers will usually report the signature as no longer valid.',
    'Comments and form fields turn with their page, but check where they sit in the saved copy.'
  ] : [
    '편집 제한이나 암호가 걸린 파일은 열 수 없어 여기서 회전할 수 없습니다.',
    '전자서명이 있는 PDF를 회전하면 파일 내용이 바뀌므로 뷰어가 서명을 유효하지 않다고 표시하는 경우가 많습니다.',
    '메모와 양식 필드도 페이지와 함께 돌아가지만, 저장된 사본에서 위치를 한 번 확인하세요.'
  ];

  const faqs = isEn ? [
    {
      question: 'Will rotating pages corrupt the layout or text annotations?',
      answer: 'The operation changes each page rotation value rather than rasterizing the page, so ordinary text and vector graphics are not re-compressed. Always inspect annotations, form fields, and signed documents afterward.'
    },
    {
      question: 'Does rotating a document multiple times reduce the quality?',
      answer: 'Rotation does not intentionally re-compress page graphics. Repeated edits can still affect document-level metadata, forms, or signatures, so use the source file when changing direction again.'
    },
    {
      question: 'How do I rotate pages counter-clockwise by 90 degrees?',
        answer: 'Choose 90° Counter-clockwise. It gives the same result as turning the pages 270° clockwise. Check the page orientation and where comments sit in the saved copy.'
    }
  ] : [
    {
      question: '회전을 시키면 텍스트의 레이아웃이 밀리거나 손상되나요?',
      answer: '일반적인 텍스트와 벡터 그래픽을 이미지로 다시 압축하지 않고 페이지 회전 값을 바꿉니다. 다만 주석, 양식, 전자서명이 있는 문서는 결과를 다시 확인해야 합니다.'
    },
    {
      question: '회전을 여러 번 수행하면 점차 화질이 떨어지나요?',
        answer: '페이지의 그림을 다시 압축하지 않고 회전 값을 바꿉니다. 다만 반복 편집은 문서 정보, 양식, 전자서명에 영향을 줄 수 있으므로 방향을 다시 바꿀 때는 원본에서 작업하고 결과를 확인하세요.'
    },
    {
      question: '반시계방향으로 90도 돌리려면 어떻게 지정해야 하나요?',
      answer: '"좌측으로 90°"를 고르면 됩니다. 시계방향으로 270도 돌린 것과 같은 결과입니다. 저장한 사본에서 페이지 방향과 메모 위치를 확인하세요.'
    }
  ];

  const relatedTools = isEn ? [
    { name: 'Merge PDF', path: '/en/pdf-merge/', desc: 'Combine multiple PDF files into one.' },
    { name: 'Split PDF', path: '/en/pdf-split/', desc: 'Split a PDF document into separate page ranges.' }
  ] : [
    { name: 'PDF 합치기', path: '/pdf-merge/', desc: '여러 개의 보고서 파일을 하나로 묶습니다.' },
    { name: 'PDF 분할', path: '/pdf-split/', desc: '페이지 구간별로 다수 파일로 잘라 냅니다.' }
  ];

  return (
    <DocLayout
      seoTitle={isEn ? "Rotate PDF - Rotate PDF pages online for free | PDFFlow" : "PDF 회전 - PDF 페이지 방향 변경 | PDFFlow"}
      seoDesc={isEn ? "Rotate PDF pages online for free. Adjust orientation by 90, 180, or 270 degrees. Secure, browser-side local processing." : "PDF 페이지를 90도, 180도, 270도로 회전해 새 파일로 저장할 수 있습니다."}
      title={isEn ? "Rotate PDF" : "PDF 회전"}
      description={isEn ? "Change the page orientation of your PDF files easily and securely." : "잘못 정렬되었거나 가로/세로 방향이 어긋난 PDF 문서의 전체 페이지 각도를 빠르게 회전해 교정하세요."}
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
          <div className="text-4xl mb-4">🔄</div>
          <p className="text-sm font-semibold text-slate-800">
            {isEn ? 'Drag and drop a PDF file here, or click to browse' : '회전할 PDF 파일을 드래그하거나 클릭하여 추가하세요'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isEn ? 'Add a single PDF file to rotate all pages.' : '전체 페이지 회전을 위해 단일 PDF 파일을 등록합니다.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-sm font-semibold text-slate-700">
              {isEn ? 'Target PDF File' : '회전 대기 대상'}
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
              {isEn ? 'Select Rotation Angle' : '회전 각도 선택'}
            </h3>
            
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setRotationAngle(90)}
                className={`rounded-lg border p-4 text-center transition flex flex-col items-center justify-center gap-2 ${
                  rotationAngle === 90 
                    ? 'border-violet-600 bg-violet-50 text-violet-600 font-bold' 
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <span className="text-xl">↪️</span>
                <span className="text-xs">
                  {isEn ? '90° Clockwise' : '우측으로 90°'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRotationAngle(180)}
                className={`rounded-lg border p-4 text-center transition flex flex-col items-center justify-center gap-2 ${
                  rotationAngle === 180 
                    ? 'border-violet-600 bg-violet-50 text-violet-600 font-bold' 
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <span className="text-xl">⬇️</span>
                <span className="text-xs">
                  {isEn ? 'Flip 180°' : '상하반전 180°'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRotationAngle(270)}
                className={`rounded-lg border p-4 text-center transition flex flex-col items-center justify-center gap-2 ${
                  rotationAngle === 270 
                    ? 'border-violet-600 bg-violet-50 text-violet-600 font-bold' 
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <span className="text-xl">↩️</span>
                <span className="text-xs">{isEn ? '90° Counter-clockwise' : '좌측으로 90°'}</span>
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={executeRotation}
              disabled={processing}
              className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-700 disabled:bg-violet-400 disabled:cursor-not-allowed transition flex items-center gap-2"
            >
              {processing ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  {isEn ? 'Rotating...' : '회전 중...'}
                </>
              ) : (
                isEn ? 'Rotate PDF' : 'PDF 회전하기'
              )}
            </button>
          </div>
          <DoneNotice info={done} isEn={isEn} />
        </div>
      )}
    </DocLayout>
  );
};

export default RotatePdf;
