import { MoveHorizontal } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';

interface BeforeAfterSliderProps {
  beforeUrl: string;
  afterUrl: string;
  title: string;
  beforeLabel?: string;
  afterLabel?: string;
}

export function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  title,
  beforeLabel = 'Trước khi bọc lại',
  afterLabel = 'Sau khi phục hồi tại xưởng',
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState<number>(52);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<boolean>(false);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(96, Math.max(4, Math.round(pct))));
  }, []);

  return (
    <div
      ref={containerRef}
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        updateFromClientX(e.clientX);
      }}
      onPointerUp={() => {
        draggingRef.current = false;
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
      }}
      className="relative aspect-[16/10] w-full select-none overflow-hidden rounded-2xl bg-atelier-surface shadow-atelier stitched-border cursor-ew-resize touch-none"
    >
      {/* Full-width AFTER image base */}
      <img
        src={afterUrl}
        alt={`${title} — ${afterLabel}`}
        className="h-full w-full object-cover"
        draggable={false}
      />

      {/* Clipped BEFORE image overlay */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeUrl}
          alt={`${title} — ${beforeLabel}`}
          className="h-full w-full object-cover"
          draggable={false}
        />
      </div>

      {/* Corner Craftsmanship Captions */}
      <span className="pointer-events-none absolute left-2.5 top-2.5 sm:left-3.5 sm:top-3.5 rounded-lg bg-atelier-bg/90 px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-xs font-semibold text-atelier-ivory backdrop-blur-sm border border-atelier-brass/35 shadow">
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute right-2.5 top-2.5 sm:right-3.5 sm:top-3.5 rounded-lg bg-atelier-brass px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-xs font-bold text-atelier-bg shadow">
        {afterLabel}
      </span>

      {/* Interactive Accessible Divider & Brass Handle */}
      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-atelier-brass shadow-[0_0_16px_rgba(200,164,107,0.8)]"
        style={{ left: `${position}%` }}
      >
        <button
          type="button"
          role="slider"
          aria-label={`Kéo so sánh trước và sau phục hồi cho ${title}`}
          aria-valuemin={4}
          aria-valuemax={96}
          aria-valuenow={position}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              setPosition((p) => Math.max(4, p - 5));
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              setPosition((p) => Math.min(96, p + 5));
            } else if (e.key === 'Home') {
              e.preventDefault();
              setPosition(10);
            } else if (e.key === 'End') {
              e.preventDefault();
              setPosition(90);
            }
          }}
          className="pointer-events-auto absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-atelier-bg bg-atelier-brass text-atelier-bg shadow-lg"
        >
          <MoveHorizontal className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
