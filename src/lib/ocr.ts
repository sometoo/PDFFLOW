import workerUrl from 'tesseract.js/dist/worker.min.js?url';

export type OcrLanguage = 'eng' | 'eng+kor';

interface OcrReply {
  jobId: string;
  status: 'resolve' | 'reject' | 'progress';
  data: { text?: string; progress?: number } | string;
}

// Thin transport for the pinned Tesseract.js 7 worker protocol. Unlike
// createWorker(), this owns the native handle before initialization, so failed
// language downloads and cancellation cannot leave inaccessible workers alive.
export async function createOcrSession(language: OcrLanguage, signal: AbortSignal, progress: (value: number) => void) {
  signal.throwIfAborted();
  const worker = new Worker(workerUrl);
  let stopped = false;
  let sequence = 0;
  let onProgress = progress;
  let pending: { id: string; resolve: (value: OcrReply['data']) => void; reject: (reason: Error) => void } | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const close = (reason: Error = new DOMException('Cancelled', 'AbortError')) => {
    if (stopped) return;
    stopped = true;
    clearTimeout(timer);
    signal.removeEventListener('abort', onAbort);
    worker.onmessage = null;
    worker.onerror = null;
    worker.onmessageerror = null;
    worker.terminate();
    pending?.reject(reason);
    pending = undefined;
  };
  const onAbort = () => close();
  signal.addEventListener('abort', onAbort, { once: true });
  worker.onerror = (event) => {
    event.preventDefault();
    close(new Error('OCR worker failed. Check your connection and try again.'));
  };
  worker.onmessageerror = () => close(new Error('OCR returned an unreadable response. Please try again.'));
  worker.onmessage = (event: MessageEvent<OcrReply>) => {
    const { jobId, status, data } = event.data;
    if (stopped || !pending || pending.id !== jobId) return;
    if (status === 'progress') {
      if (typeof data === 'object' && typeof data.progress === 'number') onProgress(data.progress);
      return;
    }
    if (status === 'reject') {
      close(new Error('OCR could not process this page. Check your connection and OCR language, then try again. ' + String(data)));
      return;
    }
    clearTimeout(timer);
    const done = pending;
    pending = undefined;
    done.resolve(data);
  };

  const request = (action: string, payload: object, transfer: Transferable[] = []) => new Promise<OcrReply['data']>((resolve, reject) => {
    if (stopped || signal.aborted) { reject(new DOMException('Cancelled', 'AbortError')); return; }
    if (pending) { reject(new Error('OCR is already processing a page.')); return; }
    const id = 'ocr-' + (++sequence);
    pending = { id, resolve, reject };
    timer = setTimeout(() => close(new Error('OCR timed out. Check your connection or try fewer pages.')), 120_000);
    try { worker.postMessage({ workerId: 'pdfflow-ocr', jobId: id, action, payload }, transfer); }
    catch (error) { close(error instanceof Error ? error : new Error(String(error))); }
  });

  try {
    await request('load', { options: { lstmOnly: true } });
    await request('loadLanguage', { langs: language, options: { lstmOnly: true, gzip: true } });
    await request('initialize', { langs: language, oem: 1, config: {} });
    return {
      recognize: async (canvas: HTMLCanvasElement, report: (value: number) => void = progress) => {
        signal.throwIfAborted();
        onProgress = report;
        const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => {
          if (value) resolve(value); else reject(new Error('Could not prepare this page for OCR.'));
        }, 'image/png'));
        signal.throwIfAborted();
        const buffer = await blob.arrayBuffer();
        signal.throwIfAborted();
        const result = await request('recognize', { image: new Uint8Array(buffer), options: {}, output: { text: true } }, [buffer]);
        return typeof result === 'object' ? result.text ?? '' : '';
      },
      close: () => close(),
    };
  } catch (error) {
    close(error instanceof Error ? error : new Error(String(error)));
    throw error;
  }
}
