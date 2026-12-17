import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import DocLayout from '../../components/DocLayout';
import DoneNotice, { type DoneInfo } from '../../components/DoneNotice';
import { copyPdfArrayBuffer, inspectPdf, ProtectedPdfError } from '../../lib/pdf';
import {
  COMPRESSION_LEVELS,
  compressionVerdict,
  imageShare,
  type CompressionLevel
} from '../../lib/compressLevels';
import type { CompressionResult, CompressionSettings, SkipReason } from '../../lib/compressPdf';
import { compressTargetBySlug, compressTargets } from '../../data/compressTargets';
import { normalizePathname } from '../../lib/pathname';

interface LoadedFile {
  name: string;
  size: number;
  pageCount: number;
  bytes: Uint8Array;
}

type Mode = 'level' | 'target';

interface Outcome extends CompressionResult {
  mode: Mode;
  targetBytes?: number;
  reached?: boolean;
  settings: CompressionSettings;
}

const MAX_BYTES = 300 * 1024 * 1024;
const TARGETS = [100, 200, 500, 1024].map((kb) => kb * 1024);

const formatSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const targetLabel = (bytes: number) => (bytes >= 1024 * 1024 ? `${bytes / (1024 * 1024)} MB` : `${bytes / 1024} KB`);

const outputName = (name: string) => `${name.replace(/\.pdf$/i, '') || 'document'}-compressed.pdf`;

