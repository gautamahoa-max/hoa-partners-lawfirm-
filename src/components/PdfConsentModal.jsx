import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getConsentArchiveEntry, pdfjsLib } from '../utils/consentArchive';
import {
  CONSENT_ZOOM_MAX,
  CONSENT_ZOOM_MIN,
  buildConsentPageOverlays,
  clampConsentZoom,
  computePinchZoomScroll,
  renderConsentPdfPage,
} from '../utils/consentPdf';
import { formatConsentDateLabels } from '../utils/formatters';

const EMPTY_OVERLAYS = [];

function PdfPageCanvas({ pdfDoc, pageNumber, zoom, baseWidth, watermarkLabel, overlays }) {
  const canvasRef = useRef(null);
  const overlaysKey = JSON.stringify(overlays || EMPTY_OVERLAYS);

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return undefined;
    let cancelled = false;
    let renderTask = null;
    const parsedOverlays = JSON.parse(overlaysKey);

    (async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;

        const unscaledViewport = page.getViewport({ scale: 1 });
        const targetCssWidth = Math.max(260, baseWidth) * zoom;
        const scale = targetCssWidth / unscaledViewport.width;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;

        await renderConsentPdfPage({
          page,
          canvas,
          scale,
          dpr,
          overlays: parsedOverlays,
          pdfjsLib,
          isCancelled: () => cancelled,
          onTaskCreated: (task) => {
            renderTask = task;
          },
        });
      } catch (err) {
        if (err?.name !== 'RenderingCancelledException' && !cancelled) {
          console.error(`Lỗi kết xuất trang PDF ${pageNumber}:`, err);
        }
      }
    })();

    return () => {
      cancelled = true;
      if (renderTask) {
        renderTask.cancel();
      }
    };
  }, [pdfDoc, pageNumber, zoom, baseWidth, overlaysKey]);

  const targetCssWidth = Math.floor(Math.max(260, baseWidth) * zoom);

  return (
    <div
      data-preserve-light="true"
      className="relative mx-auto bg-white shadow-[0_6px_28px_rgba(15,23,42,0.22)] border border-slate-200 overflow-hidden select-none"
      style={{ width: `${targetCssWidth}px`, WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* pointer-events-none ngăn lưu ảnh / kéo thả trực tiếp từ canvas trên cả desktop và mobile */}
      <canvas ref={canvasRef} className="block w-full h-auto pointer-events-none" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <span className="-rotate-[30deg] text-slate-900/[0.045] font-bold tracking-[0.22em] text-xl sm:text-3xl uppercase whitespace-nowrap">
          {watermarkLabel}
        </span>
      </div>
    </div>
  );
}

/**
 * View-only PDF modal rendered strictly onto protected canvases (no download/print toolbar).
 */
