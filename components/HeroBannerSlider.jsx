'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

const slides = [
  {
    src: '/banner/fleet-trucks.png',
    alt: 'Heavy Duty Truck Spare Parts',
    tag: '01 / FLEET READY',
    title: 'Complete Range',
    titleEm: 'Truck Parts.',
    sub: 'Every part you need — from filters to full drivetrain components — in stock and ready to dispatch within 24 hours.',
    accent: '#ff5d23',
    bg: '#0f0f0e',
    imgPos: 'center center',
  },
  {
    src: '/banner/turbocharger-parts.png',
    alt: 'Turbocharger & Injection Pumps',
    tag: '02 / ENGINE SYSTEMS',
    title: 'Turbochargers &',
    titleEm: 'Fuel Systems.',
    sub: 'OEM-grade injection pumps, turbochargers, and engine management components for all major commercial truck brands.',
    accent: '#d9fa54',
    bg: '#141413',
    imgPos: 'center center',
  },
  {
    src: '/banner/piston-crankshaft.png',
    alt: 'Precision Piston Assembly',
    tag: '03 / PRECISION PARTS',
    title: 'Pistons &',
    titleEm: 'Engine Internals.',
    sub: 'High-tolerance piston assemblies and crankshaft components machined for maximum performance and long service life.',
    accent: '#ff5d23',
    bg: '#111110',
    imgPos: 'center 30%',
  },
  {
    src: '/banner/all-spares-group.png',
    alt: 'All Parts in One Place',
    tag: '04 / FULL CATALOGUE',
    title: 'Everything',
    titleEm: 'In One Place.',
    sub: 'Brakes, bearings, filters, suspension, turbo, clutch — your one-stop source for all commercial vehicle spare parts.',
    accent: '#d9fa54',
    bg: '#0d0d0c',
    imgPos: 'center bottom',
  },
  {
    src: '/banner/premium-parts-group.png',
    alt: 'Trusted Truck Parts Supply',
    tag: '05 / TRUSTED SUPPLY',
    title: 'Globally Sourced,',
    titleEm: 'Fleet Proven.',
    sub: 'Parts tested and approved for the world\'s toughest routes. Supplied to fleets across 30+ countries worldwide.',
    accent: '#ff5d23',
    bg: '#0f0f0e',
    imgPos: 'center center',
  },
];

const DURATION = 5000;

export default function HeroBannerSlider() {
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState(null);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const timerRef = useRef(null);

  const goTo = useCallback((idx) => {
    setPrev(active);
    setActive(idx);
    setProgress(0);
    setAnimKey((k) => k + 1);
  }, [active]);

  const goNext = useCallback(() => {
    goTo((active + 1) % slides.length);
  }, [active, goTo]);

  const goPrev = useCallback(() => {
    goTo((active - 1 + slides.length) % slides.length);
  }, [active, goTo]);

  // Progress ticker
  useEffect(() => {
    if (paused) return;
    const step = 100 / (DURATION / 50);
    timerRef.current = setInterval(() => {
      setProgress((p) => {
        if (p + step >= 100) {
          goNext();
          return 0;
        }
        return p + step;
      });
    }, 50);
    return () => clearInterval(timerRef.current);
  }, [paused, goNext]);

  const slide = slides[active];

  return (
    <div
      className="hbs"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* ── Background image layer (full bleed, behind everything) ── */}
      {slides.map((s, i) => (
        <div
          key={s.src}
          className={`hbs-bg-slide ${i === active ? 'hbs-bg-slide--in' : i === prev ? 'hbs-bg-slide--out' : ''}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={s.src}
            alt={s.alt}
            className="hbs-bg-img"
            style={{ objectPosition: s.imgPos }}
          />
        </div>
      ))}

      {/* ── Gradient masks ── */}
      <div className="hbs-mask-left" style={{ background: `linear-gradient(90deg, ${slide.bg} 0%, ${slide.bg}dd 42%, ${slide.bg}88 58%, transparent 76%)` }} />
      <div className="hbs-mask-bottom" />

      {/* ── Left content panel ── */}
      <div className="hbs-panel" key={animKey}>
        <span className="hbs-tag" style={{ color: slide.accent }}>{slide.tag}</span>

        <h2 className="hbs-headline">
          <span className="hbs-headline-plain">{slide.title}</span>
          <br />
          <em className="hbs-headline-em" style={{ color: slide.accent }}>{slide.titleEm}</em>
        </h2>

        <p className="hbs-sub">{slide.sub}</p>

        <a className="hbs-cta" href="#trucks" style={{ background: slide.accent, color: slide.accent === '#d9fa54' ? '#111' : '#fff' }}>
          Browse Parts <span className="hbs-cta-arrow">→</span>
        </a>

        {/* Stats */}
        <div className="hbs-stats">
          <div className="hbs-stat">
            <b>63+</b>
            <span>PARTS INDEXED</span>
          </div>
          <div className="hbs-stat-divider" />
          <div className="hbs-stat">
            <b>30+</b>
            <span>COUNTRIES SERVED</span>
          </div>
          <div className="hbs-stat-divider" />
          <div className="hbs-stat">
            <b>24H</b>
            <span>DISPATCH READY</span>
          </div>
        </div>
      </div>

      {/* ── Slide number (large watermark) ── */}
      <div className="hbs-slide-num" style={{ color: slide.accent }}>
        {String(active + 1).padStart(2, '0')}
      </div>

      {/* ── Right-side vertical nav ── */}
      <div className="hbs-vnav">
        {slides.map((s, i) => (
          <button
            key={i}
            className={`hbs-vnav-item ${i === active ? 'hbs-vnav-item--active' : ''}`}
            onClick={() => goTo(i)}
            aria-label={`Slide ${i + 1}`}
            style={{ '--accent': slide.accent }}
          >
            <span className="hbs-vnav-line" />
            <span className="hbs-vnav-num">{String(i + 1).padStart(2, '0')}</span>
          </button>
        ))}
      </div>

      {/* ── Bottom progress bar ── */}
      <div className="hbs-progress">
        <div
          className="hbs-progress-fill"
          style={{ width: `${progress}%`, background: slide.accent }}
        />
      </div>

      {/* ── Arrow controls ── */}
      <div className="hbs-arrows">
        <button className="hbs-btn" onClick={goPrev} aria-label="Previous">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M13 4l-6 6 6 6" />
          </svg>
        </button>
        <button className="hbs-btn" onClick={goNext} aria-label="Next">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M7 4l6 6-6 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
