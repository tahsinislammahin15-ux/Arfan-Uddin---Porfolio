import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export interface LightboxImage {
  src: string;
  alt?: string;
  caption?: string;
}

interface ImageLightboxProps {
  isOpen: boolean;
  images: LightboxImage[];
  currentIndex: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
}

export function ImageLightbox({
  isOpen,
  images,
  currentIndex,
  onClose,
  onIndexChange,
}: ImageLightboxProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const lastActiveElementRef = useRef<HTMLElement | null>(null);

  const hasMultiple = images.length > 1;
  const currentImage = images[currentIndex];

  const handlePrev = () => {
    if (!hasMultiple) return;
    const prevIndex = (currentIndex - 1 + images.length) % images.length;
    onIndexChange(prevIndex);
  };

  const handleNext = () => {
    if (!hasMultiple) return;
    const nextIndex = (currentIndex + 1) % images.length;
    onIndexChange(nextIndex);
  };

  useEffect(() => {
    if (!isOpen) return;

    // Store element that had focus before lightbox was opened
    lastActiveElementRef.current = document.activeElement as HTMLElement | null;

    // Save previous overflow style and lock body scroll
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus close button on open
    const timer = setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 40);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        lastActiveElementRef.current?.focus();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNext();
      } else if (event.key === 'Tab' && lightboxRef.current) {
        const focusableButtons = lightboxRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [tabindex="0"]'
        );
        if (focusableButtons.length === 0) return;

        const firstButton = focusableButtons[0];
        const lastButton = focusableButtons[focusableButtons.length - 1];

        if (event.shiftKey) {
          if (document.activeElement === firstButton) {
            event.preventDefault();
            lastButton.focus();
          }
        } else {
          if (document.activeElement === lastButton) {
            event.preventDefault();
            firstButton.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      lastActiveElementRef.current?.focus();
    };
  }, [isOpen, currentIndex, images.length, onClose]);

  if (!isOpen || !currentImage) return null;

  return (
    <div
      ref={lightboxRef}
      role="dialog"
      aria-modal="true"
      aria-label="Image preview lightbox"
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/90 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      {/* Top action bar: Counter & Close button */}
      <div
        className="absolute top-4 right-4 left-4 z-20 flex items-center justify-between text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rounded-md border border-navy-800 bg-navy-900/80 px-3 py-1.5 text-xs font-semibold tabular-nums text-slate-300 backdrop-blur-sm">
          {hasMultiple ? `${currentIndex + 1} / ${images.length}` : 'Image 1 of 1'}
        </div>

        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close image lightbox"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-navy-800 bg-navy-900/80 text-slate-300 transition-colors hover:border-gold-500 hover:text-white"
        >
          <X className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>

      {/* Navigation Arrows */}
      {hasMultiple ? (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            aria-label="Previous image"
            className="absolute left-4 z-20 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-navy-800 bg-navy-900/80 text-white shadow-lg backdrop-blur-sm transition-colors hover:border-gold-500 hover:text-gold-500"
          >
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            aria-label="Next image"
            className="absolute right-4 z-20 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-navy-800 bg-navy-900/80 text-white shadow-lg backdrop-blur-sm transition-colors hover:border-gold-500 hover:text-gold-500"
          >
            <ChevronRight className="h-6 w-6" aria-hidden="true" />
          </button>
        </>
      ) : null}

      {/* Main image container */}
      <div
        className="relative flex max-h-[85vh] max-w-5xl flex-col items-center justify-center overflow-hidden rounded-xl border border-gold-500/30 bg-navy-900 p-2 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={currentImage.src}
          alt={currentImage.alt || 'Project screenshot'}
          className="max-h-[75vh] w-auto max-w-full rounded-lg object-contain"
        />

        {currentImage.caption || currentImage.alt ? (
          <p className="mt-2 text-center text-xs text-slate-300 sm:text-sm">
            {currentImage.caption || currentImage.alt}
          </p>
        ) : null}
      </div>
    </div>
  );
}
