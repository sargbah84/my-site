import React, { useEffect, useState } from 'react';

const MIN_SHOW = 2100; // long enough for the ring and signature to finish drawing
const MAX_WAIT = 5000; // never hold the page longer than this

// Resolves once the page, its fonts and the hero photo have loaded.
const pageReady = () =>
  Promise.all([
    document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise((r) => window.addEventListener('load', r, { once: true })),
    document.fonts ? document.fonts.ready : Promise.resolve(),
  ]);

// Full-screen intro: a ring draws itself, the signature writes in, and a bar
// tracks loading. When the page is ready the screen parts like curtains and
// adds .is-loaded to <body>, which starts the hero's entrance animations.
const Preloader = ({ signature }) => {
  const [pct, setPct] = useState(0);
  const [phase, setPhase] = useState('loading');

  useEffect(() => {
    const start = performance.now();
    let done = false;
    let frame;

    // Eases toward 90% while waiting; the last stretch happens on ready.
    const tick = () => {
      if (done) return;
      const t = (performance.now() - start) / 1000;
      setPct(Math.round(90 * (1 - Math.exp(-t * 1.6))));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const finish = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(frame);
      setPct(100);
      const wait = Math.max(0, MIN_SHOW - (performance.now() - start));
      setTimeout(() => {
        setPhase('leaving');
        document.body.classList.add('is-loaded');
        window.dispatchEvent(new Event('preloader:done'));
        setTimeout(() => setPhase('gone'), 1000);
      }, wait + 250);
    };

    pageReady().then(finish);
    const cap = setTimeout(finish, MAX_WAIT);
    return () => {
      done = true;
      cancelAnimationFrame(frame);
      clearTimeout(cap);
    };
  }, []);

  return (
    <div
      className={`preloader${phase === 'leaving' ? ' is-leaving' : ''}${phase === 'gone' ? ' is-gone' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={phase === 'loading' ? 'Loading' : 'Loaded'}
    >
      <div className="preloader-inner">
        <svg className="preloader-mark" viewBox="0 0 120 120" aria-hidden="true">
          <circle className="track" cx="60" cy="60" r="56" />
          <g className="orbit">
            <circle cx="60" cy="4" r="4" fill="#ffd54a" />
          </g>
          <circle className="ring" cx="60" cy="60" r="45" />
        </svg>
        <div className="signature preloader-sig">{signature}</div>
        <div className="preloader-bar"><i style={{ width: `${pct}%` }} /></div>
        <div className="preloader-pct">{pct}%</div>
      </div>
    </div>
  );
};

export default Preloader;
