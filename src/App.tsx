import { useEffect, useRef, useState } from 'react';
import { JerseyStudioSection } from './components/JerseyStudioSection';
import { ScrollLegacyTrack } from './components/ScrollLegacyTrack';
import { asset, KIT_PILLARS } from './data/s8ulData';
import {
  useInViewReveal,
  usePrefersReducedMotion,
  useScrollProgress,
} from './hooks/useScrollProgress';

function Icon({ name, className = '' }: { name: string; className?: string }) {
  const paths: Record<string, React.ReactNode> = {
    bag: (
      <>
        <path d="M5 7h14l2 15H3L5 7Z" />
        <path d="M8 8V6a4 4 0 0 1 8 0v2" />
      </>
    ),
    menu: <path d="M3 6h18M3 12h18M3 18h18" />,
    arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
    heart: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-9.6a5.5 5.5 0 0 0 0-7.8Z" />
    ),
    close: <path d="m5 5 14 14M5 19 19 5" />,
    volumeOn: (
      <>
        <path d="M11 5 6 9H2v6h4l5 4V5Z" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
      </>
    ),
    volumeOff: (
      <>
        <path d="M11 5 6 9H2v6h4l5 4V5Z" />
        <path d="m22 9-6 6" />
        <path d="m16 9 6 6" />
      </>
    ),
  };
  return (
    <svg
      className={`h-5 w-5 shrink-0 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      {paths[name] || paths.arrow}
    </svg>
  );
}

const PRIMARY_BTN =
  'inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-[#1E73D8] px-6 text-xs font-bold uppercase tracking-wider text-white shadow-[0_10px_26px_rgba(30,115,216,0.35)] transition hover:bg-[#2a83ec] focus-visible:ring-2 focus-visible:ring-[#1E73D8] focus-visible:ring-offset-2';

export interface CartItem {
  id: string;
  name: string;
  size: string;
  qty: number;
}

const CART_STORAGE_KEY = 's8ul_cart_2026';

export default function App() {
  const [menu, setMenu] = useState(false);
  const [wish, setWish] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [reserved, setReserved] = useState(false);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [notice, setNotice] = useState('');
  const [muted, setMuted] = useState(true);
  const [scrollY, setScrollY] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const kitRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const kitProgress = useScrollProgress(kitRef, 'reveal');
  const kitVisible = useInViewReveal(kitRef, 0.12);

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  function addToCart(size: string) {
    setReserved(false);
    setCart((prev) => {
      const existing = prev.find((item) => item.size === size);
      if (existing) {
        return prev.map((item) =>
          item.size === size ? { ...item, qty: item.qty + 1 } : item,
        );
      }
      return [
        ...prev,
        { id: `2026-${size}`, name: 'iQOO SouL 2026 Jersey', size, qty: 1 },
      ];
    });
    setBagOpen(true);
  }

  function updateQty(id: string, delta: number) {
    setReserved(false);
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0),
    );
  }

  function clearCart() {
    setCart([]);
    setReserved(false);
  }

  // Keep hero video playing infinitely
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const ensurePlay = () => {
      if (v.paused) {
        void v.play().catch(() => {});
      }
    };
    ensurePlay();
    v.addEventListener('pause', ensurePlay);
    return () => v.removeEventListener('pause', ensurePlay);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    let raf = 0;
    const onScroll = () => {
      if (!raf) {
        raf = requestAnimationFrame(() => {
          setScrollY(window.scrollY);
          raf = 0;
        });
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [reducedMotion]);

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    setMenu(false);
  }

  function toggleMute() {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  }

  const heroParallax = reducedMotion ? 0 : Math.min(scrollY * 0.16, 110);
  const heroHeadlineShift = reducedMotion ? 0 : Math.min(scrollY * 0.08, 48);
  const tickerOffset = reducedMotion ? 0 : -(scrollY * 0.42) % 600;
  const trophyParallax = reducedMotion ? 0 : (kitProgress - 0.5) * -32;

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F4F1E8] text-[#0B0D12] selection:bg-[#1E73D8] selection:text-white">
      {/* Top Broadcast Strip */}
      <div className="flex min-h-7 items-center justify-center bg-[#1E73D8] px-4 py-1.5 text-center text-[11px] font-medium tracking-[0.16em] text-white">
        MADE FOR THE ONES WHO STAY <span className="mx-3 text-[#E5B842]">★</span> iQOO SOUL 2026 EDITION
      </div>

      {/* Modern Minimalist Glass Navbar (64px) */}
      <header className="sticky top-0 z-40 border-b border-[#0B0D12]/8 bg-[#F4F1E8]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 lg:px-10">
          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#0B0D12] transition hover:bg-[#0B0D12]/5 lg:hidden"
          >
            <Icon name={menu ? 'close' : 'menu'} />
          </button>

          <a href="#" aria-label="S8UL home" className="flex items-center gap-2.5">
            <img
              src={asset('IMG-01_logo.webp')}
              alt="S8UL Crest"
              className="h-9 w-9 object-contain"
            />
            <div className="flex items-baseline gap-2">
              <span className="font-display text-xl font-bold tracking-tight text-[#0B0D12]">
                S8UL
              </span>
              <span className="hidden text-[11px] font-medium tracking-[0.14em] text-[#1E73D8] sm:inline">
                iQOO SOUL · 26
              </span>
            </div>
          </a>

          <nav
            className="hidden items-center gap-1 rounded-full bg-[#0B0D12]/[0.04] p-1 text-xs font-medium text-[#0B0D12]/80 lg:flex"
            aria-label="Main navigation"
          >
            <button
              type="button"
              onClick={() => scrollTo('featured')}
              className="flex h-9 items-center gap-1.5 rounded-full px-4 transition hover:bg-white hover:text-[#0B0D12]"
            >
              <span>3D Studio</span>
              <span className="rounded-full bg-[#1E73D8] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                26
              </span>
            </button>
            <button
              type="button"
              onClick={() => scrollTo('legacy')}
              className="h-9 rounded-full px-4 transition hover:bg-white hover:text-[#0B0D12]"
            >
              Legacy
            </button>
            <button
              type="button"
              onClick={() => scrollTo('kit')}
              className="h-9 rounded-full px-4 transition hover:bg-white hover:text-[#0B0D12]"
            >
              Kit
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Wishlist jersey"
              aria-pressed={wish}
              onClick={() => {
                setWish(!wish);
                setNotice(
                  wish
                    ? '2026 Jersey removed from your wishlist.'
                    : '2026 Jersey saved to your wishlist.',
                );
              }}
              className={`hidden h-10 w-10 items-center justify-center rounded-full transition sm:flex ${
                wish
                  ? 'bg-[#1E73D8] text-white'
                  : 'text-[#0B0D12]/75 hover:bg-[#0B0D12]/5 hover:text-[#0B0D12]'
              }`}
            >
              <Icon name="heart" className="h-[18px] w-[18px]" />
            </button>
            <button
              type="button"
              aria-label={`Open cart, ${totalItems} items`}
              onClick={() => setBagOpen(true)}
              className="flex h-10 items-center gap-2 rounded-full bg-[#0B0D12] px-4 text-xs font-semibold tracking-wider text-white transition hover:bg-[#1E73D8]"
            >
              <Icon name="bag" className="h-4 w-4" />
              <span className="tabular-nums">{String(totalItems).padStart(2, '0')}</span>
            </button>
          </div>
        </div>

        {menu && (
          <nav
            aria-label="Mobile navigation"
            className="grid border-t border-[#0B0D12]/10 bg-[#F4F1E8] px-6 py-3 text-sm font-medium lg:hidden"
          >
            {[
              ['3D Studio', 'featured'],
              ['Legacy', 'legacy'],
              ['Kit', 'kit'],
            ].map(([label, id]) => (
              <button
                type="button"
                key={id}
                className="min-h-11 border-b border-[#0B0D12]/8 text-left last:border-b-0"
                onClick={() => scrollTo(id)}
              >
                {label} ↗
              </button>
            ))}
          </nav>
        )}
      </header>

      {notice && (
        <div role="status" className="flex items-center justify-between gap-4 border-b border-[#0B0D12]/10 bg-white px-6 py-2.5 text-xs font-medium">
          <span>{notice}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setNotice('')}
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#0B0D12]/5"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Right-Side Slide-Over Cart Sidebar */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-300 ${
          bagOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        inert={!bagOpen}
      >
        <div
          className="absolute inset-0 bg-[#0B0D12]/60 backdrop-blur-sm"
          onClick={() => setBagOpen(false)}
        />
        <aside
          aria-label="Cart sidebar"
          className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col justify-between border-l border-white/10 bg-[#0B0D12] p-6 text-[#F4F1E8] shadow-2xl transition-transform duration-300 ease-out ${
            bagOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.18em] text-[#6EB4FF]">
                  S8UL MATCHDAY CART
                </p>
                <h2 className="font-display mt-0.5 text-2xl">Your Bag ({totalItems})</h2>
              </div>
              <button
                type="button"
                aria-label="Close cart sidebar"
                onClick={() => setBagOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white transition hover:border-[#1E73D8] hover:bg-[#1E73D8]"
              >
                <Icon name="close" className="h-4 w-4" />
              </button>
            </div>

            {cart.length > 0 ? (
              <div className="mt-5 flex-1 space-y-3 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4"
                  >
                    <img
                      src={asset('S8UL_JERSEY_FRONT_1.webp')}
                      alt={item.name}
                      className="h-24 w-20 shrink-0 rounded-xl bg-[#F4F1E8] object-contain p-1.5"
                    />
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <p className="text-[10px] font-semibold tracking-wider text-[#E5B842]">
                          2026 OFFICIAL TEAM WEAR
                        </p>
                        <h3 className="font-display text-base text-white">{item.name}</h3>
                        <p className="mt-0.5 text-xs text-slate-300">
                          Size: <span className="font-semibold text-white">{item.size}</span> · Price [TBC]
                        </p>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-white/15 bg-white/5">
                          <button
                            type="button"
                            aria-label={`Decrease quantity for size ${item.size}`}
                            onClick={() => updateQty(item.id, -1)}
                            className="flex h-7 w-7 items-center justify-center text-xs text-white hover:text-[#6EB4FF]"
                          >
                            −
                          </button>
                          <span className="px-2 font-mono text-xs tabular-nums text-white">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity for size ${item.size}`}
                            onClick={() => updateQty(item.id, 1)}
                            className="flex h-7 w-7 items-center justify-center text-xs text-white hover:text-[#6EB4FF]"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -item.qty)}
                          className="text-xs font-medium text-slate-400 underline underline-offset-4 hover:text-white"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-12 rounded-2xl border border-dashed border-white/15 p-8 text-center">
                <p className="text-sm font-medium text-slate-300">Your cart is empty.</p>
                <p className="mt-1 text-xs text-slate-400">
                  Pick a size in the 3D Studio and add the 2026 Jersey to your bag.
                </p>
              </div>
            )}
          </div>

          <div className="space-y-3 border-t border-white/10 pt-5">
            {reserved && totalItems > 0 && (
              <div
                role="status"
                className="rounded-xl border border-[#1E73D8]/50 bg-[#1E73D8]/15 px-4 py-3 text-xs text-[#F4F1E8]"
              >
                <p className="font-semibold text-[#6EB4FF]">Demo Reservation Logged</p>
                <p className="mt-0.5 text-slate-300">
                  {totalItems}× iQOO SouL 2026 Jersey saved in this showcase session.
                </p>
              </div>
            )}
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>Estimated Total</span>
              <div className="flex items-center gap-3">
                {totalItems > 0 && (
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-slate-400 underline underline-offset-4 hover:text-white"
                  >
                    Clear
                  </button>
                )}
                <span className="font-mono font-semibold text-white">
                  {totalItems > 0 ? '₹ [TBC]' : '₹ 0'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (totalItems > 0) {
                  setReserved(true);
                } else {
                  setBagOpen(false);
                  scrollTo('featured');
                }
              }}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1E73D8] px-5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#2a83ec]"
            >
              {totalItems > 0
                ? reserved
                  ? 'Reserved (Demo) ✓'
                  : 'Reserve Kit (Demo)'
                : 'Select Size in 3D Studio'}{' '}
              <Icon name="arrow" className="h-4 w-4" />
            </button>
          </div>
        </aside>
      </div>

      <main>
        {/* 1. CHAMPIONSHIP HERO (Kinetic Reveal + Ambient Glow + Infinite Video + Only Mute) */}
        <section className="relative overflow-hidden bg-[#0B0D12] text-[#F4F1E8]">
          {/* Animated ambient Cobalt/Gold aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-32 top-10 h-96 w-96 animate-pulse rounded-full bg-[#1E73D8]/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 animate-pulse rounded-full bg-[#E5B842]/10 blur-3xl"
          />

          <div className="mx-auto grid max-w-[1440px] lg:h-[calc(100vh-5.75rem)] lg:min-h-[540px] lg:grid-cols-[0.88fr_1.12fr]">
            {/* Left Kinetic Editorial Column */}
            <div
              className="relative order-2 flex flex-col items-start justify-center px-6 py-8 lg:order-1 lg:px-12 lg:py-8"
              style={{
                transform: `translateY(${-heroHeadlineShift * 0.45}px) scale(${1 - heroHeadlineShift * 0.0012})`,
                opacity: reducedMotion ? 1 : Math.max(0.35, 1 - scrollY / 900),
              }}
            >
              <p className="animate-hero-rise mb-3 inline-flex items-center gap-2.5 rounded-full border border-[#1E73D8]/40 bg-[#1E73D8]/15 px-3.5 py-1 text-[11px] font-semibold tracking-[0.18em] text-[#6EB4FF]">
                <span className="h-2 w-2 rounded-full bg-[#E5B842] motion-safe:animate-ping" />
                S8UL ESPORTS × iQOO SOUL
              </p>
              <h1 className="animate-hero-rise-d1 font-display text-[clamp(3.1rem,5.4vw,5.4rem)]">
                The ones
                <br />
                who <span className="text-[#1E73D8]">stayed.</span>
              </h1>
              <p className="animate-hero-rise-d2 mt-4 text-base font-semibold text-[#F4F1E8] lg:text-lg">
                iQOO SouL 2026 Official Jersey &amp; Org Showcase
              </p>
              <p className="animate-hero-rise-d2 mt-1.5 max-w-md text-xs leading-5 text-slate-300 lg:text-sm lg:leading-6">
                Built on the 5-star SouL championship crest, four straight Esports Awards wins, and
                a community that never left the server.
              </p>
              <div className="animate-hero-rise-d3 mt-5 flex flex-wrap items-center gap-3">
                <button type="button" onClick={() => scrollTo('featured')} className={PRIMARY_BTN}>
                  Enter 3D Jersey Studio <Icon name="arrow" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo('legacy')}
                  className="min-h-12 rounded-xl border border-white/20 px-5 text-xs font-bold uppercase tracking-[0.14em] text-[#F4F1E8] transition hover:border-[#6EB4FF] hover:text-[#6EB4FF]"
                >
                  Explore Legacy ↗
                </button>
              </div>
              <div className="animate-hero-rise-d3 mt-5 flex flex-wrap items-center gap-4 border-t border-white/10 pt-4 text-[11px] font-semibold tracking-[0.16em] text-slate-400">
                <span className="text-[#E5B842]">★★★★★ 5-STAR SOUL CREST</span>
                <span>•</span>
                <span>4× ESPORTS AWARDS</span>
                <span>•</span>
                <span>2026 EDITION</span>
              </div>
              <div className="mt-4 flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-[#6EB4FF]">
                <span className="inline-block h-3.5 w-px bg-[#6EB4FF] motion-safe:animate-bounce" />
                SCROLL TO LAUNCH 3D JERSEY
              </div>
            </div>

            {/* Right Infinite Video + Only Mute Control */}
            <div className="relative order-1 min-w-0 overflow-hidden lg:order-2">
              <video
                ref={videoRef}
                src={asset('e0fe354b34de4ff7b7a212c713ff53d0.HD-1080p-7.2Mbps-98542355.mp4')}
                poster={asset('IMG-03_hero-still.jpg')}
                autoPlay
                loop
                muted={muted}
                playsInline
                className="h-full min-h-[380px] w-full object-cover"
                style={{
                  transform: `translateY(${heroParallax * 0.24}px) scale(${1.02 + heroParallax * 0.001})`,
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D12] via-[#0B0D12]/20 to-[#0B0D12]/30 lg:bg-gradient-to-r lg:from-[#0B0D12] lg:via-transparent lg:to-transparent"
              />

              {/* Top HUD Tag */}
              <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/20 bg-[#0B0D12]/70 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.16em] backdrop-blur-md">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#1E73D8]" />
                01 / THE NEXT CHAPTER
              </div>

              {/* ONLY Mute / Unmute Button */}
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute video' : 'Mute video'}
                aria-pressed={!muted}
                className="absolute bottom-5 left-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 bg-[#0B0D12]/75 px-4 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md transition hover:border-[#1E73D8] hover:bg-[#1E73D8]"
              >
                <Icon name={muted ? 'volumeOff' : 'volumeOn'} className="h-4 w-4" />
                <span>{muted ? 'Unmute' : 'Muted Off'}</span>
              </button>

              {/* Floating Dual-Side Jersey Preview Badge */}
              <button
                type="button"
                onClick={() => scrollTo('featured')}
                aria-label="Jump to 3D Jersey Studio"
                className="group absolute bottom-5 right-5 hidden w-40 rounded-2xl border border-white/20 bg-[#F4F1E8]/95 p-2 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-md transition-transform hover:-translate-y-1.5 sm:flex sm:w-52"
                style={{
                  transform: `rotate(${4 - heroParallax * 0.05}deg)`,
                }}
              >
                <img
                  src={asset('S8UL_JERSEY_FRONT_1.webp')}
                  alt="2026 Jersey Front"
                  className="h-24 w-1/2 object-contain sm:h-32"
                />
                <img
                  src={asset('S8UL_JERSEY_BACK.webp')}
                  alt="2026 Jersey Back"
                  className="h-24 w-1/2 border-l border-[#0B0D12]/10 object-contain sm:h-32"
                />
              </button>
            </div>
          </div>
        </section>

        {/* 2. SCROLL-SCRUBBED COBALT VELOCITY RIBBON */}
        <div className="overflow-hidden border-y border-[#1E73D8]/30 bg-[#1E73D8] py-3.5 text-white">
          <div
            className="flex whitespace-nowrap text-xs font-bold tracking-[0.22em]"
            style={{ transform: `translateX(${tickerOffset}px)` }}
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} className="inline-flex items-center">
                <span className="mx-6">ONE FAMILY. ONE LEGACY.</span>
                <span className="text-[#E5B842]">★</span>
                <span className="mx-6">DELIVERING AT EVERY LEVEL</span>
                <span className="text-[#E5B842]">★</span>
                <span className="mx-6">iQOO SOUL 2026 JERSEY</span>
                <span className="text-[#E5B842]">★</span>
              </span>
            ))}
          </div>
        </div>

        {/* 3. SCROLL-POP-UP -> FULL-SCREEN 3D JERSEY STUDIO */}
        <JerseyStudioSection onAddToCart={addToCart} />

        {/* 4. SCROLL-PINNED LEGACY ASCENT ("DELIVERING AT EVERY LEVEL") */}
        <ScrollLegacyTrack />

        {/* 5. KIT ARCHITECTURE & CHAMPIONSHIP STAGE (One-Frame Fit + Isometric Weave + Org Watermark) */}
        <section
          id="kit"
          ref={kitRef}
          className="jersey-weave-bg relative scroll-mt-16 overflow-hidden px-5 py-8 lg:flex lg:min-h-[calc(100vh-4rem)] lg:flex-col lg:justify-center lg:px-12 lg:py-8"
        >
          {/* Subtle S8UL Org Crest watermark matching the isometric weave */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.06] mix-blend-multiply"
          >
            <img
              src={asset('IMG-01_logo.webp')}
              alt=""
              className="h-[460px] w-[460px] object-contain"
              style={{
                transform: reducedMotion ? undefined : `scale(${0.95 + kitProgress * 0.08})`,
              }}
            />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-[1440px]">
            <div className="mb-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
              <div
                className={`transition-all duration-700 ${
                  kitVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
                }`}
              >
                <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-[#1E73D8]">
                  ENGINEERED FOR THE STAGE
                </p>
                <h2 className="font-display text-4xl text-[#0B0D12] md:text-5xl">
                  Every detail earns its place.
                </h2>
              </div>

              <div
                className={`relative overflow-hidden rounded-2xl border border-[#0B0D12]/12 bg-[#0B0D12] shadow-lg transition-all duration-700 delay-150 ${
                  kitVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
                }`}
              >
                <img
                  src={asset('IMG-03_hero-still.jpg')}
                  alt="S8UL Championship Trophy Lift"
                  className="h-44 w-full object-cover object-center lg:h-48"
                  style={{
                    transform: `translateY(${trophyParallax * 0.25}px) scale(1.06)`,
                  }}
                />
                <div className="relative z-10 flex items-center justify-between bg-[#0B0D12]/90 px-4 py-2 text-[10px] font-semibold tracking-[0.16em] text-[#F4F1E8]">
                  <span>KRAFTON INDIA ESPORTS STAGE</span>
                  <span className="text-[#E5B842]">CHAMPIONS</span>
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {KIT_PILLARS.map((pillar, i) => {
                const thumbs = [
                  asset('S8UL_JERSEY_FRONT_1.webp'),
                  asset('IMG-01_logo.webp'),
                  asset('IMG-02_rocket-ref.png'),
                  asset('S8UL_JERSEY_BACK.webp'),
                ];
                return (
                  <article
                    key={pillar.code}
                    style={{
                      transitionDelay: `${i * 90}ms`,
                    }}
                    className={`group flex flex-col justify-between rounded-2xl border border-[#0B0D12]/10 bg-white/90 p-4 shadow-sm backdrop-blur-sm transition-all duration-700 hover:-translate-y-1.5 hover:border-[#1E73D8] hover:shadow-[0_18px_36px_rgba(30,115,216,0.12)] ${
                      kitVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider text-[#464a42]">
                        <span className="font-mono text-[#1E73D8]">{pillar.code}</span>
                        <span className="rounded-full bg-[#F4F1E8] px-2.5 py-0.5 text-[10px] font-semibold text-[#0B0D12]">
                          {pillar.status}
                        </span>
                      </div>
                      <div className="my-3.5 flex h-32 items-center justify-center rounded-xl bg-[#F4F1E8] p-3 transition-transform duration-500 group-hover:scale-[1.03]">
                        <img
                          src={thumbs[i]}
                          alt={pillar.name}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                      <p className="text-[10px] font-semibold tracking-[0.14em] text-[#1E73D8]">
                        {pillar.tag}
                      </p>
                      <h3 className="font-display mt-1 text-xl font-bold text-[#0B0D12]">
                        {pillar.name}
                      </h3>
                      <p className="mt-1.5 text-xs leading-5 text-[#464a42]">{pillar.spec}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-[#0B0D12] px-5 py-10 text-[#F4F1E8] lg:px-12">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img src={asset('IMG-01_logo.webp')} alt="S8UL Crest" className="h-10 w-10 object-contain" />
            <span className="font-display text-4xl">For the family.</span>
          </div>
          <div className="flex items-center gap-3 text-xs tracking-[0.16em] text-slate-400">
            <img src={asset('IMG-02_rocket-ref.png')} alt="" className="h-5 w-5 object-contain" />
            <span>S8UL ESPORTS · iQOO SOUL 2026</span>
          </div>
          <a
            href="#"
            className="flex min-h-11 items-center rounded-full border border-white/20 px-5 text-xs font-bold uppercase tracking-wider transition hover:border-[#1E73D8] hover:bg-[#1E73D8] hover:text-white"
          >
            Back to top ↑
          </a>
        </div>
      </footer>
    </div>
  );
}
