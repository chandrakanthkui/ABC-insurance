import React from 'react';
import { Box, Paper, Typography, IconButton, CircularProgress, Divider, List, ListItem, ListItemText, Button } from '@mui/material';
import { ArrowBack, ArrowForward } from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetDocumentMetadata, useGetDocumentPage, useGetAnnotations, useCreateAnnotation } from '@api/queries';
import { apiClient } from '@api/client';
import { usePermission, useUser } from '@hooks/index';
import { createDummyPdfBlobUrl } from '@utils/dummyPdf';

export default function DocumentWorkspacePage() {
  const { documentId } = useParams<{ claimId: string; documentId: string }>();
  const navigate = useNavigate();
  const user = useUser();
  const canEdit = usePermission('documents', 'edit');

  const { data: metadata, isLoading: metaLoading, isError: metaError } = useGetDocumentMetadata(documentId || '');
  const [pageNum, setPageNum] = React.useState(1);
  const { data: page, isLoading: pageLoading, isError: pageError } = useGetDocumentPage(
    documentId || '',
    pageNum,
    Boolean(documentId) && metadata?.mimeType !== 'pdf'
  );
  const { data: annotations, isLoading: annLoading } = useGetAnnotations(documentId || '');

  const createAnnotation = useCreateAnnotation();
  const [pageBlobUrl, setPageBlobUrl] = React.useState<string | null>(null);
  const [thumbnails, setThumbnails] = React.useState<{ page: number; url: string }[]>([]);
  const [loadingThumbs, setLoadingThumbs] = React.useState(false);
  const [dummyPdfUrl, setDummyPdfUrl] = React.useState<string | null>(null);
  const [pdfWorkerError, setPdfWorkerError] = React.useState<string | null>(null);
  const pdfWorkerRef = React.useRef<Worker | null>(null);
  const [pdfWorkerLoaded, setPdfWorkerLoaded] = React.useState(false);
  const [pdfWorkerLoading, setPdfWorkerLoading] = React.useState(false);
  const pageRenderRequestIdRef = React.useRef(0);
  const thumbnailRequestsRef = React.useRef(0);
  const documentUrl = React.useMemo(
    () => (documentId ? apiClient.getDocumentDownloadUrl(documentId) : null),
    [documentId]
  );

  // Create per-page blob URL when `page` (ArrayBuffer) arrives
  React.useEffect(() => {
    if (!page) {
      setPageBlobUrl(null);
      return;
    }

    try {
      const arr = page instanceof ArrayBuffer ? new Uint8Array(page) : new Uint8Array(page as any);
      const mime = metadata?.mimeType || (arr[0] === 0x25 && arr[1] === 0x50 ? 'application/pdf' : 'image/png');
      let url: string | null = null;
      // if PDF and we have a worker, prefer having worker render the page
      if (mime.includes('pdf') && pdfWorkerRef.current) {
        // load the full PDF into worker and request render
        try {
          const buffer = arr.buffer;
          pdfWorkerRef.current.postMessage({ type: 'load', data: buffer }, [buffer]);
        } catch (err) {
          // if transfer fails, fall back to blob URL
          const pageBlob = new Blob([arr.buffer], { type: mime });
          url = URL.createObjectURL(pageBlob);
          setPageBlobUrl(url);
        }
      } else {
        const pageBlob = new Blob([arr.buffer], { type: mime });
        url = URL.createObjectURL(pageBlob);
        setPageBlobUrl(url);
      }
      return () => {
        if (url) URL.revokeObjectURL(url);
        setPageBlobUrl(null);
      };
    } catch (err) {
      console.error('Failed to create page blob URL', err);
      setPageBlobUrl(null);
    }
  }, [page, metadata]);

  // Thumbnail preview generation is handled by the worker once the PDF has loaded
  React.useEffect(() => {
    return () => {
      for (const t of thumbnails) URL.revokeObjectURL(t.url);
    };
  }, [thumbnails]);

  // Create/cleanup PDF worker when metadata indicates PDF and load via URL range support
  React.useEffect(() => {
    if (!metadata?.mimeType?.includes('pdf') || !documentUrl) return;

    setPdfWorkerLoading(true);
    setPdfWorkerLoaded(false);

    try {
      // eslint-disable-next-line no-undef
      pdfWorkerRef.current = new Worker(new URL('../../workers/pdfWorker.ts', import.meta.url), { type: 'module' });
      pdfWorkerRef.current.onmessage = (ev: MessageEvent) => {
        const m = ev.data;
        if (m.type === 'loaded') {
          setPdfWorkerLoaded(true);
          setPdfWorkerLoading(false);
          setPdfWorkerError(null);
        }

        if (m.type === 'pageRendered') {
          const ab = m.buffer as ArrayBuffer;
          const blob = new Blob([ab], { type: m.mime || 'image/png' });
          const url = URL.createObjectURL(blob);

          if (m.purpose === 'thumbnail') {
            setThumbnails((prev) => {
              const existing = prev.filter((item) => item.page !== m.page);
              const previous = prev.find((item) => item.page === m.page);
              if (previous) URL.revokeObjectURL(previous.url);
              return [...existing, { page: m.page, url }].sort((a, b) => a.page - b.page);
            });
            if (thumbnailRequestsRef.current > 0) {
              thumbnailRequestsRef.current -= 1;
              if (thumbnailRequestsRef.current <= 0) {
                setLoadingThumbs(false);
              }
            }
            return;
          }

          if (m.requestId === pageRenderRequestIdRef.current) {
            setPageBlobUrl((prev) => {
              if (prev) URL.revokeObjectURL(prev);
              return url;
            });
          } else {
            URL.revokeObjectURL(url);
          }
        }

        if (m.type === 'error') {
          console.error('PDF worker error:', m.message);
          setPdfWorkerError(String(m.message));
          setPdfWorkerLoading(false);
        }
      };

      pdfWorkerRef.current.postMessage({ type: 'load', url: documentUrl, chunkSize: 256 * 1024 });
    } catch (err) {
      console.warn('Failed to start PDF worker', err);
      setPdfWorkerError(String(err));
      setPdfWorkerLoading(false);
    }

    return () => {
      if (pdfWorkerRef.current) {
        pdfWorkerRef.current.terminate();
        pdfWorkerRef.current = null;
        setPdfWorkerLoaded(false);
      }
    };
  }, [documentUrl, metadata?.mimeType]);

  React.useEffect(() => {
    if (page && dummyPdfUrl) {
      URL.revokeObjectURL(dummyPdfUrl);
      setDummyPdfUrl(null);
      return undefined;
    }

    if (!page && !pageLoading && (pageError || metaError) && !dummyPdfUrl) {
      const url = createDummyPdfBlobUrl();
      setDummyPdfUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    }

    return undefined;
  }, [page, pageError, pageLoading, metaError, dummyPdfUrl]);

  // Request a PDF page render when the worker is ready
  React.useEffect(() => {
    if (!pdfWorkerLoaded || !pdfWorkerRef.current) return;

    const requestId = ++pageRenderRequestIdRef.current;
    pdfWorkerRef.current.postMessage({ type: 'renderPage', page: pageNum, scale: 1.5, requestId });
  }, [pageNum, pdfWorkerLoaded]);

  // Generate thumbnail previews using the worker when the PDF is loaded
  React.useEffect(() => {
    if (!pdfWorkerLoaded || !pdfWorkerRef.current || !metadata?.pageCount) return;

    const count = Math.min(6, metadata.pageCount);
    if (count === 0) return;

    setLoadingThumbs(true);
    setThumbnails([]);
    thumbnailRequestsRef.current = count;

    for (let p = 1; p <= count; p += 1) {
      pdfWorkerRef.current.postMessage({ type: 'renderPage', page: p, scale: 0.3, purpose: 'thumbnail' });
    }
  }, [pdfWorkerLoaded, metadata?.pageCount]);

  if (!documentId) {
    return <Typography>Document not specified</Typography>;
  }

  return (
    <Box sx={{ display: 'flex', gap: 2, height: '100%' }}>
      <Paper sx={{ width: 320, p: 2, overflow: 'auto' }}>
        {metaLoading ? (
          <CircularProgress />
        ) : (
          <>
            <Typography variant="h6">{metadata?.name || 'Document'}</Typography>
            <Typography variant="body2" color="text.secondary">{metadata?.format} • {metadata?.pageCount} pages</Typography>
            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2">Preview</Typography>
            <Box sx={{ display: 'flex', gap: 1, mt: 1, mb: 2, overflowX: 'auto' }}>
              {loadingThumbs ? (
                <CircularProgress size={18} />
              ) : (
                thumbnails.map((t) => (
                  <Box
                    key={t.page}
                    onClick={() => setPageNum(t.page)}
                    sx={{ width: 72, height: 100, cursor: 'pointer', border: pageNum === t.page ? '2px solid' : '1px solid', borderColor: pageNum === t.page ? 'primary.main' : 'divider' }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={t.url} alt={`p${t.page}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </Box>
                ))
              )}
            </Box>

            <Typography variant="subtitle2">Annotations</Typography>
            {annLoading ? (
              <CircularProgress size={18} />
            ) : (
              <List dense>
                {annotations?.map((a: any) => (
                  <ListItem key={a.id}>
                    <ListItemText primary={a.type} secondary={a.note || a.text} />
                  </ListItem>
                ))}
                {!annotations?.length && <ListItem><ListItemText primary="No annotations" /></ListItem>}
              </List>
            )}

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2">Actions</Typography>
            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
              <Button size="small" variant="outlined" onClick={() => navigate(-1)}>Back</Button>
              {canEdit && (
                <Button
                  size="small"
                  variant="contained"
                  onClick={() => {
                    createAnnotation.mutate({
                      documentId,
                      annotation: {
                        pageNum,
                        content: 'Demo note',
                        author: user?.id || 'system',
                        type: 'comment',
                        createdAt: new Date(),
                        updatedAt: new Date(),
                        id: `ann-${Date.now()}`,
                      },
                    });
                  }}
                >
                  Add Note
                </Button>
              )}
            </Box>
          </>
        )}
      </Paper>

      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, p: 1 }}>
          <IconButton onClick={() => setPageNum((n) => Math.max(1, n - 1))}>
            <ArrowBack />
          </IconButton>
          <Typography>Page {pageNum} / {metadata?.pageCount || '?'}</Typography>
          <IconButton onClick={() => setPageNum((n) => (metadata?.pageCount ? Math.min(metadata.pageCount, n + 1) : n + 1))}>
            <ArrowForward />
          </IconButton>
        </Box>

        <Paper sx={{ width: '100%', maxWidth: 1000, height: 'calc(100vh - 140px)', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
          {pageLoading ? (
            <CircularProgress />
          ) : pageBlobUrl || dummyPdfUrl ? (
            (metadata?.mimeType?.includes('pdf') || dummyPdfUrl) ? (
              <iframe
                title="Page preview"
                src={pageBlobUrl || dummyPdfUrl || ''}
                style={{ width: '100%', height: '100%', border: 'none' }}
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={pageBlobUrl || ''} alt={`Page ${pageNum}`} style={{ maxWidth: '100%', maxHeight: '100%' }} />
            )
          ) : metadata?.mimeType?.includes('pdf') ? (
            <Box sx={{ textAlign: 'center' }}>
              {pdfWorkerError && documentUrl ? (
                <>
                  <Typography sx={{ mb: 1 }} color="text.secondary">
                    Worker rendering failed, falling back to browser PDF viewer.
                  </Typography>
                  <iframe
                    title="PDF direct preview"
                    src={documentUrl}
                    style={{ width: '100%', height: '100%', border: 'none' }}
                  />
                </>
              ) : (
                <>
                  <Typography sx={{ mb: 1 }} color="text.secondary">
                    Loading PDF preview... if the document is large, this may take a moment.
                  </Typography>
                  {pdfWorkerLoading ? <CircularProgress /> : <Typography color="text.secondary">Preparing PDF worker...</Typography>}
                </>
              )}
            </Box>
          ) : (
            <Typography color="text.secondary">No preview available</Typography>
          )}
        </Paper>
      </Box>
    </Box>
  );
}
