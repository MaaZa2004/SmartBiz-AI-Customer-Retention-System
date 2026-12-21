import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Brain,
  Database,
  Layers,
  Menu,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { Button } from '../components/Button';

const FEATURES = [
  {
    icon: Activity,
    title: 'Churn Prediction',
    description:
      'Estimate individual customer churn probability and classify risk into Low, Medium, and High tiers using the trained scikit-learn classifier.',
  },
  {
    icon: Layers,
    title: 'Customer Segmentation (K-Means)',
    description:
      'Group customers into Premium, Regular, and Low-Value behavioral tiers from tenure, cashback, satisfaction, and address features.',
  },
  {
    icon: TrendingUp,
    title: 'Sales Forecasting (illustrative)',
    description:
      'Explore category-level revenue projections matched to the same customer base. Built on a synthetic target formula for demonstration only.',
  },
  {
    icon: BarChart3,
    title: 'Analytics Dashboard',
    description:
      'Inspect total spending, active customers, actual dataset churn rate, model-predicted risk counts, and dated monthly sales trends in one view.',
  },
  {
    icon: Brain,
    title: 'Churn Simulator',
    description:
      'Test hypothetical customer profiles in real time without modifying the database, viewing churn risk, segment, and next-best-action instantly.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Based Access',
    description:
      'Protect operations with JWT authentication across Admin, Manager, and Business Analyst roles for seeding, forecasting, and report exports.',
  },
];

const STEPS = [
  {
    icon: Database,
    label: 'Step One',
    title: 'Seed or Connect Customer Data',
    description:
      'Load the Kaggle e-commerce churn dataset into SQLAlchemy storage via the dashboard or API, with clean category filtering across the whole base.',
  },
  {
    icon: Brain,
    label: 'Step Two',
    title: 'Evaluate Risk & Segments',
    description:
      'Run batch churn inference and K-Means clustering on all customers so dashboard charts, the simulator, and individual panels stay aligned.',
  },
  {
    icon: Sparkles,
    label: 'Step Three',
    title: 'Prioritize Retention Actions',
    description:
      'Review rule-based next-best-action recommendations from the Decision Engine and export structured PDF or Excel reports for stakeholders.',
  },
];

const HEADLINE_WORDS = [
  { text: 'Executive', shimmer: false },
  { text: 'clarity', shimmer: false },
  { text: 'for', shimmer: false },
  { text: 'customer', shimmer: true },
  { text: 'retention.', shimmer: true },
];

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

function useRevealOnScroll(reducedMotion) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return [ref, visible];
}

