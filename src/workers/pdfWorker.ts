/// <reference lib="webworker" />
import { getDocument } from 'pdfjs-dist';

let pdfDoc: any = null;
let currentUrl: string | null = null;

self.addEventListener('message', async (ev: MessageEvent) => {
  const msg = ev.data;
  try {
    if (msg.type === 'load') {
      const url = msg.url as string;
      const chunkSize = msg.chunkSize as number | undefined;
      if (!url) throw new Error('PDF URL is required to load document');

      if (currentUrl !== url) {
        pdfDoc = null;
        currentUrl = url;
      }

      if (!pdfDoc) {
        const loadingTask = getDocument({
          url,
          rangeChunkSize: chunkSize || 256 * 1024,
          disableWorker: true,
          useSystemFetch: true,
        } as any);
        pdfDoc = await loadingTask.promise;
      }

      (self as unknown as DedicatedWorkerGlobalScope).postMessage({ type: 'loaded', pages: pdfDoc.numPages });
      return;
    }

    if (msg.type === 'renderPage') {
      if (!pdfDoc) {
        (self as unknown as DedicatedWorkerGlobalScope).postMessage({ type: 'error', message: 'Document not loaded' });
        return;
      }

      const pageNum = msg.page as number;
      const scale = msg.scale || 1.5;
      const page = await pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale });

      const offscreen = new OffscreenCanvas(viewport.width, viewport.height);
      const ctx = offscreen.getContext('2d');
      if (!ctx) {
        throw new Error('Canvas context unavailable');
      }

      const renderContext = {
        canvasContext: ctx as any,
        viewport,
      };

      await page.render(renderContext).promise;
      const blob = await offscreen.convertToBlob({ type: 'image/png' });
      const ab = await blob.arrayBuffer();
      (self as unknown as DedicatedWorkerGlobalScope).postMessage(
        { type: 'pageRendered', page: pageNum, buffer: ab, mime: 'image/png' },
        [ab]
      );
    }
  } catch (err: any) {
    postMessage({ type: 'error', message: String(err) });
  }
});

export {};
