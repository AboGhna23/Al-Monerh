import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist/types/src/display/api';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  AlertCircle,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { PdfResource } from '../data/munirahData';

// ضبط مسار Worker الخاص بـ PDF.js محلياً عبر Vite بدون أي اعتماد على CDN خارجي
pdfjsLib.GlobalWorkerOptions.workerSrc =
  typeof window !== 'undefined'
    ? new URL(workerUrl, window.location.href).toString()
    : workerUrl;

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.25;
// سقف آمن لعدد بكسلات اللوحة لضمان عدم تجاوز ذاكرة متصفحات الجوال (خصوصاً Safari على iOS)
const MAX_CANVAS_PIXELS = 8_000_000;

interface PageSize {
  width: number;
  height: number;
}

interface PdfCanvasPageProps {
  pdfDoc: PDFDocumentProxy;
  pageNumber: number;
  baseWidth: number;
  zoom: number;
  fallbackSize: PageSize;
  scrollRoot: HTMLDivElement | null;
}

const PdfCanvasPage: React.FC<PdfCanvasPageProps> = ({
  pdfDoc,
  pageNumber,
  baseWidth,
  zoom,
  fallbackSize,
  scrollRoot,
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pageSize, setPageSize] = useState<PageSize>(fallbackSize);
  const [isNearViewport, setIsNearViewport] = useState(pageNumber <= 2);
  const [isRendered, setIsRendered] = useState(false);

  // مراقبة قرب الصفحة من منطقة العرض للتوليد الكسول (Lazy Rendering) وإخلاء الصفحات البعيدة جداً
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || !scrollRoot) return;

    const renderObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsNearViewport(true);
          }
        }
      },
      {
        root: scrollRoot,
        rootMargin: '700px 0px',
      }
    );

    const unloadObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            setIsNearViewport(false);
          }
        }
      },
      {
        root: scrollRoot,
        rootMargin: '1800px 0px',
      }
    );

    renderObserver.observe(el);
    unloadObserver.observe(el);

    return () => {
      renderObserver.disconnect();
      unloadObserver.disconnect();
    };
  }, [scrollRoot]);

  // حساب العرض والارتفاع الظاهرين بدقة (Fit to Width × Zoom)
  const fitScale = baseWidth / pageSize.width;
  const displayScale = Math.max(0.1, fitScale * zoom);
  const cssWidth = Math.max(120, Math.floor(pageSize.width * displayScale));
  const cssHeight = Math.max(120, Math.floor(pageSize.height * displayScale));

  // رسم الصفحة على عنصر Canvas عند اقترابها من نطاق الرؤية أو تغير التكبير/عرض الشاشة
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!isNearViewport) {
      // تفريغ ذاكرة اللوحة للصفحات البعيدة جداً مع الحفاظ التام على أبعاد الحاوية دون اهتزاز التمرير
      if (canvas.width !== 0 || canvas.height !== 0) {
        canvas.width = 0;
        canvas.height = 0;
        setIsRendered(false);
      }
      return;
    }

    let cancelled = false;
    let renderTask: RenderTask | null = null;

    const renderPage = async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;

        const naturalViewport = page.getViewport({ scale: 1 });
        setPageSize((prev) =>
          Math.abs(naturalViewport.width - prev.width) > 0.5 ||
          Math.abs(naturalViewport.height - prev.height) > 0.5
            ? { width: naturalViewport.width, height: naturalViewport.height }
            : prev
        );

        const effectiveFitScale = baseWidth / naturalViewport.width;
        const effectiveDisplayScale = Math.max(0.1, effectiveFitScale * zoom);
        const viewport = page.getViewport({ scale: effectiveDisplayScale });

        // دعم شاشات الدقة العالية (Device Pixel Ratio) لوضوح التشكيل والحروف العربية
        const rawDpr = Math.min(window.devicePixelRatio || 1, 2.5);
        const rawPixels = viewport.width * rawDpr * viewport.height * rawDpr;
        const dpr =
          rawPixels > MAX_CANVAS_PIXELS
            ? Math.max(1, Math.sqrt(MAX_CANVAS_PIXELS / (viewport.width * viewport.height)))
            : rawDpr;

        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        renderTask = page.render({
          canvas,
          viewport,
          transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
        });

        await renderTask.promise;
        if (!cancelled) {
          setIsRendered(true);
        }
      } catch (err) {
        if (
          cancelled ||
          (err instanceof Error && err.name === 'RenderingCancelledException')
        ) {
          return;
        }
      }
    };

    void renderPage();

    return () => {
      cancelled = true;
      if (renderTask) {
        try {
          renderTask.cancel();
        } catch {
          // تجاهل أخطاء الإلغاء إن كانت المهمة قد انتهت بالفعل
        }
      }
    };
  }, [pdfDoc, pageNumber, baseWidth, zoom, isNearViewport]);

  return (
    <div
      ref={wrapperRef}
      data-pdf-page={pageNumber}
      className="mx-auto flex flex-col items-center"
      style={{ width: `${cssWidth}px` }}
    >
      <div
        className="relative rounded-sm shadow-sm border border-[#E5DEC9] dark:border-[#364659] bg-[#FBF9F4] overflow-hidden"
        style={{ width: `${cssWidth}px`, height: `${cssHeight}px` }}
      >
        <canvas ref={canvasRef} className="block" />

        {!isRendered && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#FBF9F4] dark:bg-[#283544] text-[#525B6B] dark:text-[#B4C0CE]">
            <Loader2 className="w-5 h-5 animate-spin text-[#1B4D3E] dark:text-[#D4B475]" />
            <span className="text-xs">جارٍ تجهيز الصفحة {pageNumber}...</span>
          </div>
        )}
      </div>

      <span className="mt-1.5 text-[11px] text-[#525B6B] dark:text-[#B4C0CE] select-none">
        صفحة {pageNumber}
      </span>
    </div>
  );
};

