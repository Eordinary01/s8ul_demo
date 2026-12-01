import { useEffect, useRef, useState } from 'react';

interface Jersey3DStageProps {
  player: string;
  scrollProgress: number;
  reducedMotion: boolean;
  externalSide: 'Front' | 'Back';
  onSideChange: (side: 'Front' | 'Back') => void;
}

interface Hotspot {
  id: string;
  side: 'Front' | 'Back';
  x: string;
  y: string;
  title: string;
  desc: string;
  badge?: string;
}

const HOTSPOTS: Hotspot[] = [
  {
    id: 'crest',
    side: 'Front',
    x: '61%',
    y: '34%',
    title: 'SouL 4-Star Crest',
    desc: 'Four gold stars crowning the SouL emblem on the chest.',
  },
  {
    id: 'sponsors',
    side: 'Front',
    x: '36%',
    y: '35%',
    title: 'AMD Ryzen AI × iQOO',
    desc: 'Performance & title partners locked onto the isometric cream torso.',
  },
  {
    id: 'hem',
    side: 'Front',
    x: '69%',
    y: '81%',
    title: 'S8UL Official Team Wear 2026',
    desc: 'Woven lower-hem authentication tag with gold 2026 stamp.',
  },
  {
    id: 'rocket',
    side: 'Back',
    x: '42%',
    y: '20%',
    title: 'Rocket Yoke Emblem',
    desc: 'Signature rocket mark centered on the upper cobalt mesh yoke.',
    badge: '/IMG-02_rocket-ref.png',
  },
  {
    id: 'weave',
    side: 'Back',
    x: '56%',
    y: '52%',
    title: 'Isometric S8UL Monogram',
    desc: 'Sublimated 3D-block S8UL pattern across the breathable cream body.',
  },
];

