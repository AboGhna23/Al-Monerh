import React, { useCallback, useEffect, useRef, useState } from 'react';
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

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2.0;
const ZOOM_STEP = 0.25;

interface PdfImagePageProps {
  slug: string;
  title: string;
  pageNumber: number;
  displayWidth: number;
  pageWidth: number;
  pageHeight: number;
  registerPageNode: (pageNumber: number, node: HTMLDivElement | null) => void;
}

const PdfImagePage: React.FC<PdfImagePageProps> = ({
  slug,
  title,
  pageNumber,
  displayWidth,
  pageWidth,
  pageHeight,
  registerPageNode,
}) => {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [retryKey, setRetryKey] = useState(0);

  const imageUrl = `${import.meta.env.BASE_URL}pdf-pages/${slug}/page-${pageNumber}.webp`;
  const aspectRatio = `${pageWidth} / ${pageHeight}`;

  const handleRef = useCallback(
    (node: HTMLDivElement | null) => {
      registerPageNode(pageNumber, node);
    },
    [pageNumber, registerPageNode]
  );

  return (
    <div
      ref={handleRef}
      data-pdf-page={pageNumber}
      className="mx-auto flex flex-col items-center"
      style={{ width: `${displayWidth}px` }}
    >
      <div
        className="relative w-full rounded-sm shadow-sm border border-[#E5DEC9] dark:border-[#364659] bg-[#FBF9F4] dark:bg-[#283544] overflow-hidden"
        style={{ aspectRatio }}
      >
        {status !== 'error' && (
          <img
            key={`${imageUrl}-${retryKey}`}
            src={imageUrl}
            alt={`${title} — صفحة ${pageNumber}`}
            width={pageWidth}
            height={pageHeight}
            loading={pageNumber <= 2 ? 'eager' : 'lazy'}
            decoding="async"
            onLoad={() => setStatus('loaded')}
            onError={() => setStatus('error')}
            className={`block w-full h-full object-contain select-none transition-opacity duration-200 ${
              status === 'loaded' ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {status === 'loading' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#FBF9F4] dark:bg-[#283544] text-[#525B6B] dark:text-[#B4C0CE]">
            <Loader2 className="w-5 h-5 animate-spin text-[#1B4D3E] dark:text-[#D4B475]" />
            <span className="text-xs">جارٍ تحميل الصفحة {pageNumber}...</span>
          </div>
        )}

        {status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center bg-[#FBF9F4] dark:bg-[#283544] text-[#525B6B] dark:text-[#B4C0CE]">
            <AlertCircle className="w-6 h-6 text-[#8C6D46] dark:text-[#D4B475]" />
            <p className="text-xs sm:text-sm">تعذّر تحميل الصفحة {pageNumber}.</p>
            <button
              type="button"
              onClick={() => {
                setStatus('loading');
                setRetryKey((prev) => prev + 1);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[#1B4D3E] hover:bg-[#143B2F] dark:bg-[#D4B475] dark:hover:bg-[#C5A260] text-[#FBF9F4] dark:text-[#202B37] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة المحاولة</span>
            </button>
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
  const [scrollRoot, setScrollRoot] = useState<HTMLDivElement | null>(null);
  const [baseWidth, setBaseWidth] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);

  const pageNodesRef = useRef<Map<number, HTMLDivElement>>(new Map());
  const visibilityRatiosRef = useRef<Map<number, number>>(new Map());

  const registerPageNode = useCallback((pageNumber: number, node: HTMLDivElement | null) => {
    if (node) {
      pageNodesRef.current.set(pageNumber, node);
    } else {
      pageNodesRef.current.delete(pageNumber);
      visibilityRatiosRef.current.delete(pageNumber);
    }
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

  // إعادة ضبط حالة العرض عند تبديل الملف
  useEffect(() => {
    setZoom(1);
    setCurrentPage(1);
    visibilityRatiosRef.current.clear();
    if (scrollRoot) {
      scrollRoot.scrollTo({ top: 0, left: 0 });
    }
  }, [file.id, scrollRoot]);

  // قياس عرض حاوية التمرير لملاءمة عرض الشاشة (Fit to Width) على الجوال والحاسوب
  useEffect(() => {
    if (!scrollRoot) return;

    const updateWidth = () => {
      const horizontalPadding = window.innerWidth < 640 ? 24 : 48;
      const available = Math.max(240, scrollRoot.clientWidth - horizontalPadding);
      setBaseWidth(Math.min(available, 880));
    };

    updateWidth();

    const observer = new ResizeObserver(() => {
      updateWidth();
    });
    observer.observe(scrollRoot);

    return () => observer.disconnect();
  }, [scrollRoot]);

  // تحديث رقم الصفحة الحالية تلقائياً أثناء التمرير عبر IntersectionObserver
  useEffect(() => {
    if (!scrollRoot || baseWidth === 0) return;

    visibilityRatiosRef.current.clear();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const pageAttr = (entry.target as HTMLElement).dataset.pdfPage;
          const pageNum = Number(pageAttr);
          if (!Number.isNaN(pageNum)) {
            visibilityRatiosRef.current.set(
              pageNum,
              entry.isIntersecting ? entry.intersectionRatio : 0
            );
          }
        }

        let bestPage = 0;
        let bestRatio = 0;

        visibilityRatiosRef.current.forEach((ratio, pageNum) => {
          if (ratio > bestRatio || (ratio === bestRatio && ratio > 0 && pageNum < bestPage)) {
            bestRatio = ratio;
            bestPage = pageNum;
          }
        });

        if (bestPage > 0) {
          setCurrentPage(bestPage);
        }
      },
      {
        root: scrollRoot,
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
      }
    );

    pageNodesRef.current.forEach((node) => {
      observer.observe(node);
    });

    return () => observer.disconnect();
  }, [scrollRoot, file.id, file.pageCount, baseWidth]);

  // اختصارات لوحة المفاتيح + منع تمرير الخلفية أثناء فتح العارض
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
  const displayWidth = Math.max(160, Math.floor(baseWidth * zoom));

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

        {/* شريط أدوات التحكم: عداد الصفحات + التكبير والتصغير وضبط العرض */}
        <div className="px-3.5 sm:px-4 py-2 bg-[#F6F2E9] dark:bg-[#202B37] border-b border-[#E5DEC9] dark:border-[#364659] flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525B6B] dark:text-[#B4C0CE]">
            <span>
              صفحة{' '}
              <strong className="text-[#1B4D3E] dark:text-[#D4B475]">{currentPage}</strong> من{' '}
              <strong className="text-[#1F242D] dark:text-[#F2EFE9]">{file.pageCount}</strong>
            </span>
          </div>

          <div className="flex items-center gap-1" role="group" aria-label="التحكم في حجم العرض">
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoom <= MIN_ZOOM}
              aria-label="تصغير"
              title="تصغير (-)"
              className="inline-flex items-center justify-center w-8 h-7 rounded-md border border-[#E5DEC9] dark:border-[#364659] bg-[#FBF9F4] dark:bg-[#283544] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleResetZoom}
              disabled={zoom === 1}
              title="إعادة ضبط العرض لملاءمة الشاشة (0)"
              className="min-w-[3.25rem] h-7 px-2 rounded-md border border-[#E5DEC9] dark:border-[#364659] bg-[#FBF9F4] dark:bg-[#283544] text-xs font-semibold text-[#1B4D3E] dark:text-[#D4B475] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] disabled:opacity-80 disabled:cursor-default transition-colors"
            >
              {zoomPercent}%
            </button>

            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoom >= MAX_ZOOM}
              aria-label="تكبير"
              title="تكبير (+)"
              className="inline-flex items-center justify-center w-8 h-7 rounded-md border border-[#E5DEC9] dark:border-[#364659] bg-[#FBF9F4] dark:bg-[#283544] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleResetZoom}
              disabled={zoom === 1}
              aria-label="ضبط العرض"
              title="إعادة ضبط العرض لملاءمة الشاشة"
              className="inline-flex items-center justify-center gap-1 h-7 px-2 rounded-md border border-[#E5DEC9] dark:border-[#364659] bg-[#FBF9F4] dark:bg-[#283544] text-[11px] font-medium text-[#525B6B] dark:text-[#B4C0CE] hover:text-[#1B4D3E] dark:hover:text-[#D4B475] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden sm:inline">ضبط العرض</span>
            </button>
          </div>
        </div>

        {/* مساحة عرض صفحات الصور المتتالية مع دعم التمرير الأفقي عند التكبير */}
        <div
          ref={setScrollRoot}
          className="flex-1 min-h-0 overflow-auto bg-[#EFE9DC] dark:bg-[#202B37] p-3 sm:p-6"
        >
          {baseWidth === 0 ? (
            <div className="h-full min-h-[240px] flex flex-col items-center justify-center gap-2.5 text-[#525B6B] dark:text-[#B4C0CE]">
              <Loader2 className="w-7 h-7 animate-spin text-[#1B4D3E] dark:text-[#D4B475]" />
              <span className="text-xs sm:text-sm">جارٍ تجهيز صفحات الملف...</span>
            </div>
          ) : (
            <div className="min-w-full w-max space-y-4 pb-2">
              {Array.from({ length: file.pageCount }, (_, idx) => {
                const pageNumber = idx + 1;
                return (
                  <PdfImagePage
                    key={`${file.id}-page-${pageNumber}`}
                    slug={file.slug}
                    title={file.title}
                    pageNumber={pageNumber}
                    displayWidth={displayWidth}
                    pageWidth={file.pageWidth}
                    pageHeight={file.pageHeight}
                    registerPageNode={registerPageNode}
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
