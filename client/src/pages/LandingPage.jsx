// Animated brand landing page for Revlu Trade Journal powered by GSAP and ScrollTrigger.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Download,
  LogIn,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserPlus,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const PREVIEW_TRADES = [
  { symbol: 'RELIANCE', side: 'BUY', qty: 10, pnl: '+₹4,250.00', positive: true },
  { symbol: 'INFY', side: 'SELL', qty: 25, pnl: '+₹2,180.00', positive: true },
  { symbol: 'TCS', side: 'BUY', qty: 5, pnl: '-₹640.00', positive: false },
];

export function LandingPage() {
  const rootRef = useRef(null);
  const curvePathRef = useRef(null);
  const [pnlDisplay, setPnlDisplay] = useState(0);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setPnlDisplay(5790);
      return;
    }

    const ctx = gsap.context(() => {
      // Master hero entrance timeline
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from('.hero-nav', { y: -20, opacity: 0, duration: 0.55 })
        .from('.hero-badge', { scale: 0.9, y: 14, opacity: 0, duration: 0.45 }, '-=0.25')
        .from('.hero-title', { y: 28, opacity: 0, duration: 0.65 }, '-=0.25')
        .from('.hero-subtitle', { y: 20, opacity: 0, duration: 0.55 }, '-=0.35')
        .from('.hero-cta', { y: 18, opacity: 0, stagger: 0.1, duration: 0.45 }, '-=0.3')
        .from('.hero-card', { scale: 0.94, y: 30, opacity: 0, duration: 0.7 }, '-=0.45')
        .from('.preview-row', { x: 18, opacity: 0, stagger: 0.12, duration: 0.45 }, '-=0.35');

      // Animated P&L counter
      const counter = { val: 0 };
      gsap.to(counter, {
        val: 5790,
        duration: 1.4,
        delay: 0.45,
        ease: 'power2.out',
        onUpdate: () => {
          setPnlDisplay(Math.round(counter.val));
        },
      });

      // Draw-in SVG equity curve
      if (curvePathRef.current) {
        const length = curvePathRef.current.getTotalLength();
        gsap.set(curvePathRef.current, {
          strokeDasharray: length,
          strokeDashoffset: length,
        });
        gsap.to(curvePathRef.current, {
          strokeDashoffset: 0,
          duration: 1.5,
          delay: 0.55,
          ease: 'power2.inOut',
        });
      }

      // Subtle continuous ambient float on the preview card
      gsap.to('.hero-card-float', {
        y: -7,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 1.2,
      });

      // Ambient background orb pulse
      gsap.to('.hero-glow', {
        scale: 1.08,
        opacity: 0.55,
        duration: 4.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      // Scroll-triggered feature cards
      gsap.from('.feature-card', {
        y: 32,
        opacity: 0,
        duration: 0.65,
        stagger: 0.14,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.features-section',
          start: 'top 85%',
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const formattedPnl = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(pnlDisplay);

  return (
    <div
      ref={rootRef}
      className="min-h-screen bg-slate-950 text-slate-100 flex flex-col overflow-x-hidden"
    >
      {/* Animated radial glow backdrop */}
      <div
        className="hero-glow pointer-events-none fixed inset-0 opacity-40"
        style={{
          background:
            'radial-gradient(circle at 20% 20%, rgba(16, 185, 129, 0.24), transparent 45%), radial-gradient(circle at 80% 10%, rgba(56, 189, 248, 0.15), transparent 40%)',
        }}
      />

      {/* Top Navigation */}
      <header className="hero-nav relative z-10 border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/25">
              <TrendingUp className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-white">Revlu</span>
              <span className="hidden sm:inline text-xs font-medium text-emerald-400 ml-2 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                Trade Journal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>Log in</span>
            </Link>
            <Link
              to="/signup"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>Get Started</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 sm:pt-20 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="hero-badge inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Built for disciplined traders</span>
              </div>

              <h1 className="hero-title text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
                Discipline in every entry.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
                  Clarity in every exit.
                </span>
              </h1>

              <p className="hero-subtitle text-base sm:text-lg text-slate-400 max-w-xl mx-auto lg:mx-0">
                Revlu Trade Journal helps you log every trade, uncover your winning setups, track
                realized P&amp;L with integer precision, and export clean reports in seconds.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-2">
                <Link
                  to="/signup"
                  className="hero-cta inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/25 transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>Start Journaling Free</span>
                </Link>
                <Link
                  to="/login"
                  className="hero-cta inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-6 py-3 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign in to Account</span>
                </Link>
              </div>
            </div>

            {/* Right Animated Product Preview Card */}
            <div className="lg:col-span-6 hero-card">
              <div className="hero-card-float rounded-2xl border border-slate-800 bg-slate-900/90 p-4 sm:p-6 shadow-2xl shadow-emerald-950/50 backdrop-blur-sm">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-400 font-medium">
                      Revlu Portfolio Snapshot
                    </p>
                    <p className="text-2xl sm:text-3xl font-bold text-emerald-400 tabular-nums mt-1">
                      +₹{formattedPnl}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>66.7% Win Rate</span>
                    </span>
                    <p className="text-xs text-slate-400 mt-1">3 Closed Trades</p>
                  </div>
                </div>

                {/* Live-drawn SVG equity curve */}
                <div className="mb-4 rounded-xl bg-slate-950/60 border border-slate-800/70 px-3 py-2.5">
                  <svg viewBox="0 0 320 68" className="w-full h-16 overflow-visible">
                    <defs>
                      <linearGradient id="revluCurveGrad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="100%" stopColor="#2dd4bf" />
                      </linearGradient>
                    </defs>
                    <path
                      ref={curvePathRef}
                      d="M 4 56 C 45 52, 70 36, 110 38 C 145 40, 175 18, 215 24 C 245 28, 275 10, 316 8"
                      fill="none"
                      stroke="url(#revluCurveGrad)"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <div className="space-y-2.5">
                  {PREVIEW_TRADES.map((item) => (
                    <div
                      key={item.symbol}
                      className="preview-row flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/60 px-3.5 py-2.5 text-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-semibold text-white">{item.symbol}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            item.side === 'BUY'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          {item.side}
                        </span>
                        <span className="text-xs text-slate-500 hidden sm:inline">
                          Qty {item.qty}
                        </span>
                      </div>
                      <span
                        className={`font-semibold tabular-nums ${
                          item.positive ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {item.pnl}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="features-section border-t border-slate-800/80 bg-slate-900/40">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="feature-card rounded-2xl border border-slate-800 bg-slate-900/70 p-6 hover:border-emerald-500/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2 className="text-base font-semibold text-white">Precision P&amp;L Engine</h2>
              <p className="mt-2 text-sm text-slate-400">
                Handles both Long (Buy) and Short (Sell) trades with integer paise/cents accuracy
                and excludes open positions from realized stats.
              </p>
            </div>

            <div className="feature-card rounded-2xl border border-slate-800 bg-slate-900/70 p-6 hover:border-emerald-500/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h2 className="text-base font-semibold text-white">Visual Performance Insights</h2>
              <p className="mt-2 text-sm text-slate-400">
                Track cumulative equity curves, win rate, average win/loss, and P&amp;L grouped by
                symbol or strategy tag.
              </p>
            </div>

            <div className="feature-card rounded-2xl border border-slate-800 bg-slate-900/70 p-6 hover:border-emerald-500/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
                <Download className="w-5 h-5" />
              </div>
              <h2 className="text-base font-semibold text-white">Instant Filter &amp; CSV Export</h2>
              <p className="mt-2 text-sm text-slate-400">
                Search by symbol, filter by date range, side, or tag, and download your filtered
                trades as an Excel-ready CSV anytime.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Revlu Trade Journal. Built for focused traders.
      </footer>
    </div>
  );
}
