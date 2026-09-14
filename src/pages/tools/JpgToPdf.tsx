import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { PDFDocument, concatTransformationMatrix, pushGraphicsState, popGraphicsState } from 'pdf-lib';
import DocLayout from '../../components/DocLayout';
import { copyPdfArrayBuffer } from '../../lib/pdf';
import { IMAGE_LIMITS, prepareImage, imageOrientationMatrix } from '../../lib/imageCompression';
import type { ImageQuality } from '../../lib/imageCompression';

interface ImageFile {
  id: string;
  file: File;
  name: string;
  size: number;
}

const JpgToPdf: React.FC = () => {
  const location = useLocation();
  const isEn = location.pathname.startsWith('/en');

  const [images, setImages] = useState<ImageFile[]>([]);
  const [processing, setProcessing] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [quality, setQuality] = useState<ImageQuality>('balanced');
  const [progress, setProgress] = useState(0);
  const [resultSize, setResultSize] = useState<number | null>(null);
  const [notice, setNotice] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addImages(e.target.files);
      e.target.value = '';
    }
  };

  const addImages = (fileList: FileList) => {
    if (processing) return;
    const newImages: ImageFile[] = [];
    let totalBytes = images.reduce((sum, image) => sum + image.size, 0);
    let rejected = false;
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const lowerName = file.name.toLowerCase();
      const isValidImage = ['image/jpeg', 'image/png', 'image/jpg'].includes(file.type) ||
        lowerName.endsWith('.jpg') || 
        lowerName.endsWith('.jpeg') || 
        lowerName.endsWith('.png');
      
      if (isValidImage && file.size > 0 && images.length + newImages.length < IMAGE_LIMITS.count && totalBytes + file.size <= IMAGE_LIMITS.totalBytes) {
        totalBytes += file.size;
        newImages.push({
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          file,
          name: file.name,
          size: file.size
        });
      } else rejected = true;
    }
    setImages((prev) => [...prev, ...newImages]);
    setResultSize(null);
    setNotice(rejected ? (isEn ? 'Some files were not added. Use JPG or PNG, up to 50 images and 150 MB in total.' : '일부 파일을 추가하지 못했습니다. JPG·PNG만 가능하며 최대 50장, 합계 150MB까지 지원합니다.') : '');
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files) {
      addImages(e.dataTransfer.files);
    }
  };

  const moveImage = (index: number, direction: number) => {
    if (processing) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= images.length) return;
    const updated = [...images];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setImages(updated);
  };

  const removeImage = (index: number) => {
    if (processing) return;
    setResultSize(null);
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    if (processing) return;
    setImages([]);
    setResultSize(null);
  };

  const handleConvert = async () => {
    if (images.length === 0) {
      alert(isEn ? 'Please add at least 1 image to convert.' : '변환할 이미지를 최소 1개 이상 추가해 주세요.');
      return;
    }

    setProcessing(true);
    setProgress(0);
    setResultSize(null);
    setNotice('');
    try {
      const pdfDoc = await PDFDocument.create();

      for (const imgObj of images) {
        const prepared = await prepareImage(imgObj.file, quality);
        const pdfImage = prepared.kind === 'jpeg' ? await pdfDoc.embedJpg(prepared.bytes) : await pdfDoc.embedPng(prepared.bytes);
        const swapped = prepared.orientation >= 5;
        const width = swapped ? prepared.pageHeight : prepared.pageWidth;
        const height = swapped ? prepared.pageWidth : prepared.pageHeight;
        const page = pdfDoc.addPage([prepared.pageWidth, prepared.pageHeight]);
        page.pushOperators(pushGraphicsState(), concatTransformationMatrix(...imageOrientationMatrix(prepared.orientation, width, height)));
        page.drawImage(pdfImage, {
          x: 0,
          y: 0,
          width,
          height
        });
        page.pushOperators(popGraphicsState());
        setProgress(current => current + 1);
        await new Promise(resolve => setTimeout(resolve, 0));
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([copyPdfArrayBuffer(pdfBytes)], { type: 'application/pdf' });
      setResultSize(blob.size);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'images-to-pdf.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      console.error(err);
      setNotice(err instanceof Error && err.message === 'IMAGE_DIMENSIONS'
        ? (isEn ? 'An image exceeds the 40 megapixel limit. Resize it and try again.' : '40메가픽셀을 초과한 이미지가 있습니다. 이미지 크기를 줄여 다시 시도해 주세요.')
        : (isEn ? 'Could not convert these images. Check that each file is a valid JPG or PNG, or try fewer images.' : '이미지를 변환하지 못했습니다. 올바른 JPG·PNG인지 확인하거나 이미지 수를 줄여 다시 시도해 주세요.'));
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
    'Drag and drop or browse image files (JPG, JPEG, PNG) that you want to convert.',
    'Arrange page ordering by clicking ▲ or ▼ buttons next to each image name.',
    'Choose Balanced for everyday documents, Small file for sharing, High quality for small text, or Original to preserve image bytes.',
    'Click the [Convert to PDF] button.',
    'Wait for the progress counter, then download images-to-pdf.pdf. The final PDF size is shown after conversion.'
  ] : [
    '변환하려는 이미지 파일(JPG, JPEG, PNG)들을 선택 또는 드래그하여 업로드합니다.',
    '이미지 파일 목록에서 ▲ 및 ▼ 버튼을 이용해 슬라이드(페이지) 순서를 정리합니다.',
    '일반 문서는 균형, 공유용은 작은 용량, 작은 글자는 고화질, 이미지 데이터 유지는 원본을 선택합니다.',
    '[PDF로 변환하기] 단추를 누릅니다.',
    '진행 상황을 확인한 뒤 images-to-pdf.pdf를 다운로드합니다. 변환 후 실제 PDF 용량이 표시됩니다.'
  ];

  const caveats = isEn ? [
    'Compression reduces image detail. Page proportions and size are preserved; transparent PNG areas become white in compressed modes. Original keeps image bytes and transparency.',
    'Up to 50 images, 150 MB total, and 40 megapixels per image. Large batches can still exceed your device memory; try fewer images if conversion fails.',
    'This creates image-only pages, not searchable text. For later OCR, choose High quality and use sharp, evenly lit photos. Upscaling cannot restore missing detail.',
    'Leaving or reloading the page resets the current image queue, so wait for the download to start.'
  ] : [
    '압축하면 이미지 세부 표현이 줄어들 수 있습니다. 페이지 크기와 비율은 유지하며, 압축 모드에서는 PNG의 투명 영역이 흰색으로 바뀝니다. 원본 모드는 이미지 데이터와 투명도를 유지합니다.',
    '최대 50장, 합계 150MB, 이미지당 40메가픽셀까지 지원합니다. 기기 메모리가 부족하면 이미지 수를 줄여 주세요.',
    '사진형 PDF를 만드는 기능으로 글자 검색 기능은 포함하지 않습니다. 이후 OCR을 사용할 문서는 고화질을 선택하고 밝고 선명한 사진을 사용하세요.',
    '변환 중 브라우저 새로고침이나 뒤로가기 버튼을 누르면 업로드한 사진 큐가 초기화됩니다.'
  ];

  const faqs = isEn ? [
    {
      question: 'Can I add WebP or GIF formats to the conversion queue?',
      answer: 'This tool accepts JPG, JPEG, and PNG. Convert other image formats to JPG or PNG before adding them.'
    },
    {
      question: 'What happens if horizontal and vertical images are mixed?',
      answer: 'The conversion engine automatically inspects and maps the unique aspect ratio of each file, preventing distortion or stretching of mixed layouts.'
    },
    {
      question: 'How can I make a smaller PDF from photos?',
      answer: 'Balanced resizes images to a maximum long edge of 2400 pixels and applies JPEG compression. Small file uses 1800 pixels; High quality uses 3508 pixels. Images are never enlarged. Results depend on the originals: already optimized JPEGs may save little, and PDF structure adds some overhead. Original embeds the existing image bytes.'
    }
  ] : [
    {
      question: 'GIF나 WebP 이미지 포맷도 PDF 변환 목록에 추가할 수 있나요?',
      answer: 'JPG, JPEG, PNG를 지원합니다. 다른 형식은 JPG나 PNG로 변환한 뒤 추가해 주세요.'
    },
    {
      question: '가로 사진과 세로 사진이 섞여 있으면 어떻게 되나요?',
      answer: '변환 엔진은 각각의 사진별 고유 가로/세로 비율을 스스로 판독하여 개별 페이지의 가로세로 규격을 맞춤 생성하므로, 강제 회전되거나 찌그러짐 현상이 생기지 않고 자연스럽게 수록됩니다.'
    },
    {
      question: '사진으로 만든 PDF의 용량을 줄이려면 어떻게 하나요?',
      answer: '균형은 긴 변 최대 2400픽셀, 작은 용량은 1800픽셀, 고화질은 3508픽셀로 줄인 뒤 JPEG로 압축합니다. 작은 이미지를 확대하지는 않습니다. 이미 최적화된 JPG는 용량이 거의 줄지 않을 수 있으며 PDF 구조만큼 용량이 추가됩니다. 원본 모드는 기존 이미지 데이터를 유지합니다.'
    }
  ];

  const relatedTools = isEn ? [
    { name: 'PDF to JPG', path: '/en/pdf-to-jpg', desc: 'Convert each page of a PDF document into JPG images.' },
    { name: 'Merge PDF', path: '/en/pdf-merge', desc: 'Combine multiple PDF files into one.' }
  ] : [
    { name: 'PDF JPG 변환', path: '/pdf-to-jpg', desc: 'PDF의 개별 페이지를 다시 이미지 파일로 만듭니다.' },
    { name: 'PDF 합치기', path: '/pdf-merge', desc: '여러 개별 PDF 문서들을 하나로 묶습니다.' }
  ];

  return (
    <DocLayout
      seoTitle={isEn ? "JPG to PDF - Convert images to PDF online | PDFFlow" : "JPG PDF 변환 - 이미지를 PDF로 만들기 | PDFFlow"}
      seoDesc={isEn ? "Combine JPG and PNG images into a PDF in your browser. Choose image order and compression quality, then check the downloaded file size." : "JPG, PNG 이미지를 하나의 PDF 파일로 변환하세요. 이미지 순서와 압축 품질을 선택하고 결과 용량을 확인할 수 있습니다."}
      title={isEn ? "JPG to PDF" : "JPG PDF 변환"}
      description={isEn ? "Convert multiple images (JPG, JPEG, PNG) into a single, clean PDF document in any order." : "여러 장의 이미지(JPG, JPEG, PNG)들을 순서대로 나열하여 정렬된 한 권의 PDF 문서로 간편 변환해보세요."}
      instructions={instructions}
      caveats={caveats}
      faqs={faqs}
      relatedTools={relatedTools}
    >
      <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <label htmlFor="image-quality" className="block text-sm font-semibold text-slate-800 mb-2">{isEn ? 'PDF image quality' : 'PDF 이미지 품질'}</label>
        <select id="image-quality" value={quality} disabled={processing} onChange={event => { setQuality(event.target.value as ImageQuality); setResultSize(null); }} className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm">
          <option value="small">{isEn ? 'Small file — for sharing' : '작은 용량 — 공유용'}</option>
          <option value="balanced">{isEn ? 'Balanced — recommended' : '균형 — 권장'}</option>
          <option value="high">{isEn ? 'High quality — for small text / later OCR' : '고화질 — 작은 글자·이후 OCR용'}</option>
          <option value="original">{isEn ? 'Original — no image compression' : '원본 — 이미지 압축 없음'}</option>
        </select>
        <p className="mt-2 text-xs text-slate-600">{isEn ? 'Compression trades some detail for a smaller file. This tool does not add searchable text. Files are processed on your device.' : '압축 시 용량과 함께 세부 화질도 줄어들 수 있습니다. 글자 검색 기능은 추가하지 않으며 파일은 기기 안에서 처리합니다.'}</p>
      </div>
      {notice && <p role="alert" className="mb-4 text-sm text-amber-800">{notice}</p>}
      {resultSize !== null && <p role="status" className="mb-4 text-sm text-green-800">{isEn ? `PDF ready: ${formatBytes(resultSize)} · Input images: ${formatBytes(images.reduce((sum, item) => sum + item.size, 0))}` : `PDF 완성: ${formatBytes(resultSize)} · 원본 이미지 합계: ${formatBytes(images.reduce((sum, item) => sum + item.size, 0))}`}</p>}
      {images.length === 0 ? (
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
            multiple
            accept="image/jpeg,image/png,image/jpg"
            onChange={handleFileChange}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
          <div className="text-4xl mb-4">🖼️</div>
          <p className="text-sm font-semibold text-slate-800">
            {isEn ? 'Drag and drop JPG or PNG images here, or click to browse' : 'JPG 또는 PNG 이미지들을 드래그하거나 클릭하여 추가하세요'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isEn ? 'You can add multiple images to set the page order.' : '복수 이미지를 일괄 추가하여 페이지 순서를 잡을 수 있습니다.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-sm font-semibold text-slate-700">
              {isEn ? `Queued Images (${images.length})` : `대기 중인 이미지 (${images.length}개)`}
            </span>
            <button 
              onClick={clearAll} 
              disabled={processing}
              className="text-xs font-semibold text-red-500 hover:text-red-700 hover:bg-red-50 px-2.5 py-1 rounded"
            >
              {isEn ? 'Clear All' : '전체 삭제'}
            </button>
          </div>
          
          <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-slate-50/50 max-h-72 overflow-y-auto">
            {images.map((imgObj, idx) => (
              <li key={imgObj.id} className="flex items-center justify-between p-3.5 bg-white transition hover:bg-slate-50/30">
                <div className="flex items-center gap-3 min-w-0 pr-4">
                  <span className="text-xl">🖼️</span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate" title={imgObj.name}>
                      {imgObj.name}
                    </p>
                    <p className="text-xs text-slate-500">{formatBytes(imgObj.size)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => moveImage(idx, -1)}
                    disabled={processing || idx === 0}
                    className="p-1 text-slate-500 hover:text-slate-800 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 rounded"
                    title={isEn ? "Move Up" : "위로 이동"}
                  >
                    ▲
                  </button>
                  <button
                    onClick={() => moveImage(idx, 1)}
                    disabled={processing || idx === images.length - 1}
                    className="p-1 text-slate-500 hover:text-slate-800 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 rounded"
                    title={isEn ? "Move Down" : "아래로 이동"}
                  >
                    ▼
                  </button>
                  <button
                    onClick={() => removeImage(idx)}
                    disabled={processing}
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
            <label className="flex items-center justify-center rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
              {isEn ? 'Add Images' : '이미지 추가'}
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/jpg"
                onChange={handleFileChange}
                disabled={processing}
                className="hidden"
              />
            </label>
            <button
              onClick={handleConvert}
              disabled={processing}
              className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-700 disabled:bg-violet-400 disabled:cursor-not-allowed transition flex items-center gap-2"
            >
              {processing ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  <span role="status">{isEn ? `Converting ${progress} / ${images.length}…` : `변환 중 ${progress} / ${images.length}…`}</span>
                </>
              ) : (
                isEn ? 'Convert to PDF' : 'PDF로 변환하기'
              )}
            </button>
          </div>
        </div>
      )}
    </DocLayout>
  );
};

export default JpgToPdf;
