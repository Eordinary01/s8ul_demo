import { lazy, Suspense, useRef, useState } from 'react';
import { asset } from '../data/s8ulData';
import { usePrefersReducedMotion, useScrollProgress } from '../hooks/useScrollProgress';

const Jersey3DCanvas = lazy(() =>
  import('./Jersey3DCanvas').then((m) => ({ default: m.Jersey3DCanvas })),
);

const SIZE_SPECS = [
  { size: 'XS', chestIn: '36–38', lengthIn: '26.5', chestCm: '91–97', lengthCm: '67' },
  { size: 'S', chestIn: '38–40', lengthIn: '27.5', chestCm: '97–102', lengthCm: '70' },
  { size: 'M', chestIn: '40–42', lengthIn: '28.5', chestCm: '102–107', lengthCm: '72' },
  { size: 'L', chestIn: '42–44', lengthIn: '29.5', chestCm: '107–112', lengthCm: '75' },
  { size: 'XL', chestIn: '44–46', lengthIn: '30.5', chestCm: '112–117', lengthCm: '77' },
  { size: 'XXL', chestIn: '46–48', lengthIn: '31.5', chestCm: '117–122', lengthCm: '80' },
] as const;

interface JerseyStudioSectionProps {
  onAddToCart: (size: string) => void;
}