interface PdfViewerModalProps {
  file: PdfResource;
  pdfUrl: string;
  onClose: () => void;
}

export const PdfViewerModal: React.FC<PdfViewerModalProps> = ({
  file,
  pdfUrl,
  onClose,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [scrollRoot, setScrollRoot] = useState<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [fallbackSize, setFallbackSize] = useState<PageSize>({ width: 595, height: 842 });

  const [zoom, setZoom] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [loadPercent, setLoadPercent] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const setScrollContainerNode = useCallback((node: HTMLDivElement | null) => {
    scrollContainerRef.current = node;
    setScrollRoot(node);
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((prev) => Math.max(MIN_ZOOM, Number((prev - ZOOM_STEP).toFixed(2))));
  }, []);

  const handleZoomIn = useCallback(() => {
    setZoom((prev) => Math.min(MAX_ZOOM, Number((prev + ZOOM_STEP).toFixed(2))));
  }, []);

  const handleResetZoom = useCallback(() => {
    setZoom(1);
  }, []);

  // قياس عرض حاوية العرض تلقائياً لملاءمة الشاشة (Fit to Width) على الجوال والحاسوب
  useEffect(() => {
    if (!scrollRoot) return;

    const updateWidth = () => {
      const horizontalPadding = window.innerWidth < 640 ? 24 : 48;
      const available = Math.max(240, scrollRoot.clientWidth - horizontalPadding);
      // حد أقصى مريح للقراءة على الشاشات العريضة مع ملء العرض كاملاً على الجوال
      setContainerWidth(Math.min(available, 880));
    };

    updateWidth();

    const observer = new ResizeObserver(() => {
      updateWidth();
    });
    observer.observe(scrollRoot);

    return () => observer.disconnect();
  }, [scrollRoot]);

  // تحميل مستند PDF عبر pdfjs-dist وتحديد أبعاد الصفحة الأولى
  useEffect(() => {
    let cancelled = false;

    setIsLoading(true);
    setLoadPercent(null);
    setErrorMessage(null);
    setPdfDoc(null);
    setNumPages(0);
    setCurrentPage(1);
    setZoom(1);

    const loadingTask = pdfjsLib.getDocument({
      url: pdfUrl,
      verbosity: 0,
    });

    loadingTask.onProgress = ({ loaded, total }: { loaded: number; total: number }) => {
      if (!cancelled && total > 0) {
        setLoadPercent(Math.min(100, Math.round((loaded / total) * 100)));
      }
    };

    const loadDocument = async () => {
      try {
        const doc = await loadingTask.promise;
        if (cancelled) return;

        const firstPage = await doc.getPage(1);
        if (cancelled) return;

        const vp = firstPage.getViewport({ scale: 1 });
        setFallbackSize({ width: vp.width, height: vp.height });
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setCurrentPage(1);
        setIsLoading(false);
      } catch {
        if (!cancelled) {
          setErrorMessage('تعذّر تحميل ملف PDF داخل العارض. يمكنك إعادة المحاولة أو فتحه في تبويب جديد.');
          setIsLoading(false);
        }
      }
    };

    void loadDocument();

    return () => {
      cancelled = true;
      void loadingTask.destroy().catch(() => {});
    };
  }, [pdfUrl, retryToken]);

  // تتبع رقم الصفحة الحالية أثناء التمرير
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || numPages === 0) return;

    let rafId = 0;

    const updateCurrentPage = () => {
      const pageNodes = container.querySelectorAll<HTMLElement>('[data-pdf-page]');
      if (pageNodes.length === 0) return;

      const containerRect = container.getBoundingClientRect();
      const anchorY = containerRect.top + containerRect.height * 0.35;

      let closestPage = 1;
      let minDistance = Number.POSITIVE_INFINITY;

      pageNodes.forEach((node) => {
        const rect = node.getBoundingClientRect();
        const pageCenter = rect.top + rect.height / 2;
        const distance = Math.abs(pageCenter - anchorY);
        if (distance < minDistance) {
          minDistance = distance;
          const num = Number(node.dataset.pdfPage);
          if (!Number.isNaN(num)) {
            closestPage = num;
          }
        }
      });

      setCurrentPage(closestPage);
    };

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateCurrentPage();
      });
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [numPages]);

  // اختصارات لوحة المفاتيح + منع تمرير الخلفية
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === '+' || e.key === '=') {
        handleZoomIn();
      } else if (e.key === '-') {
        handleZoomOut();
      } else if (e.key === '0') {
        handleResetZoom();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, handleZoomIn, handleZoomOut, handleResetZoom]);

  const zoomPercent = Math.round(zoom * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#202B37]/75 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-viewer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl h-[92vh] sm:h-[90vh] rounded-lg bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* الصف العلوي: عنوان الملف + فتح في تبويب جديد + تنزيل + إغلاق */}
        <div className="px-3.5 sm:px-4 py-2.5 bg-[#EFE9DC]/80 dark:bg-[#2F3E4F]/90 border-b border-[#E5DEC9] dark:border-[#364659] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <FileText className="w-4 h-4 text-[#1B4D3E] dark:text-[#D4B475] shrink-0" />
            <h4
              id="pdf-viewer-title"
              className="text-xs sm:text-sm font-bold text-[#1B4D3E] dark:text-[#F2EFE9] truncate"
            >
              {file.title}
            </h4>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="فتح في تبويب جديد"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border border-[#E5DEC9] dark:border-[#364659] bg-[#FBF9F4] dark:bg-[#202B37] text-[#1B4D3E] dark:text-[#D4B475] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] transition-colors"
              title="فتح في تبويب جديد"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">فتح في تبويب جديد</span>
            </a>

            <a
              href={pdfUrl}
              download={file.fileName}
              aria-label="تنزيل الملف"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border border-[#E5DEC9] dark:border-[#364659] bg-[#FBF9F4] dark:bg-[#202B37] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] transition-colors"
              title="تنزيل الملف"
            >
              <Download className="w-3.5 h-3.5 text-[#8C6D46] dark:text-[#D4B475]" />
              <span className="hidden sm:inline">تنزيل</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md border border-[#E5DEC9] dark:border-[#364659] bg-[#FBF9F4] dark:bg-[#202B37] text-[#525B6B] dark:text-[#B4C0CE] hover:text-[#1F242D] dark:hover:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] transition-colors"
              aria-label="إغلاق العارض"
              title="إغلاق"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* شريط أدوات التحكم: مؤشر الصفحات + التكبير والتصغير وإعادة الضبط */}
        <div className="px-3.5 sm:px-4 py-2 bg-[#F6F2E9] dark:bg-[#202B37] border-b border-[#E5DEC9] dark:border-[#364659] flex flex-wrap items-center justify-between gap-2">
          {/* مؤشر عدد الصفحات */}
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525B6B] dark:text-[#B4C0CE]">
            {numPages > 0 ? (
              <span>
                صفحة{' '}
                <strong className="text-[#1B4D3E] dark:text-[#D4B475]">{currentPage}</strong> من{' '}
                <strong className="text-[#1F242D] dark:text-[#F2EFE9]">{numPages}</strong>
              </span>
            ) : (
              <span>{file.pagesLabel}</span>
            )}
          </div>

          {/* أزرار التكبير والتصغير وإعادة ضبط العرض */}
          <div className="flex items-center gap-1" role="group" aria-label="التحكم في حجم العرض">
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={isLoading || zoom <= MIN_ZOOM}
              aria-label="تصغير"
              title="تصغير (-)"
              className="inline-flex items-center justify-center w-8 h-7 rounded-md border border-[#E5DEC9] dark:border-[#364659] bg-[#FBF9F4] dark:bg-[#283544] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleResetZoom}
              disabled={isLoading || zoom === 1}
              title="إعادة ضبط العرض لملاءمة الشاشة (0)"
              className="min-w-[3.25rem] h-7 px-2 rounded-md border border-[#E5DEC9] dark:border-[#364659] bg-[#FBF9F4] dark:bg-[#283544] text-xs font-semibold text-[#1B4D3E] dark:text-[#D4B475] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] disabled:opacity-80 disabled:cursor-default transition-colors"
            >
              {zoomPercent}%
            </button>

            <button
              type="button"
              onClick={handleZoomIn}
              disabled={isLoading || zoom >= MAX_ZOOM}
              aria-label="تكبير"
              title="تكبير (+)"
              className="inline-flex items-center justify-center w-8 h-7 rounded-md border border-[#E5DEC9] dark:border-[#364659] bg-[#FBF9F4] dark:bg-[#283544] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleResetZoom}
              disabled={isLoading || zoom === 1}
              aria-label="إعادة ضبط العرض"
              title="ملاءمة عرض الشاشة"
              className="inline-flex items-center justify-center gap-1 h-7 px-2 rounded-md border border-[#E5DEC9] dark:border-[#364659] bg-[#FBF9F4] dark:bg-[#283544] text-[11px] font-medium text-[#525B6B] dark:text-[#B4C0CE] hover:text-[#1B4D3E] dark:hover:text-[#D4B475] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden sm:inline">ضبط العرض</span>
            </button>
          </div>
        </div>

        {/* مساحة عرض صفحات الـ PDF القابلة للتمرير */}
        <div
          ref={setScrollContainerNode}
          className="flex-1 min-h-0 overflow-auto bg-[#EFE9DC] dark:bg-[#202B37] p-3 sm:p-6"
        >
          {isLoading && (
            <div className="h-full min-h-[260px] flex flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="w-8 h-8 animate-spin text-[#1B4D3E] dark:text-[#D4B475]" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#1B4D3E] dark:text-[#F2EFE9]">
                  جارٍ تحميل صفحات الملف...
                </p>
                {loadPercent !== null && (
                  <p className="text-xs text-[#525B6B] dark:text-[#B4C0CE]">{loadPercent}%</p>
                )}
              </div>
            </div>
          )}

          {!isLoading && errorMessage && (
            <div className="h-full min-h-[260px] flex items-center justify-center p-4">
              <div className="max-w-md w-full rounded-lg bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] p-5 text-center space-y-4">
                <AlertCircle className="w-8 h-8 mx-auto text-[#8C6D46] dark:text-[#D4B475]" />
                <p className="text-sm text-[#1F242D] dark:text-[#F2EFE9] leading-relaxed">
                  {errorMessage}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRetryToken((prev) => prev + 1)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium bg-[#1B4D3E] hover:bg-[#143B2F] dark:bg-[#D4B475] dark:hover:bg-[#C5A260] text-[#FBF9F4] dark:text-[#202B37] transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>إعادة المحاولة</span>
                  </button>
                  <a
                    href={pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium border border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9] dark:bg-[#202B37] text-[#1F242D] dark:text-[#F2EFE9]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>فتح في تبويب جديد</span>
                  </a>
                </div>
              </div>
            </div>
          )}

          {!isLoading && !errorMessage && pdfDoc && containerWidth > 0 && (
            <div className="min-w-full w-max space-y-4 pb-2">
              {Array.from({ length: numPages }, (_, index) => {
                const pageNum = index + 1;
                return (
                  <PdfCanvasPage
                    key={`${pdfUrl}-${pageNum}`}
                    pdfDoc={pdfDoc}
                    pageNumber={pageNum}
                    baseWidth={containerWidth}
                    zoom={zoom}
                    fallbackSize={fallbackSize}
                    scrollRoot={scrollRoot}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