export default function PdfConsentModal({
  lang,
  formT,
  consentAcceptedAt,
  consentNumber = '',
  onClose,
  onAgree,
}) {
  const scrollRef = useRef(null);
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const previouslyFocusedRef = useRef(null);
  const pageRefs = useRef({});
  const hasAutoJumpedRef = useRef(false);
  const dateLabels = useMemo(() => formatConsentDateLabels(consentAcceptedAt), [consentAcceptedAt]);
  const archiveEntry = useMemo(() => getConsentArchiveEntry(), []);
  const previewConsentNumber = consentNumber || '';

  const [pdfDoc, setPdfDoc] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pinchPreview, setPinchPreview] = useState(null);
  const [baseWidth, setBaseWidth] = useState(720);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const zoomRef = useRef(1);
  zoomRef.current = zoom;
  const pinchStateRef = useRef({
    active: false,
    startDist: 0,
    startZoom: 1,
    latestZoom: 1,
    focalX: 0,
    focalY: 0,
    startScrollLeft: 0,
    startScrollTop: 0,
  });
  const pendingScrollRef = useRef(null);

  useEffect(() => {
    const pending = pendingScrollRef.current;
    if (!pending || !scrollRef.current) return;
    pendingScrollRef.current = null;
    scrollRef.current.scrollLeft = pending.scrollLeft;
    scrollRef.current.scrollTop = pending.scrollTop;
  }, [zoom]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return undefined;

    const getTouchDist = (t1, t2) => Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);

    const handleTouchStart = (e) => {
      if (e.touches.length !== 2) return;
      const dist = getTouchDist(e.touches[0], e.touches[1]);
      if (dist <= 0) return;
      const rect = container.getBoundingClientRect();
      const focalX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left;
      const focalY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top;
      const startZoom = zoomRef.current;
      pinchStateRef.current = {
        active: true,
        startDist: dist,
        startZoom,
        latestZoom: startZoom,
        focalX,
        focalY,
        startScrollLeft: container.scrollLeft,
        startScrollTop: container.scrollTop,
      };
    };

    const handleTouchMove = (e) => {
      if (e.touches.length !== 2 || !pinchStateRef.current.active) return;
      e.preventDefault();
      const dist = getTouchDist(e.touches[0], e.touches[1]);
      const state = pinchStateRef.current;
      if (state.startDist <= 0) return;
      const nextZoom = clampConsentZoom(state.startZoom * (dist / state.startDist));
      state.latestZoom = nextZoom;
      setPinchPreview({
        scale: nextZoom / state.startZoom,
        originX: state.startScrollLeft + state.focalX,
        originY: state.startScrollTop + state.focalY,
      });
    };

    const finishPinch = (e) => {
      const state = pinchStateRef.current;
      if (!state.active || (e.touches && e.touches.length >= 2)) return;
      state.active = false;
      const committed = computePinchZoomScroll({
        startZoom: state.startZoom,
        targetZoom: state.latestZoom,
        startScrollLeft: state.startScrollLeft,
        startScrollTop: state.startScrollTop,
        focalX: state.focalX,
        focalY: state.focalY,
      });
      setPinchPreview(null);
      if (committed.zoom !== zoomRef.current) {
        pendingScrollRef.current = {
          scrollLeft: committed.scrollLeft,
          scrollTop: committed.scrollTop,
        };
        setZoom(committed.zoom);
      }
    };

    const preventSafariGesture = (e) => {
      e.preventDefault();
    };

    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', finishPinch, { passive: true });
    container.addEventListener('touchcancel', finishPinch, { passive: true });
    container.addEventListener('gesturestart', preventSafariGesture, { passive: false });
    container.addEventListener('gesturechange', preventSafariGesture, { passive: false });

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', finishPinch);
      container.removeEventListener('touchcancel', finishPinch);
      container.removeEventListener('gesturestart', preventSafariGesture);
      container.removeEventListener('gesturechange', preventSafariGesture);
    };
  }, []);

  useEffect(() => {
    const updateWidth = () => {
      if (!scrollRef.current) return;
      const available = scrollRef.current.clientWidth - 32;
      setBaseWidth(Math.min(Math.max(available, 280), 760));
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    previouslyFocusedRef.current = document.activeElement;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
        if (focusable.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && (!dialogRef.current.contains(document.activeElement) || document.activeElement === first)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (!dialogRef.current.contains(document.activeElement) || document.activeElement === last)) {
          e.preventDefault();
          first.focus();
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && ['s', 'p', 'c', 'u'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown, true);
      if (previouslyFocusedRef.current && typeof previouslyFocusedRef.current.focus === 'function') {
        previouslyFocusedRef.current.focus();
      }
    };
  }, [onClose]);

  useEffect(() => {
    let active = true;
    let loadedDoc = null;
    const abortController = new AbortController();

    (async () => {
      try {
        setLoading(true);
        setLoadError('');
        const response = await fetch(archiveEntry.pdfUrl, { signal: abortController.signal });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const buffer = await response.arrayBuffer();
        if (!active) return;

        const loadingTask = pdfjsLib.getDocument({ data: buffer });
        loadedDoc = await loadingTask.promise;
        if (!active) {
          await loadedDoc.destroy();
          return;
        }
        setPdfDoc(loadedDoc);
        setNumPages(loadedDoc.numPages);
      } catch (err) {
        if (err?.name !== 'AbortError' && active) {
          console.error('Không thể tải file PDF Thư chấp thuận:', err);
          setLoadError(
            lang === 'en'
              ? 'Unable to display the PDF document at the moment. Please try again.'
              : 'Không thể hiển thị văn bản PDF lúc này. Quý khách vui lòng thử lại.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
      abortController.abort();
      if (loadedDoc) {
        loadedDoc.destroy().catch(() => {});
      }
    };
  }, [lang, archiveEntry]);

  useEffect(() => {
    if (!pdfDoc || archiveEntry.layout !== 'split' || numPages < 6 || hasAutoJumpedRef.current) return;
    hasAutoJumpedRef.current = true;
    if (lang === 'en') {
      requestAnimationFrame(() => {
        pageRefs.current[6]?.scrollIntoView({ behavior: 'auto', block: 'start' });
      });
    }
  }, [pdfDoc, numPages, lang, archiveEntry]);

  const jumpToPage = (pageNum) => {
    pageRefs.current[pageNum]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      className="fixed inset-0 h-dvh z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4 select-none print:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hp-doc-viewer-title"
      onClick={onClose}
      onContextMenu={(e) => e.preventDefault()}
      onCopy={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      <div
        ref={dialogRef}
        className="bg-slate-100 border border-slate-300 rounded-2xl max-w-4xl w-full h-full max-h-full sm:h-[90vh] flex flex-col shadow-2xl overflow-hidden text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Viewer Toolbar (No Download / No Print) */}
        <div className="px-3.5 sm:px-6 py-2.5 sm:py-3.5 border-b border-slate-200 bg-white flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <h2
              id="hp-doc-viewer-title"
              className="text-sm sm:text-base font-bold text-[#0F2144] tracking-tight truncate"
            >
              {formT.privacyModalTitle}
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5 truncate">
              {formT.privacyModalSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {archiveEntry.layout === 'split' && numPages >= 6 && (
              <div className="hidden md:flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => jumpToPage(1)}
                  className="px-2 py-1 rounded-md text-[#0F2144] hover:bg-white transition-colors cursor-pointer"
                >
                  VN (1–5)
                </button>
                <button
                  type="button"
                  onClick={() => jumpToPage(6)}
                  className="px-2 py-1 rounded-md text-[#0F2144] hover:bg-white transition-colors cursor-pointer"
                >
                  {`EN (6–${numPages})`}
                </button>
              </div>
            )}

            <div className="flex items-center rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700">
              <button
                type="button"
                onClick={() => setZoom((z) => clampConsentZoom(z - 0.15))}
                disabled={zoom <= CONSENT_ZOOM_MIN}
                aria-label={lang === 'en' ? 'Zoom out' : 'Thu nhỏ'}
                className="min-h-[36px] px-2 sm:px-2.5 py-1 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                title={lang === 'en' ? 'Reset zoom to 100%' : 'Đặt lại tỷ lệ 100%'}
                className="px-1 text-[11px] tabular-nums min-w-[2.7rem] text-center hover:text-[#0F2144] cursor-pointer"
              >
                {Math.round(zoom * (pinchPreview?.scale || 1) * 100)}%
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => clampConsentZoom(z + 0.15))}
                disabled={zoom >= CONSENT_ZOOM_MAX}
                aria-label={lang === 'en' ? 'Zoom in' : 'Phóng to'}
                className="min-h-[36px] px-2 sm:px-2.5 py-1 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                +
              </button>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label={formT.privacyModalClose}
              className="min-h-[40px] px-2.5 sm:px-3 rounded-lg inline-flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-950 text-xs font-semibold cursor-pointer transition-colors"
            >
              <span aria-hidden="true" className="text-base leading-none">×</span>
              <span>{lang === 'en' ? 'Close' : 'Đóng'}</span>
            </button>
          </div>
        </div>

        {/* Scrollable PDF Pages */}
        <div
          ref={scrollRef}
          style={{ touchAction: 'pan-x pan-y' }}
          className="flex-1 min-h-0 overflow-auto overscroll-contain p-3 sm:p-6 bg-slate-200/70"
        >
          {loading && (
            <div className="h-full min-h-[240px] flex flex-col items-center justify-center gap-2 text-xs sm:text-sm text-slate-600">
              <div className="w-6 h-6 border-2 border-[#0F2144] border-t-transparent rounded-full animate-spin" />
              <span>{lang === 'en' ? 'Loading PDF document...' : 'Đang tải tài liệu PDF...'}</span>
            </div>
          )}

          {loadError && !loading && (
            <div className="max-w-md mx-auto my-12 p-4 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 text-center">
              {loadError}
            </div>
          )}

          {!loading && !loadError && pdfDoc && (
            <div
              className="min-w-full w-fit mx-auto space-y-4 sm:space-y-5 will-change-transform"
              style={
                pinchPreview
                  ? {
                      transform: `scale(${pinchPreview.scale})`,
                      transformOrigin: `${pinchPreview.originX}px ${pinchPreview.originY}px`,
                    }
                  : undefined
              }
            >
              {Array.from({ length: numPages }, (_, idx) => {
                const pageNumber = idx + 1;
                const pageOverlays = buildConsentPageOverlays({
                  pageNumber,
                  archiveEntry,
                  dateLabels,
                  consentNumber: previewConsentNumber,
                  isoTimestamp: consentAcceptedAt,
                });
                return (
                  <div
                    key={pageNumber}
                    ref={(el) => {
                      pageRefs.current[pageNumber] = el;
                    }}
                    className="space-y-1.5"
                  >
                    <PdfPageCanvas
                      pdfDoc={pdfDoc}
                      pageNumber={pageNumber}
                      zoom={zoom}
                      baseWidth={baseWidth}
                      watermarkLabel={formT.privacyWatermark}
                      overlays={pageOverlays}
                    />
                    <p className="text-center text-[11px] text-slate-600 font-medium">
                      {lang === 'en' ? `Page ${pageNumber} / ${numPages}` : `Trang ${pageNumber} / ${numPages}`}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="px-3.5 sm:px-6 py-2.5 sm:py-3.5 border-t border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 shrink-0">
          <span className="hidden sm:inline text-[11px] text-slate-600 text-left">
            {formT.privacyFooterHint}
          </span>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors shrink-0 cursor-pointer"
            >
              {lang === 'en' ? 'Close' : 'Đóng'}
            </button>
            {typeof onAgree === 'function' && (
              <button
                type="button"
                onClick={onAgree}
                className="flex-1 sm:flex-initial min-h-[44px] px-4 sm:px-5 py-2 rounded-lg bg-[#0F2144] text-white text-xs sm:text-sm font-semibold hover:bg-[#162A56] transition-colors cursor-pointer"
              >
                {formT.privacyModalAgreeBtn}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