export function JerseyStudioSection({ onAddToCart }: JerseyStudioSectionProps) {
  const runwayRef = useRef<HTMLElement>(null);
  const progress = useScrollProgress(runwayRef, 'pinned');
  const reducedMotion = usePrefersReducedMotion();

  const [side, setSide] = useState<'Front' | 'Back'>('Front');
  const [snapNonce, setSnapNonce] = useState(0);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [zoomed, setZoomed] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [unit, setUnit] = useState<'IN' | 'CM'>('IN');
  const [selectedSize, setSelectedSize] = useState<string>('L');

  const hudVisible = reducedMotion || progress >= 0.12;

  const snapToSide = (target: 'Front' | 'Back') => {
    setAutoOrbit(false);
    setSide(target);
    setSnapNonce((n) => n + 1);
  };

  return (
    <section
      id="featured"
      ref={runwayRef}
      className="relative scroll-mt-16 bg-[#0B0D12] text-[#F4F1E8] lg:min-h-[260vh]"
      aria-label="Full-screen 3D Jersey Studio"
    >
      {/* Sticky Full-View 3D Viewport pinned cleanly below 64px header */}
      <div className="relative flex min-h-[calc(100vh-4rem)] flex-col justify-between overflow-hidden lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)]">
        {/* Background Atmospheric Cobalt & Gold Studio Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(30,115,216,0.28) 0%, rgba(15,91,181,0.12) 38%, rgba(11,13,18,0.98) 74%)',
          }}
        />

        {/* Subtle Isometric Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(110,180,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(110,180,255,0.12) 1px, transparent 1px)',
            backgroundSize: '72px 72px',
          }}
        />

        {/* Top Minimal HUD Bar */}
        <div
          className={`relative z-20 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 pt-4 transition-all duration-500 lg:px-10 ${
            hudVisible ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-[#1E73D8] px-3.5 py-1 text-[11px] font-semibold tracking-[0.16em] text-white shadow-[0_0_20px_rgba(30,115,216,0.45)]">
              3D STUDIO MODE
            </span>
            <span className="hidden text-xs font-medium tracking-[0.1em] text-slate-300 sm:inline">
              iQOO SOUL 2026 JERSEY · ₹ [TBC]
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1 rounded-full border border-white/10 bg-[#111622]/80 p-1 backdrop-blur-md">
              {(['Front', 'Back'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => snapToSide(s)}
                  aria-pressed={side === s && !autoOrbit}
                  className={`min-h-9 rounded-full px-3.5 text-xs font-semibold uppercase tracking-wider transition ${
                    side === s && !autoOrbit
                      ? 'bg-[#1E73D8] text-white shadow-sm'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {s}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setAutoOrbit((v) => !v)}
                aria-pressed={autoOrbit}
                className={`min-h-9 rounded-full px-3.5 text-xs font-semibold uppercase tracking-wider transition ${
                  autoOrbit
                    ? 'bg-[#E5B842] text-[#0B0D12]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {autoOrbit ? 'Stop Orbit' : '360° Orbit'}
              </button>
            </div>

            <button
              type="button"
              aria-pressed={zoomed}
              aria-label={zoomed ? 'Zoom out 3D jersey' : 'Zoom in 3D jersey'}
              onClick={() => setZoomed((v) => !v)}
              className={`min-h-11 rounded-full border px-3.5 text-xs font-semibold tracking-wider backdrop-blur-md transition ${
                zoomed
                  ? 'border-[#1E73D8] bg-[#1E73D8] text-white'
                  : 'border-white/15 bg-[#111622]/80 text-[#F4F1E8] hover:border-[#1E73D8]'
              }`}
            >
              {zoomed ? 'Zoom −' : 'Zoom +'}
            </button>

            <button
              type="button"
              aria-expanded={guideOpen}
              onClick={() => setGuideOpen((v) => !v)}
              className={`min-h-11 rounded-full border px-4 text-xs font-semibold uppercase tracking-wider backdrop-blur-md transition ${
                guideOpen
                  ? 'border-[#1E73D8] bg-[#1E73D8] text-white'
                  : 'border-white/15 bg-[#111622]/80 text-[#F4F1E8] hover:border-[#1E73D8]'
              }`}
            >
              Size Guide
            </button>
          </div>
        </div>

        {/* Center 3D Canvas (flex-1 with dedicated mobile height so controls never overlap) */}
        <div className="relative z-10 min-h-[380px] flex-1 lg:absolute lg:inset-0">
          <Suspense
            fallback={
              <div className="flex h-full min-h-[380px] items-center justify-center">
                <img
                  src={asset('S8UL_JERSEY_FRONT_1.webp')}
                  alt="iQOO SouL 2026 Jersey"
                  className="h-72 object-contain opacity-80"
                />
              </div>
            }
          >
            <Jersey3DCanvas
              popProgress={progress}
              side={side}
              snapNonce={snapNonce}
              autoOrbit={autoOrbit}
              zoomed={zoomed}
              reducedMotion={reducedMotion}
              onUserInteract={() => setAutoOrbit(false)}
            />
          </Suspense>
        </div>

        {/* Clean Modern Floating Size Guide Card (Bottom-sheet friendly on mobile, right-aligned on desktop) */}
        <div
          inert={!guideOpen}
          className={`pointer-events-none relative z-30 mx-auto flex w-full max-w-[1440px] items-end justify-center px-5 pb-3 lg:flex-1 lg:items-center lg:justify-end lg:px-10 lg:pb-0 ${
            guideOpen ? 'opacity-100' : 'hidden lg:flex lg:opacity-0'
          } transition-opacity duration-300`}
        >
          <div
            className={`pointer-events-auto w-full max-w-sm rounded-2xl border border-white/12 bg-[#0F1420]/90 p-5 shadow-2xl backdrop-blur-xl transition-transform duration-300 ${
              guideOpen ? 'translate-y-0 lg:translate-x-0' : 'translate-y-4 lg:translate-x-6'
            }`}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] text-[#6EB4FF]">
                  2026 MATCHDAY FIT
                </p>
                <h3 className="font-display text-xl text-[#F4F1E8]">Size Guide</h3>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex rounded-full border border-white/15 bg-white/5 p-0.5 text-[10px] font-semibold">
                  {(['IN', 'CM'] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setUnit(u)}
                      className={`rounded-full px-2.5 py-1 transition ${
                        unit === u ? 'bg-[#1E73D8] text-white' : 'text-slate-300'
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  aria-label="Close size guide"
                  onClick={() => setGuideOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-xs text-slate-300 hover:border-white/40 hover:text-white"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="mt-3 overflow-hidden rounded-xl border border-white/10">
              <div className="grid grid-cols-3 bg-white/[0.04] px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <span>Size</span>
                <span>Chest ({unit})</span>
                <span className="text-right">Length ({unit})</span>
              </div>
              <div className="divide-y divide-white/10 text-xs">
                {SIZE_SPECS.map((row) => (
                  <div
                    key={row.size}
                    className="grid grid-cols-3 items-center px-3 py-2 font-mono text-slate-200"
                  >
                    <span className="font-sans font-semibold text-white">{row.size}</span>
                    <span>{unit === 'IN' ? `${row.chestIn}"` : row.chestCm}</span>
                    <span className="text-right text-[#6EB4FF]">
                      {unit === 'IN' ? `${row.lengthIn}"` : row.lengthCm}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-3 text-[11px] leading-4 text-slate-400">
              Athletic slim-regular cut. Size up one if you prefer a relaxed streetwear drape.
            </p>
          </div>
        </div>

        {/* Bottom Quick-Add Bar & Product Context */}
        <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 pb-4 lg:px-10">
          <div className="hidden items-center gap-2.5 text-[11px] font-medium tracking-[0.12em] text-slate-300 md:flex">
            <span className="font-semibold text-white">iQOO SouL 2026 Jersey</span>
            <span className="text-slate-500">·</span>
            <span className="font-mono text-[#E5B842]">₹ [TBC]</span>
          </div>

          {/* Sleek Floating Quick-Add Pill */}
          <div className="mx-auto flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/12 bg-[#111622]/85 p-1.5 backdrop-blur-xl md:mx-0">
            <div className="flex items-center gap-1 px-1">
              {SIZE_SPECS.map((s) => (
                <button
                  key={s.size}
                  type="button"
                  aria-pressed={selectedSize === s.size}
                  onClick={() => setSelectedSize(s.size)}
                  className={`h-8 min-w-8 rounded-full px-2.5 text-[11px] font-semibold transition ${
                    selectedSize === s.size
                      ? 'bg-white text-[#0B0D12]'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {s.size}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onAddToCart(selectedSize)}
              className="h-9 rounded-full bg-[#1E73D8] px-5 text-xs font-semibold uppercase tracking-wider text-white shadow-[0_0_18px_rgba(30,115,216,0.4)] transition hover:bg-[#2a83ec]"
            >
              Add {selectedSize} to Bag
            </button>
          </div>

          <span className="hidden font-mono text-[11px] text-[#6EB4FF] tabular-nums md:inline">
            {Math.round(progress * 100)}%
          </span>
        </div>
      </div>
    </section>
  );
}