const CompressPdf: React.FC = () => {
  const location = useLocation();
  const pathname = normalizePathname(location.pathname);
  const isEn = pathname.startsWith('/en');
  const preset = compressTargetBySlug(pathname.replace(/^\/en\//, ''));

  const [file, setFile] = useState<LoadedFile | null>(null);
  const [mode, setMode] = useState<Mode>(preset ? 'target' : 'level');
  const [level, setLevel] = useState<CompressionLevel>('recommended');
  const [targetBytes, setTargetBytes] = useState<number>(preset?.bytes ?? 200 * 1024);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState('');
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [done, setDone] = useState<DoneInfo | null>(null);
  const [error, setError] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);

  const t = (en: string, ko: string) => (isEn ? en : ko);

  const loadFile = async (selected: File) => {
    setError('');
    setOutcome(null);
    setDone(null);
    if (selected.type !== 'application/pdf' && !selected.name.toLowerCase().endsWith('.pdf')) {
      setError(t('That is not a PDF file.', 'PDF 파일이 아닙니다.'));
      return;
    }
    if (selected.size > MAX_BYTES) {
      setError(t('This file is over 300 MB, which is more than a browser tab can reliably hold.', '300MB가 넘는 파일은 브라우저 탭에서 안정적으로 처리하기 어렵습니다.'));
      return;
    }
    setProcessing(true);
    setProgress(t('Reading the PDF…', 'PDF를 읽는 중…'));
    try {
      const inspected = await inspectPdf(await selected.arrayBuffer());
      setFile({ name: selected.name, size: selected.size, pageCount: inspected.pageCount, bytes: inspected.bytes });
    } catch (err) {
      console.error(err);
      setError(err instanceof ProtectedPdfError
        ? t('This PDF is password-protected or encrypted, so it cannot be opened here.', '비밀번호나 암호가 걸린 PDF는 열 수 없습니다.')
        : t('This PDF could not be read. It may be damaged.', 'PDF를 읽지 못했습니다. 파일이 손상되었을 수 있습니다.'));
    } finally {
      setProcessing(false);
      setProgress('');
    }
  };

  const run = async () => {
    if (!file) return;
    setProcessing(true);
    setOutcome(null);
    setDone(null);
    setError('');
    try {
      const [{ compressPdf, compressToTarget }, { canvasReencode, browserInflate, browserDeflate }] = await Promise.all([
        import('../../lib/compressPdf'),
        import('../../lib/compressBrowser')
      ]);
      const common = {
        reencode: canvasReencode,
        inflate: browserInflate,
        deflate: browserDeflate,
        onProgress: (doneCount: number, total: number) => {
          if (total > 0) setProgress(t(`Re-encoding images ${doneCount}/${total}`, `이미지 다시 저장 중 ${doneCount}/${total}`));
        }
      };
      if (mode === 'level') {
        const settings = COMPRESSION_LEVELS[level];
        const result = await compressPdf(file.bytes, { ...common, settings });
        setOutcome({ ...result, mode, settings });
      } else {
        const result = await compressToTarget(file.bytes, targetBytes, {
          ...common,
          onStep: (step) => setProgress(t(`Trying setting ${step + 1} of 8…`, `설정 ${step + 1}/8 시도 중…`))
        });
        setOutcome({ ...result, mode, targetBytes });
      }
    } catch (err) {
      console.error(err);
      setError(t('Compression failed on this file. Your original is unchanged.', '이 파일은 압축하지 못했습니다. 원본은 바뀌지 않았습니다.'));
    } finally {
      setProcessing(false);
      setProgress('');
    }
  };

  const download = () => {
    if (!file || !outcome) return;
    const name = outputName(file.name);
    const blob = new Blob([copyPdfArrayBuffer(outcome.output)], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDone({ fileName: name, bytes: blob.size, pages: file.pageCount });
  };

  const skipText = (reason: SkipReason, count: number): string => {
    const en: Record<SkipReason, string> = {
      'unsupported-color': `${count} image(s) use a colour format this tool leaves alone (for example CMYK or indexed colour).`,
      'unsupported-format': `${count} image(s) use a compression format this tool does not re-encode (for example JBIG2 or CCITT fax, already compact).`,
      mask: `${count} image(s) are masks or have transparency rules, so they were kept exactly.`,
      'already-small': `${count} image(s) were already small (under 20 KB).`,
      'decode-failed': `${count} image(s) could not be decoded by this browser and were kept as they were.`,
      'no-saving': `${count} image(s) would not have become meaningfully smaller, so the originals were kept.`
    };
    const ko: Record<SkipReason, string> = {
      'unsupported-color': `이미지 ${count}개는 이 도구가 다루지 않는 색 형식(CMYK, 인덱스 색 등)이라 그대로 두었습니다.`,
      'unsupported-format': `이미지 ${count}개는 JBIG2·팩스 압축처럼 이미 작은 형식이라 다시 저장하지 않았습니다.`,
      mask: `이미지 ${count}개는 투명도·마스크 정보라 그대로 두었습니다.`,
      'already-small': `이미지 ${count}개는 이미 20KB 미만이라 건드리지 않았습니다.`,
      'decode-failed': `이미지 ${count}개는 이 브라우저가 읽지 못해 원래대로 두었습니다.`,
      'no-saving': `이미지 ${count}개는 다시 저장해도 거의 줄지 않아 원본을 유지했습니다.`
    };
    return (isEn ? en : ko)[reason];
  };

  const renderOutcome = () => {
    if (!outcome || !file) return null;
    const verdict = compressionVerdict(outcome);
    const saved = Math.max(0, 1 - outcome.outputBytes / outcome.originalBytes);
    const mostlyText = imageShare(outcome) < 0.3;
    const skipped = Object.entries(outcome.skipped) as [SkipReason, number][];
    const missedTarget = outcome.mode === 'target' && outcome.reached === false;
    const canDownload = outcome.outputBytes < outcome.originalBytes;

    return (
      <div role="status" className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-xs font-semibold text-slate-500">{t('Before', '압축 전')}</p>
            <p className="mt-1 text-lg font-bold text-slate-900">{formatSize(outcome.originalBytes)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">{t('After', '압축 후')}</p>
            <p className="mt-1 text-lg font-bold text-slate-900">{formatSize(outcome.outputBytes)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">{t('Saved', '줄어든 비율')}</p>
            <p className={`mt-1 text-lg font-bold ${verdict === 'smaller' ? 'text-emerald-700' : 'text-slate-700'}`}>{Math.round(saved * 100)}%</p>
          </div>
        </div>
        <p className="text-xs text-slate-500">
          {t(
            `Exact size: ${outcome.outputBytes.toLocaleString('en-US')} bytes. Images re-encoded: ${outcome.imagesCompressed} of ${outcome.imagesFound}, at up to ${outcome.settings.dpi} dpi.`,
            `정확한 크기: ${outcome.outputBytes.toLocaleString('ko-KR')}바이트. 다시 저장한 이미지: ${outcome.imagesFound}개 중 ${outcome.imagesCompressed}개, 최대 ${outcome.settings.dpi}dpi.`
          )}
        </p>

        {missedTarget && (
          <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            {t(
              `This file could not be brought under ${targetLabel(outcome.targetBytes!)} at any setting the tool offers. The smallest result is shown above. Removing pages you do not need, or splitting the file into parts, will get further than squeezing harder.`,
              `이 파일은 도구의 어떤 설정으로도 ${targetLabel(outcome.targetBytes!)} 아래로 줄지 않았습니다. 위에 가장 작게 만든 결과를 표시했습니다. 필요 없는 페이지를 지우거나 파일을 나누는 편이 더 효과적입니다.`
            )}
          </p>
        )}
        {outcome.mode === 'target' && outcome.reached && (
          <p className="text-sm font-semibold text-emerald-800">
            {t(`Under ${targetLabel(outcome.targetBytes!)}, using the mildest setting that fits.`, `${targetLabel(outcome.targetBytes!)} 이하로, 맞출 수 있는 가장 약한 설정을 사용했습니다.`)}
          </p>
        )}
        {verdict !== 'smaller' && (
          <p className="rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700">
            {mostlyText
              ? t(
                'This PDF is mostly text, fonts and vector drawings. Those are already stored efficiently, and this tool keeps them intact so the text stays searchable, so there is little to remove. Your original is fine to use as it is.',
                '이 PDF는 대부분 글자·글꼴·벡터 그림으로 되어 있습니다. 이런 요소는 이미 효율적으로 저장되어 있고, 글자 검색이 되도록 그대로 두기 때문에 더 줄일 부분이 거의 없습니다. 원본을 그대로 쓰셔도 됩니다.')
              : t(
                'The images in this PDF are already compressed about as far as this level allows. Try a stronger level if you need a smaller file.',
                '이 PDF의 이미지는 이 단계에서 줄일 수 있는 만큼 이미 압축되어 있습니다. 더 작게 하려면 더 강한 단계를 골라 보세요.')}
          </p>
        )}
        {skipped.length > 0 && (
          <ul className="list-disc space-y-1 pl-5 text-xs text-slate-500">
            {skipped.map(([reason, count]) => <li key={reason}>{skipText(reason, count)}</li>)}
          </ul>
        )}

        {canDownload ? (
          <button type="button" onClick={download} className="w-full rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700">
            {t(`Download compressed PDF (${formatSize(outcome.outputBytes)})`, `압축한 PDF 받기 (${formatSize(outcome.outputBytes)})`)}
          </button>
        ) : (
          <p className="text-sm text-slate-600">{t('No smaller file was produced, so there is nothing to download.', '더 작은 파일이 만들어지지 않아 받을 파일이 없습니다.')}</p>
        )}
        <DoneNotice info={done} isEn={isEn} />
      </div>
    );
  };

  const levelOptions: { id: CompressionLevel; en: [string, string]; ko: [string, string] }[] = [
    { id: 'light', en: ['Light', 'Up to 200 dpi. Fine print stays sharp.'], ko: ['약하게', '최대 200dpi. 작은 글자도 선명합니다.'] },
    { id: 'recommended', en: ['Recommended', 'Up to 150 dpi. Good for screens and email.'], ko: ['권장', '최대 150dpi. 화면·메일용으로 충분합니다.'] },
    { id: 'strong', en: ['Strong', 'Up to 100 dpi. Smallest; check small print.'], ko: ['강하게', '최대 100dpi. 가장 작지만 작은 글자를 확인하세요.'] }
  ];

  const instructions = preset ? [
    'Add your PDF by dropping it on the box or choosing it.',
    `The target is already set to ${preset.label}. You can pick another size or switch to a quality level.`,
    'Press Compress PDF. The tool tries the sharpest setting first and goes lower only until the file fits.',
    'Compare the before and after sizes, then press Download.'
  ] : isEn ? [
    'Add your PDF by dropping it on the box or choosing it.',
    'Choose a quality level, or a target size such as 200 KB if a website has a limit.',
    'Press Compress PDF and wait while the images are re-encoded.',
    'Check the before and after sizes and the notes, then press Download.'
  ] : [
    'PDF를 상자에 끌어다 놓거나 선택해 엽니다.',
    '압축 단계를 고르거나, 제출 사이트에 용량 제한이 있으면 200KB 같은 목표 용량을 고릅니다.',
    '[PDF 압축하기]를 누르고 이미지를 다시 저장하는 동안 기다립니다.',
    '압축 전후 크기와 안내를 확인한 뒤 [받기]를 누릅니다.'
  ];

  const caveats = preset ? preset.caveats : isEn ? [
    'Only images are reduced. A PDF made of text and vector drawings shrinks very little, and the tool says so.',
    'Compressing a digitally signed PDF changes the file, so its signature will show as invalid.',
    'Images in CMYK, indexed colour or already-compact formats such as JBIG2 are kept as they are.'
  ] : [
    '이미지만 줄입니다. 글자와 벡터 위주의 PDF는 거의 줄지 않으며, 그 경우 그렇다고 알려 드립니다.',
    '전자서명이 있는 PDF를 압축하면 파일 내용이 바뀌어 서명이 유효하지 않다고 표시됩니다.',
    'CMYK·인덱스 색 이미지나 JBIG2처럼 이미 작은 형식의 이미지는 그대로 둡니다.'
  ];

  const faqs = preset ? preset.faqs : isEn ? [
    {
      question: 'How much smaller will my PDF get?',
      answer: 'It depends on what the PDF is made of. With this tool, a 10.9 MB PDF of three phone photos came to 301 KB at the Recommended level in Chrome, and a 2.06 MB scanned page to 39 KB. In a separate test, bringing a 39.3 MB 12-page phone scan down to 150 dpi (what Recommended does) gave 1.50 MB. A text-only PDF from a word processor may shrink by only a few percent, because the tool does not touch text or fonts.'
    },
    {
      question: 'Does compression lower the quality?',
      answer: 'Images are stored at a lower resolution and as JPEG, so they become slightly softer. Text and vector drawings are not changed. Light keeps up to 200 dpi, which is close to print quality; Strong goes down to 100 dpi, which is fine on screen but worth checking for small print.'
    },
    {
      question: 'Is my PDF uploaded to a server?',
      answer: 'No. The file is read and re-encoded inside this browser tab using your browser’s own image functions, and the result is saved to your device.'
    },
    {
      question: 'Can I compress a PDF to an exact size such as 100 KB?',
      answer: 'Choose Target size and pick 100 KB, 200 KB, 500 KB or 1 MB. The tool tries settings from mildest to strongest and stops at the first that fits. If none fits, it shows the smallest result and tells you.'
    }
  ] : [
    {
      question: '얼마나 줄어드나요?',
      answer: 'PDF가 무엇으로 이루어졌는지에 따라 다릅니다. 이 도구로 휴대폰 사진 3장이 든 10.9MB PDF는 크롬에서 권장 단계로 301KB, 2.06MB 스캔 1쪽은 39KB가 됐습니다. 따로 한 시험에서 39.3MB 12쪽 휴대폰 스캔을 150dpi(권장 단계와 같은 해상도)로 낮추면 1.50MB였습니다. 워드에서 만든 글자 위주 PDF는 글자와 글꼴을 건드리지 않기 때문에 몇 퍼센트만 줄 수 있습니다.'
    },
    {
      question: '압축하면 화질이 떨어지나요?',
      answer: '이미지를 낮은 해상도의 JPEG로 다시 저장하므로 조금 흐려집니다. 글자와 벡터 그림은 바뀌지 않습니다. 약하게는 최대 200dpi로 인쇄에 가깝고, 강하게는 100dpi로 화면에서는 괜찮지만 작은 글자는 확인이 필요합니다.'
    },
    {
      question: 'PDF가 서버로 업로드되나요?',
      answer: '아니요. 이 브라우저 탭 안에서 브라우저의 이미지 기능으로 읽고 다시 저장하며, 결과는 기기에 저장됩니다.'
    },
    {
      question: '100KB처럼 정해진 용량으로 맞출 수 있나요?',
      answer: '"목표 용량"에서 100KB, 200KB, 500KB, 1MB 중 하나를 고르세요. 가장 약한 설정부터 차례로 시도해 처음 맞는 결과에서 멈춥니다. 어떤 설정으로도 맞지 않으면 가장 작은 결과와 함께 그렇다고 알려 드립니다.'
    }
  ];

  const otherTargets = compressTargets.filter((target) => target.slug !== preset?.slug);
  const relatedTools = isEn ? [
    ...(preset ? [{ name: 'Compress PDF', path: '/en/compress-pdf/', desc: 'Choose a quality level instead of a size.' }] : []),
    ...otherTargets.slice(0, preset ? 1 : 2).map((target) => ({ name: target.title, path: `/en/${target.slug}/`, desc: `Preset for upload limits of ${target.label}.` })),
    { name: 'Delete PDF Pages', path: '/en/pdf-delete-pages/', desc: 'Drop pages you do not need before compressing.' },
    { name: 'Split PDF', path: '/en/pdf-split/', desc: 'Break a long document into parts that each fit a limit.' }
  ] : [
    { name: 'PDF 페이지 삭제', path: '/pdf-delete-pages/', desc: '압축 전에 필요 없는 페이지를 지웁니다.' },
    { name: 'PDF 분할', path: '/pdf-split/', desc: '긴 문서를 용량 제한에 맞게 나눕니다.' },
    { name: 'JPG PDF 변환', path: '/jpg-to-pdf/', desc: '사진을 PDF로 만들 때부터 작은 용량을 고릅니다.' }
  ];

  return (
    <DocLayout
      seoTitle={preset ? preset.seoTitle : t('Compress PDF Online Free, No Upload | PDFFlow', 'PDF 압축 - 업로드 없이 PDF 용량 줄이기 | PDFFlow')}
      seoDesc={preset ? preset.seoDesc : t(
        'Reduce PDF file size in your browser without uploading. Choose a quality level or a target size like 200 KB, and see the before and after size first.',
        '업로드 없이 브라우저에서 PDF 용량을 줄입니다. 압축 단계나 200KB 같은 목표 용량을 고르고, 압축 전후 크기를 확인한 뒤 받으세요.'
      )}
      title={preset ? preset.title : t('Compress PDF', 'PDF 압축')}
      description={preset ? preset.description : t(
        'Make scanned and photo-heavy PDFs smaller without sending them anywhere. Text and fonts are kept; only images are reduced.',
        '스캔·사진이 많은 PDF의 용량을 어디로도 보내지 않고 줄입니다. 글자와 글꼴은 그대로 두고 이미지만 줄입니다.'
      )}
      instructions={instructions}
      caveats={caveats}
      faqs={faqs}
      relatedTools={relatedTools}
      guideOverride={preset?.guide}
      englishOnly={Boolean(preset)}
    >
      {!file ? (
        <div
          onDragOver={(event) => { event.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={async (event) => {
            event.preventDefault();
            setIsDragOver(false);
            if (event.dataTransfer.files?.[0]) await loadFile(event.dataTransfer.files[0]);
          }}
          className={`relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center transition ${
            isDragOver ? 'border-violet-500 bg-violet-50/50' : 'border-slate-300 hover:border-violet-500 hover:bg-slate-50'
          }`}
        >
          <input
            type="file"
            accept=".pdf,application/pdf"
            aria-label={t('Choose a PDF to compress', '압축할 PDF 선택')}
            disabled={processing}
            onChange={async (event) => {
              if (event.target.files?.[0]) await loadFile(event.target.files[0]);
              event.target.value = '';
            }}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
          <div className="mb-4 text-4xl">🗜️</div>
          <p className="text-sm font-semibold text-slate-800">
            {processing ? progress : t('Drop a PDF here, or click to choose one', '압축할 PDF를 끌어다 놓거나 클릭해 고르세요')}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {t('The file stays on this device. Nothing is uploaded.', '파일은 이 기기 밖으로 나가지 않습니다. 업로드하지 않습니다.')}
          </p>
          {error && <p className="mt-3 text-sm font-medium text-red-600">{error}</p>}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900" title={file.name}>{file.name}</p>
              <p className="text-xs text-slate-500">
                {formatSize(file.size)} · {t(`${file.pageCount} ${file.pageCount === 1 ? 'page' : 'pages'}`, `${file.pageCount}쪽`)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => { setFile(null); setOutcome(null); setDone(null); }}
              disabled={processing}
              className="rounded px-2.5 py-1 text-xs font-semibold text-red-500 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:text-slate-400 disabled:hover:bg-transparent"
            >
              {t('Change file', '파일 변경')}
            </button>
          </div>

          <fieldset className="space-y-4 rounded-xl border border-slate-200 bg-white p-5" disabled={processing}>
            <legend className="px-1 text-sm font-bold text-slate-900">{t('How small?', '얼마나 줄일까요?')}</legend>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1">
              {(['level', 'target'] as Mode[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={mode === option}
                  onClick={() => { setMode(option); setOutcome(null); setDone(null); }}
                  className={`rounded-md px-4 py-1.5 text-sm font-semibold transition ${mode === option ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  {option === 'level' ? t('Quality level', '압축 단계') : t('Target size', '목표 용량')}
                </button>
              ))}
            </div>

            {mode === 'level' ? (
              <div className="grid gap-3 sm:grid-cols-3">
                {levelOptions.map((option) => {
                  const [label, hint] = isEn ? option.en : option.ko;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={level === option.id}
                      onClick={() => { setLevel(option.id); setOutcome(null); setDone(null); }}
                      className={`rounded-lg border p-4 text-left transition ${level === option.id ? 'border-violet-600 bg-violet-50' : 'border-slate-200 hover:bg-slate-50'}`}
                    >
                      <span className={`block text-sm font-bold ${level === option.id ? 'text-violet-700' : 'text-slate-900'}`}>{label}</span>
                      <span className="mt-1 block text-xs text-slate-500">{hint}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {TARGETS.map((bytes) => (
                    <button
                      key={bytes}
                      type="button"
                      aria-pressed={targetBytes === bytes}
                      onClick={() => { setTargetBytes(bytes); setOutcome(null); setDone(null); }}
                      className={`rounded-lg border p-3 text-center text-sm font-bold transition ${targetBytes === bytes ? 'border-violet-600 bg-violet-50 text-violet-700' : 'border-slate-200 text-slate-800 hover:bg-slate-50'}`}
                    >
                      {t('Under ', '')}{targetLabel(bytes)}{t('', ' 이하')}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {file.size <= targetBytes
                    ? t('Your file is already under this size. The tool will still try the mildest setting.', '이미 이 용량보다 작은 파일입니다. 그래도 가장 약한 설정으로 시도합니다.')
                    : t('Settings are tried from sharpest to smallest, stopping at the first that fits.', '가장 선명한 설정부터 시도해 처음 맞는 결과에서 멈춥니다.')}
                </p>
              </div>
            )}
          </fieldset>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={run}
              disabled={processing}
              className="flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-violet-400"
            >
              {processing && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
              {processing ? (progress || t('Compressing…', '압축 중…')) : t('Compress PDF', 'PDF 압축하기')}
            </button>
          </div>
          {error && <p className="text-sm font-medium text-red-600">{error}</p>}
          {renderOutcome()}
        </div>
      )}
      {preset && (
        <p className="mt-6 text-xs text-slate-500">
          {'Need a different limit? '}
          {compressTargets.filter((target) => target.slug !== preset.slug).map((target, index, list) => (
            <React.Fragment key={target.slug}>
              <Link to={`/en/${target.slug}/`} className="underline hover:text-violet-700">{target.label}</Link>
              {index < list.length - 1 ? ', ' : ''}
            </React.Fragment>
          ))}
          {' or '}
          <Link to="/en/compress-pdf/" className="underline hover:text-violet-700">choose a quality level</Link>.
        </p>
      )}
    </DocLayout>
  );
};

export default CompressPdf;