function CustomerNetworkCanvas({ reducedMotion }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    const mouse = { x: -9999, y: -9999, active: false };
    let nodes = [];

    const initNodes = () => {
      const isMobile = window.innerWidth < 768;
      const count = isMobile ? 25 : 60;
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        radius: 1.8 + Math.random() * 2.1,
        isGold: Math.random() > 0.62,
      }));
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initNodes();
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const maxDist = window.innerWidth < 768 ? 110 : 145;

      // Connecting lines
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.16;
            ctx.strokeStyle =
              a.isGold || b.isGold
                ? `rgba(201, 162, 39, ${alpha.toFixed(3)})`
                : `rgba(15, 27, 61, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Softly glowing nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius * 2.4, 0, Math.PI * 2);
        ctx.fillStyle = n.isGold ? 'rgba(201, 162, 39, 0.10)' : 'rgba(15, 27, 61, 0.06)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fillStyle = n.isGold ? 'rgba(201, 162, 39, 0.52)' : 'rgba(15, 27, 61, 0.34)';
        ctx.fill();
      }
    };

    const step = () => {
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (mouse.active) {
          const dx = mouse.x - n.x;
          const dy = mouse.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0 && dist < 170) {
            const force = ((170 - dist) / 170) * 0.015;
            n.vx += (dx / dist) * force;
            n.vy += (dy / dist) * force;
          }
        }

        // Gentle damping & clamp
        n.vx *= 0.992;
        n.vy *= 0.992;
        const speed = Math.hypot(n.vx, n.vy);
        if (speed > 0.75) {
          n.vx = (n.vx / speed) * 0.75;
          n.vy = (n.vy / speed) * 0.75;
        }
        if (speed < 0.08) {
          n.vx += (Math.random() - 0.5) * 0.04;
          n.vy += (Math.random() - 0.5) * 0.04;
        }

        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
        n.x = Math.max(0, Math.min(width, n.x));
        n.y = Math.max(0, Math.min(height, n.y));
      }

      drawFrame();
      animId = window.requestAnimationFrame(step);
    };

    const onMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = mouse.y >= 0 && mouse.y <= rect.height;
    };

    const onMouseLeave = () => {
      mouse.active = false;
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (animId) window.cancelAnimationFrame(animId);
        animId = 0;
      } else if (!reducedMotion && !animId) {
        animId = window.requestAnimationFrame(step);
      }
    };

    resize();
    drawFrame();

    if (!reducedMotion) {
      animId = window.requestAnimationFrame(step);
      window.addEventListener('mousemove', onMouseMove, { passive: true });
      canvas.parentElement?.addEventListener('mouseleave', onMouseLeave);
      document.addEventListener('visibilitychange', onVisibilityChange);
    }

    window.addEventListener('resize', resize);

    return () => {
      if (animId) window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      canvas.parentElement?.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}

function FloatingGlassMockup({ reducedMotion }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 8, ry: x * 10 });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="relative mx-auto w-full max-w-lg [perspective:1100px]"
    >
      <div className={reducedMotion ? '' : 'float-gentle'}>
        <div
          className="rounded-[20px] bg-white/75 backdrop-blur-md border border-white/80 shadow-glass p-6 transition-transform duration-300 ease-out"
          style={
            reducedMotion
              ? undefined
              : { transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` }
          }
        >
          {/* Window chrome */}
          <div className="flex items-center justify-between pb-4 border-b border-line/80 mb-5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-danger/70" />
              <span className="w-2.5 h-2.5 rounded-full bg-gold/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-teal/75" />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              SmartBiz AI Preview
            </span>
          </div>

          {/* 3 placeholder KPI tiles (no fake numbers) */}
          <div className="grid grid-cols-3 gap-3 mb-5">
            <div className="rounded-xl bg-ivory/90 border border-line p-3">
              <span className="inline-block w-2 h-2 rounded-full bg-teal mb-2" />
              <p className="text-[11px] font-semibold text-navy leading-tight">Churn risk</p>
              <div className="mt-2 h-2 w-12 rounded-full bg-teal/25" />
            </div>
            <div className="rounded-xl bg-ivory/90 border border-line p-3">
              <span className="inline-block w-2 h-2 rounded-full bg-gold mb-2" />
              <p className="text-[11px] font-semibold text-navy leading-tight">Segments</p>
              <div className="mt-2 h-2 w-14 rounded-full bg-gold/30" />
            </div>
            <div className="rounded-xl bg-ivory/90 border border-line p-3">
              <span className="inline-block w-2 h-2 rounded-full bg-navy mb-2" />
              <p className="text-[11px] font-semibold text-navy leading-tight">Forecast (illustrative)</p>
              <div className="mt-2 h-2 w-10 rounded-full bg-navy/20" />
            </div>
          </div>

          {/* Abstract mini chart (decorative shape only, no numeric labels) */}
          <div className="rounded-xl bg-surface/90 border border-line p-4 mb-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-navy">Retention overview</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gold-pale border border-gold-border text-gold-dark">
                Model view
              </span>
            </div>
            <svg viewBox="0 0 320 96" className="w-full h-24 overflow-visible" aria-hidden="true">
              <defs>
                <linearGradient id="mockAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#C9A227" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#C9A227" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <line x1="0" y1="24" x2="320" y2="24" stroke="#E6DFD3" strokeDasharray="4 4" />
              <line x1="0" y1="54" x2="320" y2="54" stroke="#E6DFD3" strokeDasharray="4 4" />
              <line x1="0" y1="84" x2="320" y2="84" stroke="#E6DFD3" />
              <path
                d="M0,72 C48,68 72,42 118,46 C164,50 186,28 232,32 C268,35 292,16 320,18 L320,84 L0,84 Z"
                fill="url(#mockAreaFill)"
              />
              <path
                d="M0,72 C48,68 72,42 118,46 C164,50 186,28 232,32 C268,35 292,16 320,18"
                fill="none"
                stroke="#0F1B3D"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="232" cy="32" r="4" fill="#C9A227" stroke="#FFFFFF" strokeWidth="2" />
              <circle cx="320" cy="18" r="4" fill="#0E7C86" stroke="#FFFFFF" strokeWidth="2" />
            </svg>
          </div>

          {/* Static tier legend row */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-ink-secondary">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-gold" /> Premium
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-navy" /> Regular
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-tierSlate" /> Low-Value
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-teal" /> Low risk
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ feature, index, reducedMotion }) {
  const Icon = feature.icon;
  const [ref, visible] = useRevealOnScroll(reducedMotion);

  const handleMouseMove = (e) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      style={{ transitionDelay: reducedMotion ? '0ms' : `${(index % 3) * 80}ms` }}
      className={`premium-card feature-spotlight p-7 group hover:-translate-y-1.5 hover:border-gold-border hover:shadow-[0_18px_38px_-14px_rgba(201,162,39,0.28)] ${
        visible ? 'reveal-visible' : 'reveal-hidden'
      }`}
    >
      <div className="relative z-10">
        <div className="w-12 h-12 rounded-xl bg-gold-pale border border-gold-border flex items-center justify-center text-gold-dark mb-5 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-navy group-hover:text-gold-bright group-hover:border-navy">
          <Icon size={22} />
        </div>
        <h3 className="font-serif text-xl font-bold text-navy mb-2.5">{feature.title}</h3>
        <p className="text-sm text-ink-secondary leading-relaxed">{feature.description}</p>
      </div>
    </div>
  );
}

