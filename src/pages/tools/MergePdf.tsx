import React, { useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import DocLayout from '../../components/DocLayout';
import DoneNotice, { type DoneInfo } from '../../components/DoneNotice';
import { copyPdfArrayBuffer, loadPdfForEditing, loadPdfLib, ProtectedPdfError } from '../../lib/pdf';
import { createMergeFileEntries, isMergeQueueLocked, prepareMergeDrop, type MergeFileEntry, validateMergeFiles } from '../../lib/mergeFiles';

const MergePdf: React.FC = () => {
  const location = useLocation();
  const isEn = location.pathname.startsWith('/en');

  const [files, setFiles] = useState<MergeFileEntry[]>([]);
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState<DoneInfo | null>(null);
  const [addingFiles, setAddingFiles] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const addingFilesRef = useRef(false);
  const processingRef = useRef(false);
  const queueLocked = addingFiles || processing;
  const currentQueueState = () => ({ addingFiles: addingFilesRef.current, processing: processingRef.current });
  const isQueueLocked = () => isMergeQueueLocked(currentQueueState());

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      await addFiles(e.target.files);
    }
  };

  const addFiles = async (fileList: FileList) => {
    if (isQueueLocked()) return;
    addingFilesRef.current = true;
    setAddingFiles(true);

    try {
      const { validFiles, rejectedFiles } = await validateMergeFiles(Array.from(fileList));
      for (const { file, error } of rejectedFiles) {
        console.error(error);
        alert(error instanceof ProtectedPdfError
          ? (isEn
            ? 'This PDF file is protected and cannot be loaded. Please upload a document that is not protected.'
            : '이 PDF 파일은 비밀번호로 보호되어 있어 로드할 수 없습니다. 암호가 걸려 있지 않은 문서를 업로드해 주십시오.')
          : (isEn
            ? `An error occurred while loading "${file.name}". The file may be protected or corrupted.`
            : `"${file.name}" 파일 로딩 중 에러가 발생했습니다. 암호가 걸려있거나 손상된 파일일 수 있습니다.`));
      }
      setFiles((prev) => [...prev, ...createMergeFileEntries(validFiles)]);
    } finally {
      addingFilesRef.current = false;
      setAddingFiles(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!prepareMergeDrop(e, currentQueueState())) {
      setIsDragOver(false);
      return;
    }
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (!prepareMergeDrop(e, currentQueueState())) return;
    if (e.dataTransfer.files) {
      await addFiles(e.dataTransfer.files);
    }
  };

  const moveFile = (index: number, direction: number) => {
    if (isQueueLocked()) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= files.length) return;
    const updated = [...files];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setFiles(updated);
  };

  const removeFile = (index: number) => {
    if (isQueueLocked()) return;
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    if (isQueueLocked()) return;
    setFiles([]);
  };

  const handleMerge = async () => {
    if (isQueueLocked()) return;
    if (files.length < 2) {
      alert(isEn ? 'At least 2 PDF files are required for merging.' : '병합을 수행하려면 최소 2개 이상의 PDF 파일을 등록해야 합니다.');
      return;
    }

    processingRef.current = true;
    setProcessing(true);
    setDone(null);
    try {
      const { PDFDocument } = await loadPdfLib();
      const mergedPdf = await PDFDocument.create();

      for (const fileObj of files) {
        const fileBuffer = await fileObj.file.arrayBuffer();
        
        let srcDoc;
        try {
          srcDoc = await loadPdfForEditing(fileBuffer);
        } catch {
          alert(isEn 
            ? `An error occurred while loading "${fileObj.name}". The file may be protected or corrupted.` 
            : `"${fileObj.name}" 파일 로딩 중 에러가 발생했습니다. 암호가 걸려있거나 손상된 파일일 수 있습니다.`);
          setProcessing(false);
          return;
        }

        const copiedPages = await mergedPdf.copyPages(srcDoc, srcDoc.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }

      const mergedPdfBytes = await mergedPdf.save();
      const blob = new Blob([copyPdfArrayBuffer(mergedPdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'merged.pdf';
      setDone({ fileName: 'merged.pdf', bytes: blob.size, pages: mergedPdf.getPageCount() });
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert(isEn ? 'An unexpected error occurred during PDF merging.' : 'PDF 병합 중 예기치 못한 오류가 발생했습니다.');
    } finally {
      processingRef.current = false;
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

  // Static strings for DocLayout
  const instructions = isEn ? [
    'Add two or more PDFs by dropping them on the box above or choosing them from your device.',
    'Use ▲ and ▼ to put the files in the order they should appear in the final document.',
    'Remove a file you added by mistake with its ✕ button.',
    'Press Merge PDF.',
    'Your browser saves the combined document as merged.pdf.'
  ] : [
    '합칠 PDF를 두 개 이상 위 상자에 끌어다 놓거나 기기에서 선택합니다.',
    '▲, ▼ 버튼으로 최종 문서에 들어갈 순서대로 파일을 정렬합니다.',
    '잘못 넣은 파일은 ✕ 버튼으로 뺍니다.',
    '[PDF 병합하기] 버튼을 누릅니다.',
    '합쳐진 문서가 merged.pdf 이름으로 저장됩니다.'
  ];

  const caveats = isEn ? [
    'Password-protected or encrypted PDFs are rejected. If you are allowed to, save an unprotected copy in your PDF reader first.',
    'The whole batch is held in memory while it is joined, so several files of a few hundred MB each can crash the tab on a phone or an older laptop.',
    'Each file keeps its own page size. Merging an A4 file with a Letter-size file gives a document with both page sizes.',
    'Only the pages are copied. Fillable form fields stop working (what was typed stays visible but can no longer be edited), and bookmarks are not carried over. Finish filling forms before you merge, or keep the original for that.'
  ] : [
    '암호가 걸리거나 암호화된 PDF는 추가되지 않습니다. 권한이 있다면 PDF 뷰어에서 암호를 풀어 사본을 저장한 뒤 사용하세요.',
    '합치는 동안 모든 파일을 메모리에 올리므로 수백 MB짜리 파일 여러 개는 휴대폰이나 오래된 노트북에서 탭을 멈추게 할 수 있습니다.',
    '각 파일의 페이지 크기는 그대로 유지됩니다. A4 문서와 레터 크기 문서를 합치면 크기가 다른 페이지가 섞입니다.',
    '페이지만 복사합니다. 입력할 수 있던 양식 칸은 더 이상 작동하지 않고(이미 입력한 글자는 보이지만 고칠 수 없음), 책갈피(목차)는 옮겨지지 않습니다. 양식은 합치기 전에 모두 작성하거나 원본을 따로 보관하세요.'
  ];

  const faqs = isEn ? [
    {
      question: 'Is there a limit to the number of PDF files I can merge?',
      answer: 'There is no strict limit on the number of files you can add. However, because everything is processed in your local browser, merging more than 15 large documents at once might slow down the page. We recommend merging in batches if files are extremely heavy.'
    },
    {
      question: 'Will text search or links still work after merging?',
      answer: 'Ordinary text and vector pages are copied without rasterizing them, so text usually remains searchable. Bookmarks and fillable form fields do not carry over: in our test, a form and a bookmarked file both came out with neither. Digital signatures, attachments and some internal links can also be lost, so check the result before you submit it.'
    },
    {
      question: 'Can I use this tool offline?',
      answer: 'The document operation runs in browser memory. Depending on browser caching, the page may continue working after it has loaded, but offline behavior is not guaranteed for every device or session.'
    }
  ] : [
    {
      question: '합칠 수 있는 PDF 파일 개수의 상한선이 있나요?',
      answer: '기술적인 개수 제한은 설정되어 있지 않습니다. 하지만 브라우저가 사용하는 RAM 한계에 따라 15개 이상의 문서를 한 번에 병합할 때는 다소 랙이 유발될 수 있으므로 분할하여 합치는 편을 추천합니다.'
    },
    {
      question: '병합한 후에 텍스트 검색이나 하이퍼링크가 그대로 작동하나요?',
      answer: '일반 텍스트와 벡터 페이지는 이미지로 바꾸지 않고 복사하므로 텍스트 검색은 대체로 유지됩니다. 책갈피(목차)와 입력 가능한 양식 칸은 옮겨지지 않습니다. 직접 시험해 보니 양식 파일과 책갈피가 있는 파일 모두 결과에서 둘 다 사라졌습니다. 전자서명, 첨부파일, 일부 내부 링크도 사라질 수 있으니 제출 전에 결과를 확인하세요.'
    },
    {
      question: '오프라인 상황에서도 병합이 가능한가요?',
      answer: '문서 병합은 브라우저 메모리에서 실행됩니다. 필요한 리소스가 캐시되어 있으면 연결이 끊겨도 작동할 수 있지만, 모든 기기와 사용 환경에서 오프라인 동작을 보장하지는 않습니다.'
    }
  ];

  const relatedTools = isEn ? [
    { name: 'Split PDF', path: '/en/pdf-split/', desc: 'Split a PDF document into separate page ranges.' },
    { name: 'Extract PDF Pages', path: '/en/pdf-extract-pages/', desc: 'Save only selected pages as a new PDF document.' }
  ] : [
    { name: 'PDF 분할', path: '/pdf-split/', desc: '하나의 PDF 문서를 원하는 범위로 쪼갭니다.' },
    { name: 'PDF 페이지 추출', path: '/pdf-extract-pages/', desc: '필요한 페이지만 골라 새 문서로 저장합니다.' }
  ];

  return (
    <DocLayout
      seoTitle={isEn ? "Merge PDF - Combine PDF files online for free | PDFFlow" : "PDF 합치기 - 여러 PDF 파일을 하나로 병합 | PDFFlow"}
      seoDesc={isEn ? "Combine PDF files in your chosen order. Documents are processed in your browser without uploading them to a conversion server." : "여러 PDF 파일을 하나로 합칠 수 있는 무료 PDF 병합 도구입니다. 선택한 파일은 서버로 업로드되지 않고 브라우저에서 처리됩니다."}
      title={isEn ? "Merge PDF" : "PDF 합치기"}
      description={isEn ? "Combine multiple PDF files in your preferred order quickly and securely." : "여러 개의 PDF 파일을 원하는 순서대로 안전하고 간편하게 결합하여 하나의 PDF 파일로 만드세요."}
      instructions={instructions}
      caveats={caveats}
      faqs={faqs}
      relatedTools={relatedTools}
    >
      {/* Drop Zone */}
      {files.length === 0 ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center transition cursor-pointer ${
            queueLocked ? 'opacity-60' : ''
          } ${
            isDragOver ? 'border-violet-500 bg-violet-50/50' : 'border-slate-300 hover:border-violet-500 hover:bg-slate-50'
          }`}
        >
          <input
            type="file"
            multiple
            accept=".pdf"
            onChange={handleFileChange}
            disabled={queueLocked}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
          <div className="text-4xl mb-4">📂</div>
          <p className="text-sm font-semibold text-slate-800">
            {queueLocked
              ? (isEn ? 'Checking selected PDF files...' : '선택한 PDF 파일 확인 중...')
              : (isEn ? "Drag and drop PDF files here, or click to browse" : "PDF 파일들을 이곳에 드래그하거나 클릭하여 추가하세요")}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isEn ? "Select multiple PDF files to combine them." : "여러 개의 PDF를 선택하여 한 번에 합칠 수 있습니다."}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-sm font-semibold text-slate-700">
              {isEn ? `Queued Files (${files.length})` : `대기 중인 파일 (${files.length}개)`}
            </span>
            <button 
              onClick={clearAll} 
              disabled={queueLocked}
              className="text-xs font-semibold text-red-500 hover:text-red-700 hover:bg-red-50 px-2.5 py-1 rounded"
            >
              {isEn ? 'Clear All' : '전체 삭제'}
            </button>
          </div>
          
          <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-slate-50/50 max-h-72 overflow-y-auto">
            {files.map((fileObj, idx) => (
              <li key={fileObj.id} className="flex items-center justify-between p-3.5 bg-white transition hover:bg-slate-50/30">
                <div className="flex items-center gap-3 min-w-0 pr-4">
                  <span className="text-xl">📄</span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate" title={fileObj.name}>
                      {fileObj.name}
                    </p>
                    <p className="text-xs text-slate-500">{formatBytes(fileObj.size)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => moveFile(idx, -1)}
                    disabled={queueLocked || idx === 0}
                    className="p-1 text-slate-500 hover:text-slate-800 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 rounded"
                    title={isEn ? "Move Up" : "위로 이동"}
                  >
                    ▲
                  </button>
                  <button
                    onClick={() => moveFile(idx, 1)}
                    disabled={queueLocked || idx === files.length - 1}
                    className="p-1 text-slate-500 hover:text-slate-800 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 rounded"
                    title={isEn ? "Move Down" : "아래로 이동"}
                  >
                    ▼
                  </button>
                  <button
                    onClick={() => removeFile(idx)}
                    disabled={queueLocked}
                    className="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded ml-2"
                    title={isEn ? "Delete" : "삭제"}
                  >
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex justify-end gap-3">
            <label className={`flex items-center justify-center rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer ${queueLocked ? 'pointer-events-none opacity-50' : ''}`}>
              {addingFiles ? (isEn ? 'Checking files...' : '파일 확인 중...') : processing ? (isEn ? 'Merging...' : '병합 중...') : (isEn ? 'Add Files' : '파일 추가')}
              <input
                type="file"
                multiple
                accept=".pdf"
                onChange={handleFileChange}
                disabled={queueLocked}
                className="hidden"
              />
            </label>
            <button
              onClick={handleMerge}
              disabled={queueLocked}
              className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-700 disabled:bg-violet-400 disabled:cursor-not-allowed transition flex items-center gap-2"
            >
              {addingFiles ? (
                isEn ? 'Checking files...' : '파일 확인 중...'
              ) : processing ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  {isEn ? 'Merging...' : '병합 중...'}
                </>
              ) : (
                isEn ? 'Merge PDF' : 'PDF 병합하기'
              )}
            </button>
          </div>
          <DoneNotice info={done} isEn={isEn} />
        </div>
      )}
    </DocLayout>
  );
};

export default MergePdf;