export function Jersey3DStage({
  player,
  scrollProgress,
  reducedMotion,
  externalSide,
  onSideChange,
}: Jersey3DStageProps) {
  const [rotY, setRotY] = useState(0);
  const [rotX, setRotX] = useState(3);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [userControlled, setUserControlled] = useState(false);
  const [activePin, setActivePin] = useState<string>('crest');
  const draggingRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  // Sync external Front/Back button clicks
  useEffect(() => {
    setAutoOrbit(false);
    setUserControlled(true);
    setRotY(externalSide === 'Front' ? -12 : 168);
    setRotX(2);
    setActivePin(externalSide === 'Front' ? 'crest' : 'rocket');
  }, [externalSide]);

  // Scroll-driven 3D rotation when not overridden by drag or auto-orbit
  useEffect(() => {
    if (reducedMotion || userControlled || autoOrbit) return;
    // Smoothly sweep from -28deg -> +28deg -> 180deg across the pinned section
    if (scrollProgress < 0.55) {
      const t = scrollProgress / 0.55;
      setRotY(-24 + t * 52);
      setRotX(4 - t * 6);
    } else {
      const t = (scrollProgress - 0.55) / 0.45;
      setRotY(28 + t * 152);
      setRotX(-2 + t * 5);
    }
  }, [scrollProgress, reducedMotion, userControlled, autoOrbit]);

  // Continuous smooth 360 auto-orbit
  useEffect(() => {
    if (!autoOrbit || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      setRotY((prev) => (prev + dt * 42) % 360);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoOrbit, reducedMotion]);

  const normalizedY = (((rotY % 360) + 360) % 360);
  const showingBack = normalizedY > 90 && normalizedY < 270;

  useEffect(() => {
    const derived: 'Front' | 'Back' = showingBack ? 'Back' : 'Front';
    if (derived !== externalSide && (autoOrbit || draggingRef.current.active)) {
      onSideChange(derived);
    }
  }, [showingBack, autoOrbit, externalSide, onSideChange]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    setAutoOrbit(false);
    setUserControlled(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.lastX;
    const dy = e.clientY - draggingRef.current.lastY;
    draggingRef.current.lastX = e.clientX;
    draggingRef.current.lastY = e.clientY;
    setRotY((prev) => prev + dx * 0.65);
    setRotX((prev) => Math.max(-18, Math.min(18, prev - dy * 0.35)));
  };

  const onPointerUp = () => {
    draggingRef.current.active = false;
  };

  const sheenX = 50 + Math.sin((rotY * Math.PI) / 180) * 35;
  const sheenY = 40 - rotX * 1.5;
  const shadowScaleX = 0.45 + Math.abs(Math.cos((rotY * Math.PI) / 180)) * 0.55;
  const currentPin = HOTSPOTS.find((h) => h.id === activePin);

  return (
    <div className="relative flex h-full flex-col justify-between select-none">
      {/* Top 3D Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c6c9be] pb-3 text-[11px] font-semibold tracking-[0.16em] text-[#464a42]">
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 bg-[#1274CE]" />
          3D GARMENT RIG · DRAG TO ORBIT
        </span>
        <span className="font-mono text-[#0B0D12]">
          Y:{Math.round(normalizedY)}° / X:{Math.round(rotX)}°
        </span>
      </div>

      {/* 3D Perspective Stage */}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="jersey-stage relative my-4 flex min-h-[420px] flex-1 cursor-grab items-center justify-center active:cursor-grabbing sm:min-h-[500px]"
        aria-label="Interactive 3D iQOO SouL 2026 Jersey. Drag horizontally to rotate."
      >
        {/* Subtle studio grid backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'radial-gradient(#0b0d12 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />

        {/* 3D Rig */}
        <div
          className="jersey-rig relative h-[380px] w-[270px] sm:h-[460px] sm:w-[325px]"
          style={{
            transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`,
            transition: draggingRef.current.active || autoOrbit ? 'none' : 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Mid-layer garment thickness rim */}
          <div
            aria-hidden="true"
            className="jersey-rim pointer-events-none absolute inset-0 opacity-20 blur-[1px]"
          >
            <img
              src="/S8UL_JERSEY_FRONT_1.webp"
              alt=""
              className="h-full w-full object-contain brightness-0"
            />
          </div>

          {/* FRONT FACE */}
          <div className="jersey-face absolute inset-0 flex items-center justify-center">
            <div className="relative h-full w-full">
              <img
                src="/S8UL_JERSEY_FRONT_1.webp"
                alt="iQOO SouL 2026 Jersey Front"
                draggable={false}
                className="h-full w-full object-contain drop-shadow-[0_24px_28px_rgba(11,13,18,0.28)]"
              />
              {/* Specular fabric sheen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 mix-blend-soft-light"
                style={{
                  background: `radial-gradient(circle at ${sheenX}% ${sheenY}%, rgba(255,255,255,0.65) 0%, transparent 55%)`,
                }}
              />
              {/* Front Hotspots */}
              {!showingBack &&
                HOTSPOTS.filter((h) => h.side === 'Front').map((pin) => (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => setActivePin(pin.id)}
                    aria-label={pin.title}
                    style={{ left: pin.x, top: pin.y }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center border-2 border-[#0B0D12] text-[10px] font-bold transition-transform hover:scale-110 ${
                      activePin === pin.id
                        ? 'bg-[#B8E636] text-[#0B0D12] shadow-[2px_2px_0_#0B0D12]'
                        : 'bg-white/90 text-[#0B0D12]'
                    }`}
                  >
                    +
                  </button>
                ))}
            </div>
          </div>

          {/* BACK FACE */}
          <div className="jersey-face jersey-face-back absolute inset-0 flex items-center justify-center">
            <div className="relative h-full w-full">
              <img
                src="/S8UL_JERSEY_BACK.webp"
                alt="iQOO SouL 2026 Jersey Back"
                draggable={false}
                className="h-full w-full object-contain drop-shadow-[0_24px_28px_rgba(11,13,18,0.28)]"
              />
              {/* Dynamic Player Nameplate on Back */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 text-center"
              >
                <span className="font-display block text-2xl tracking-[0.14em] text-[#0B0D12] opacity-85 sm:text-3xl">
                  {player.toUpperCase()}
                </span>
              </div>
              {/* Specular fabric sheen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 mix-blend-soft-light"
                style={{
                  background: `radial-gradient(circle at ${100 - sheenX}% ${sheenY}%, rgba(255,255,255,0.65) 0%, transparent 55%)`,
                }}
              />
              {/* Back Hotspots */}
              {showingBack &&
                HOTSPOTS.filter((h) => h.side === 'Back').map((pin) => (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => setActivePin(pin.id)}
                    aria-label={pin.title}
                    style={{ left: pin.x, top: pin.y }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center border-2 border-[#0B0D12] text-[10px] font-bold transition-transform hover:scale-110 ${
                      activePin === pin.id
                        ? 'bg-[#B8E636] text-[#0B0D12] shadow-[2px_2px_0_#0B0D12]'
                        : 'bg-white/90 text-[#0B0D12]'
                    }`}
                  >
                    +
                  </button>
                ))}
            </div>
          </div>
        </div>

        {/* Dynamic 3D Floor Shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-1/2 h-5 w-48 -translate-x-1/2 rounded-full bg-[#0B0D12]/25 blur-md"
          style={{
            transform: `translateX(${rotY * 0.04}px) scaleX(${shadowScaleX})`,
          }}
        />
      </div>

      {/* Active Hotspot Inspector + 3D Controls */}
      <div className="space-y-3 border-t border-[#c6c9be] pt-3">
        {currentPin && (
          <div className="flex items-center gap-3 border border-[#0B0D12] bg-[#F6F7F2] px-3 py-2.5">
            {currentPin.badge ? (
              <img
                src={currentPin.badge}
                alt={currentPin.title}
                className="h-9 w-9 shrink-0 border border-[#0B0D12] object-cover"
              />
            ) : (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#0B0D12] bg-[#B8E636] text-xs font-bold">
                3D
              </span>
            )}
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0B0D12]">
                {currentPin.title}
              </p>
              <p className="truncate text-xs text-[#464a42]">{currentPin.desc}</p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            {(['Front', 'Back'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onSideChange(s)}
                aria-pressed={externalSide === s}
                className={`min-h-10 border px-4 text-xs font-bold uppercase tracking-wider transition ${
                  externalSide === s
                    ? 'border-[#0B0D12] bg-[#B8E636] text-[#0B0D12] shadow-[3px_3px_0_#0B0D12]'
                    : 'border-[#a8aca1] bg-white text-[#0B0D12] hover:border-[#0B0D12]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setAutoOrbit((v) => !v);
                setUserControlled(true);
              }}
              aria-pressed={autoOrbit}
              className={`min-h-10 border px-3 text-xs font-semibold uppercase tracking-wider transition ${
                autoOrbit
                  ? 'border-[#0B0D12] bg-[#0B0D12] text-[#B8E636]'
                  : 'border-[#a8aca1] bg-white text-[#0B0D12] hover:border-[#0B0D12]'
              }`}
            >
              {autoOrbit ? 'Stop Orbit' : '360° Orbit'}
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoOrbit(false);
                setUserControlled(false);
              }}
              className="min-h-10 border border-[#a8aca1] bg-white px-3 text-xs font-semibold uppercase tracking-wider text-[#0B0D12] hover:border-[#0B0D12]"
            >
              Sync Scroll
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
