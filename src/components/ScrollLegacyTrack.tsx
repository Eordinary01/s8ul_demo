import { useEffect, useRef, useState } from 'react';
import { asset, LEGACY_LEVELS } from '../data/s8ulData';
import { usePrefersReducedMotion, useScrollProgress } from '../hooks/useScrollProgress';

export function ScrollLegacyTrack() {
  const containerRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const [manualIndex, setManualIndex] = useState<number | null>(null);
  const progress = useScrollProgress(containerRef, 'pinned');
  const reduced = usePrefersReducedMotion();

  const maxIdx = LEGACY_LEVELS.length - 1;
  const scrollFloatIdx = progress * maxIdx;
  const floatIdx = manualIndex !== null ? manualIndex : scrollFloatIdx;
  const activeIndex = Math.min(maxIdx, Math.round(floatIdx));

  // Clear manual override when user scrolls
  useEffect(() => {
    setManualIndex(null);
  }, [progress]);

  function selectLevel(idx: number) {
    const el = containerRef.current;
    if (el && window.innerWidth >= 1024) {
      const rect = el.getBoundingClientRect();
      const top = window.scrollY + rect.top - 64;
      const scrollable = Math.max(rect.height - (window.innerHeight - 64), 1);
      window.scrollTo({
        top: top + (idx / maxIdx) * scrollable,
        behavior: reduced ? 'auto' : 'smooth',
      });
    } else {
      setManualIndex(idx);
    }
  }

  // Keep active level video playing, pause off-stage ones for smooth performance
  useEffect(() => {
    videoRefs.current.forEach((v, idx) => {
      if (!v) return;
      if (idx === activeIndex) {
        if (v.paused) void v.play().catch(() => {});
      } else if (!v.paused) {
        v.pause();
      }
    });
  }, [activeIndex]);

  return (
    <section
      id="legacy"
      ref={containerRef}
      className="relative scroll-mt-16 bg-[#0E131D] text-[#F4F1E8] lg:min-h-[260vh]"
      aria-label="S8UL legacy across competitive levels"
    >
      <div className="mx-auto max-w-[1440px] px-5 py-6 lg:sticky lg:top-16 lg:flex lg:h-[calc(100vh-4rem)] lg:flex-col lg:justify-center lg:px-10 lg:py-4">
        <div className="grid gap-8 lg:grid-cols-[0.98fr_1.02fr] lg:items-center">
          {/* Left: Heading + 3D Stacked Video Deck */}
          <div className="space-y-4">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#1E73D8]/40 bg-[#1E73D8]/15 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#6EB4FF]">
                <span className="h-2 w-2 rounded-full bg-[#E5B842]" />
                DELIVERING AT EVERY LEVEL
              </div>

              <h2 className="font-display text-4xl text-[#F4F1E8] md:text-5xl">
                A legacy. <span className="text-[#1E73D8]">Still ascending.</span>
              </h2>
            </div>

            {/* 3D Perspective Stacked Video Cards */}
            <div
              className="relative h-[240px] sm:h-[290px]"
              style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
            >
              {LEGACY_LEVELS.map((item, idx) => {
                const offset = idx - floatIdx;
                const isFront = idx === activeIndex;

                const translateY = reduced
                  ? 0
                  : offset >= 0
                    ? offset * 28
                    : offset * 36;
                const translateZ = reduced
                  ? 0
                  : offset >= 0
                    ? -offset * 70
                    : offset * 95;
                const rotateX = reduced
                  ? 0
                  : offset >= 0
                    ? Math.min(offset * 7, 15)
                    : Math.max(offset * 7, -14);
                const scale = reduced ? 1 : Math.max(0.8, 1 - Math.abs(offset) * 0.065);
                const opacity =
                  offset < -0.85
                    ? 0
                    : offset < 0
                      ? Math.max(0, 1 + offset * 0.9)
                      : Math.max(0.28, 1 - offset * 0.24);
                const zIndex = 30 - Math.round(Math.abs(offset) * 5);

                return (
                  <div
                    key={item.level}
                    style={{
                      transform: `translate3d(0, ${translateY}px, ${translateZ}px) rotateX(${rotateX}deg) scale(${scale})`,
                      opacity,
                      zIndex,
                    }}
                    className={`absolute inset-0 overflow-hidden rounded-2xl border bg-[#0B0D12] shadow-[0_24px_50px_rgba(0,0,0,0.6)] transition-shadow duration-300 ${
                      isFront ? 'border-[#1E73D8] ring-1 ring-[#1E73D8]/40' : 'border-white/15'
                    }`}
                  >
                    <video
                      ref={(el) => {
                        videoRefs.current[idx] = el;
                      }}
                      src={item.videoSrc}
                      poster={item.poster}
                      autoPlay={isFront}
                      loop
                      muted
                      playsInline
                      className="h-full w-full object-cover opacity-90"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D12] via-[#0B0D12]/20 to-transparent"
                    />
                    <div
                      className={`transition-opacity duration-300 ${
                        isFront ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      <div className="absolute left-3.5 top-3.5 rounded-full border border-white/20 bg-[#0B0D12]/75 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-[#6EB4FF] backdrop-blur-md">
                        {item.level}
                      </div>
                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-3.5">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={asset('IMG-01_logo.webp')}
                            alt="S8UL Crest"
                            className="h-9 w-9 object-contain"
                          />
                          <div>
                            <p className="text-xs font-semibold tracking-wide text-white">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-slate-300">{item.subtitle}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0B0D12]/80 px-2.5 py-1 backdrop-blur-md">
                          <img
                            src={asset('IMG-02_rocket-ref.png')}
                            alt="Rocket Mark"
                            className="h-4 w-4 object-contain"
                          />
                          <span className="font-mono text-[10px] font-bold tracking-wider text-[#E5B842]">
                            {item.metric}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Scroll-Scrubbed Cobalt Ascent Bar */}
            <div className="rounded-xl border border-white/10 bg-[#131926]/80 p-3">
              <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider text-slate-300">
                <span>SCROLL TO ADVANCE 3D STAGE STACK</span>
                <span className="font-mono text-[#6EB4FF] tabular-nums">
                  0{activeIndex + 1} / 0{LEGACY_LEVELS.length}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#1E73D8] to-[#E5B842] transition-[width] duration-150"
                  style={{ width: `${Math.max(12, progress * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Right Animated Level Stack (clickable to jump/focus any level) */}
          <div className="space-y-2.5">
            {LEGACY_LEVELS.map((item, idx) => {
              const isActive = idx === activeIndex;
              const isPast = idx < activeIndex;
              const shiftX = reduced ? 0 : isActive ? 0 : isPast ? 6 : 14;
              return (
                <button
                  type="button"
                  key={item.years}
                  onClick={() => selectLevel(idx)}
                  style={{ transform: `translateX(${shiftX}px)` }}
                  className={`w-full rounded-2xl border p-4 text-left transition-all duration-500 ${
                    isActive
                      ? 'border-[#1E73D8] bg-[#141C2B] shadow-[0_16px_40px_rgba(30,115,216,0.22)]'
                      : isPast
                        ? 'border-white/15 bg-[#101622]/85 opacity-80 hover:opacity-100'
                        : 'border-white/8 bg-[#0C1018]/70 opacity-50 hover:opacity-90'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold tracking-[0.16em] text-[#6EB4FF]">
                      {item.level}
                    </span>
                    <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-[#E5B842]">
                      {item.years}
                    </span>
                  </div>
                  <h3 className="font-display mt-1 text-2xl text-[#F4F1E8]">{item.title}</h3>
                  <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-slate-300">
                    {item.subtitle}
                  </p>
                  <p className="mt-1.5 text-xs leading-5 text-slate-300">{item.detail}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