export const Landing = ({ onNavigateLogin, onNavigateRegister }) => {
  const reducedMotion = usePrefersReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lineProgress, setLineProgress] = useState(reducedMotion ? 1 : 0);

  const [featuresHeaderRef, featuresHeaderVisible] = useRevealOnScroll(reducedMotion);
  const [stepsHeaderRef, stepsHeaderVisible] = useRevealOnScroll(reducedMotion);
  const [stepsSectionRef, stepsVisible] = useRevealOnScroll(reducedMotion);
  const [ctaRef, ctaVisible] = useRevealOnScroll(reducedMotion);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0);

      if (!reducedMotion && stepsSectionRef.current) {
        const rect = stepsSectionRef.current.getBoundingClientRect();
        const vh = window.innerHeight || 768;
        const start = vh * 0.88;
        const end = vh * 0.35;
        const p = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
        setLineProgress(p);
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reducedMotion, stepsSectionRef]);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-ivory text-navy relative overflow-x-clip">
      {/* Subtle classic print grain overlay */}
      <div className="paper-grain fixed inset-0 opacity-[0.03] pointer-events-none z-50" aria-hidden="true" />

      {/* Thin gold scroll-progress line */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 h-[3px] bg-gold-gradient z-50 transition-[width] duration-75"
        style={{ width: `${scrollProgress}%` }}
      />

      {/* Sticky Navbar */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-white/88 backdrop-blur-md shadow-nav border-b border-line'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
            }}
            className="flex items-center space-x-3 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory rounded-lg"
          >
            <div className="w-9 h-9 rounded-xl bg-gold-gradient flex items-center justify-center font-serif font-bold text-lg text-navy shadow-gold">
              S
            </div>
            <div>
              <span className="font-serif text-lg font-bold text-navy tracking-wide block leading-tight">
                SmartBiz AI
              </span>
              <span className="text-[10px] uppercase font-semibold text-gold-dark tracking-[0.16em] block">
                Retention Intelligence
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Primary">
            <Button variant="ghost" size="sm" onClick={() => scrollToSection('features')}>
              Features
            </Button>
            <Button variant="ghost" size="sm" onClick={() => scrollToSection('how-it-works')}>
              How it works
            </Button>
            <Button variant="secondary" size="sm" onClick={onNavigateLogin}>
              Sign In
            </Button>
            <Button variant="primary" size="sm" onClick={onNavigateRegister} iconRight={ArrowRight}>
              Get Started
            </Button>
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden p-2 rounded-lg text-navy border border-line bg-white/80 hover:bg-surface-warm focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white/95 backdrop-blur-md border-b border-line px-5 pb-5 pt-2 space-y-3 shadow-nav">
            <button
              onClick={() => scrollToSection('features')}
              className="block w-full text-left py-2 text-sm font-semibold text-navy hover:text-gold-dark"
            >
              Features
            </button>
            <button
              onClick={() => scrollToSection('how-it-works')}
              className="block w-full text-left py-2 text-sm font-semibold text-navy hover:text-gold-dark"
            >
              How it works
            </button>
            <div className="flex flex-col gap-2.5 pt-2">
              <Button variant="secondary" size="md" fullWidth onClick={onNavigateLogin}>
                Sign In
              </Button>
              <Button variant="primary" size="md" fullWidth onClick={onNavigateRegister} iconRight={ArrowRight}>
                Get Started
              </Button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="top" className="relative pt-28 pb-20 md:pt-36 md:pb-28 overflow-hidden">
        {/* Animated Customer Network Canvas */}
        <CustomerNetworkCanvas reducedMotion={reducedMotion} />

        {/* Slow animated radial gradient blobs */}
        <div
          aria-hidden="true"
          className={`absolute -top-10 left-[8%] w-[440px] h-[440px] rounded-full bg-[radial-gradient(circle,rgba(201,162,39,0.18)_0%,rgba(201,162,39,0)_70%)] pointer-events-none ${
            reducedMotion ? '' : 'hero-blob-gold'
          }`}
        />
        <div
          aria-hidden="true"
          className={`absolute bottom-0 right-[6%] w-[460px] h-[460px] rounded-full bg-[radial-gradient(circle,rgba(14,124,134,0.14)_0%,rgba(14,124,134,0)_70%)] pointer-events-none ${
            reducedMotion ? '' : 'hero-blob-teal'
          }`}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Copy column */}
          <div className="lg:col-span-7 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold-pale border border-gold-border text-gold-dark text-xs font-semibold tracking-wider uppercase mb-6">
              <Sparkles size={13} />
              <span>Customer Retention &amp; Decision Intelligence</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-navy leading-[1.1] tracking-tight">
              {HEADLINE_WORDS.map((word, idx) => (
                <React.Fragment key={word.text}>
                  <span
                    style={{ animationDelay: reducedMotion ? '0ms' : `${idx * 110}ms` }}
                    className={`${reducedMotion ? 'inline-block' : 'word-reveal'} ${
                      word.shimmer ? 'gold-shimmer-text' : ''
                    }`}
                  >
                    {word.text}
                  </span>
                  {idx < HEADLINE_WORDS.length - 1 ? ' ' : null}
                </React.Fragment>
              ))}
            </h1>

            <p className="mt-6 text-base sm:text-lg text-ink-secondary max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Predict churn risk, segment customers with K-Means, explore illustrative sales
              forecasts, and turn every signal into a prioritized retention action.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Button variant="primary" size="lg" onClick={onNavigateRegister} iconRight={ArrowRight}>
                Get Started
              </Button>
              <Button variant="secondary" size="lg" onClick={onNavigateLogin}>
                Sign In
              </Button>
            </div>
          </div>

          {/* Floating glass mockup */}
          <div className="lg:col-span-5">
            <FloatingGlassMockup reducedMotion={reducedMotion} />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 md:py-28 border-t border-line bg-surface/60">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div
            ref={featuresHeaderRef}
            className={`text-center max-w-2xl mx-auto mb-14 ${
              featuresHeaderVisible ? 'reveal-visible' : 'reveal-hidden'
            }`}
          >
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
              Platform Capabilities
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-navy mt-3 tracking-tight">
              Built for disciplined retention analysis
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary mt-3 leading-relaxed">
              Every module in SmartBiz AI works against the same customer dataset and serialized
              models so your dashboard, simulator, and reports stay consistent.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {FEATURES.map((feature, idx) => (
              <FeatureCard
                key={feature.title}
                feature={feature}
                index={idx}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 md:py-28 border-t border-line bg-ivory">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div
            ref={stepsHeaderRef}
            className={`text-center max-w-2xl mx-auto mb-16 ${
              stepsHeaderVisible ? 'reveal-visible' : 'reveal-hidden'
            }`}
          >
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
              How It Works
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-navy mt-3 tracking-tight">
              From raw customer records to clear action
            </h2>
          </div>

          <div ref={stepsSectionRef} className="relative">
            {/* Horizontal connector line (desktop) */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-8 left-[16.67%] right-[16.67%] h-[2px] bg-line"
            >
              <div
                className="h-full bg-gold-gradient origin-left transition-transform duration-150 ease-out"
                style={{ transform: `scaleX(${reducedMotion ? 1 : Math.max(lineProgress, stepsVisible ? 1 : 0)})` }}
              />
            </div>

            {/* Vertical connector line (mobile) */}
            <div
              aria-hidden="true"
              className="md:hidden absolute left-8 top-8 bottom-8 w-[2px] bg-line"
            >
              <div
                className="w-full h-full bg-gold-gradient origin-top transition-transform duration-150 ease-out"
                style={{ transform: `scaleY(${reducedMotion ? 1 : Math.max(lineProgress, stepsVisible ? 1 : 0)})` }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 relative z-10">
              {STEPS.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="flex md:flex-col items-start md:items-center md:text-center gap-5 md:gap-0"
                  >
                    <div
                      style={{ transitionDelay: reducedMotion ? '0ms' : `${idx * 180}ms` }}
                      className={`w-16 h-16 shrink-0 rounded-full bg-surface border-2 border-gold shadow-gold flex items-center justify-center text-navy ${
                        stepsVisible ? 'step-pop-visible' : 'step-pop-hidden'
                      }`}
                    >
                      <Icon size={24} className="text-navy" />
                    </div>
                    <div
                      style={{ transitionDelay: reducedMotion ? '0ms' : `${idx * 180 + 80}ms` }}
                      className={`md:mt-6 ${stepsVisible ? 'reveal-visible' : 'reveal-hidden'}`}
                    >
                      <span className="text-xs font-bold uppercase tracking-[0.16em] text-gold-dark">
                        {step.label}
                      </span>
                      <h3 className="font-serif text-xl font-bold text-navy mt-1.5 mb-2">
                        {step.title}
                      </h3>
                      <p className="text-sm text-ink-secondary leading-relaxed max-w-xs md:mx-auto">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Closing Call To Action (intentional navy section) */}
      <section className="py-20 md:py-24 bg-navy-gradient text-white relative overflow-hidden">
        <div
          aria-hidden="true"
          className="cta-sparkle-layer absolute inset-0 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[280px] rounded-full bg-[radial-gradient(circle,rgba(201,162,39,0.20)_0%,transparent_70%)] pointer-events-none"
        />

        <div
          ref={ctaRef}
          className={`relative z-10 max-w-3xl mx-auto px-5 sm:px-8 text-center ${
            ctaVisible ? 'reveal-visible' : 'reveal-hidden'
          }`}
        >
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-bright">
            Ready to Begin
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white mt-3 leading-tight">
            Bring model-driven retention decisions to your team
          </h2>
          <p className="text-sm sm:text-base text-ivory/80 mt-4 max-w-xl mx-auto leading-relaxed">
            Create an account to seed the dataset, inspect customer segments and risk scores, and
            run live churn simulations.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              variant="primary"
              size="lg"
              pulseGlow={!reducedMotion}
              onClick={onNavigateRegister}
              iconRight={ArrowRight}
              className="focus-visible:ring-offset-navy"
            >
              Get Started
            </Button>
            <Button
              variant="ghost"
              size="md"
              onClick={onNavigateLogin}
              className="!text-white hover:!text-gold-bright focus-visible:ring-offset-navy"
            >
              Sign in to existing account
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-surface border-t border-line py-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-ink-secondary">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 gap-y-1 text-center sm:text-left">
            <div className="w-7 h-7 shrink-0 rounded-lg bg-gold-gradient flex items-center justify-center font-serif font-bold text-sm text-navy">
              S
            </div>
            <span className="font-serif font-bold text-navy whitespace-nowrap">SmartBiz AI</span>
            <span className="text-ink-muted text-xs sm:text-sm">— Customer Retention &amp; Decision Intelligence</span>
          </div>
          <div className="flex items-center gap-5">
            <Button variant="ghost" size="sm" onClick={() => scrollToSection('features')}>
              Features
            </Button>
            <Button variant="ghost" size="sm" onClick={() => scrollToSection('how-it-works')}>
              How it works
            </Button>
            <Button variant="ghost" size="sm" onClick={onNavigateLogin}>
              Sign In
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
