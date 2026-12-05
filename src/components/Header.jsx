import React, { useEffect, useRef, useState } from 'react';
import Avatar from '../img/avatar.jpg';
import { FaChevronDown, FaBriefcase, FaRegPaperPlane } from 'react-icons/fa6';

const reducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Cycles through the roles with a typewriter effect.
const useTypewriter = (words, startDelay) => {
  const [text, setText] = useState(words[0]);

  useEffect(() => {
    if (reducedMotion() || words.length < 2) return undefined;
    let word = 0;
    let chars = words[0].length;
    let deleting = true;
    let timer;

    const tick = () => {
      if (deleting) {
        chars -= 1;
        if (chars <= 0) {
          deleting = false;
          word = (word + 1) % words.length;
        }
      } else {
        chars += 1;
        if (chars >= words[word].length) {
          deleting = true;
          setText(words[word]);
          timer = setTimeout(tick, 2200);
          return;
        }
      }
      setText(words[word].slice(0, chars) || '​');
      timer = setTimeout(tick, deleting ? 40 : 80);
    };

    // Start once the preloader has gone, so the first word is seen typed.
    const begin = () => { timer = setTimeout(tick, startDelay); };
    if (document.body.classList.contains('is-loaded')) begin();
    else window.addEventListener('preloader:done', begin, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('preloader:done', begin);
    };
  }, [words, startDelay]);

  return text;
};

// Counts up from zero once the element scrolls into view.
const Counter = ({ value }) => {
  const ref = useRef(null);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (reducedMotion()) {
      setShown(value);
      return undefined;
    }
    let frame;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || !document.body.classList.contains('is-loaded')) return;
      io.disconnect();
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / 1400);
        setShown(Math.round(value * (1 - Math.pow(1 - p, 3))));
        if (p < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    });
    io.observe(el);
    // The observer may first fire while the preloader still covers the page.
    const retry = () => { io.unobserve(el); io.observe(el); };
    window.addEventListener('preloader:done', retry, { once: true });
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('preloader:done', retry);
    };
  }, [value]);

  return <span ref={ref}>{shown}</span>;
};

const dots = [];
for (let x = 0; x < 6; x += 1) {
  for (let y = 0; y < 4; y += 1) dots.push([5 + x * 16, 5 + y * 16]);
}

// Floating background shapes. Each wrapper moves with scroll (parallax) while
// its child runs its own float animation, so the two transforms never clash.
const FX = [
  { p: 0.35, style: { right: -150, top: -140 }, el: <div className="fx-blob" /> },
  { p: 0.2, style: { left: -120, bottom: -160 }, el: <div className="fx-blob fx-blob-sm" /> },
  { p: 0.3, style: { left: '7%', top: '18%', '--d': '7s', '--r': '-10deg' }, el: <span className="fx-code">{'</>'}</span> },
  { p: 0.45, cls: 'fx-hide-sm', style: { right: '11%', top: '24%', '--d': '8s', '--y': '20px' }, el: <span className="fx-code">{'{ }'}</span> },
  {
    p: 0.18, cls: 'fx-hide-sm', style: { left: '9%', top: '58%', '--d': '10s', '--r': '-4deg' },
    el: <div className="fx-window"><i /><i /><i /><i /></div>,
  },
  {
    p: 0.5, style: { right: '8%', top: '62%' },
    el: (
      <svg className="fx-spin" width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="50" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 9" />
        <circle cx="60" cy="10" r="5" fill="#ffd54a" />
      </svg>
    ),
  },
  {
    p: 0.25, cls: 'fx-hide-sm', style: { left: '22%', top: '12%', '--d': '6s' },
    el: (
      <svg width="90" height="60" viewBox="0 0 90 60" fill="currentColor">
        {dots.map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.2" />)}
      </svg>
    ),
  },
  {
    p: 0.4, cls: 'fx-hide-sm', style: { right: '24%', bottom: '16%', '--d': '9s' },
    el: (
      <svg className="fx-draw" width="160" height="40" viewBox="0 0 160 40">
        <path d="M2 20 Q 22 0 42 20 T 82 20 T 122 20 T 158 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    p: 0.6, style: { left: '30%', bottom: '22%', '--d': '5s', '--r': '90deg' },
    el: <svg width="22" height="22" viewBox="0 0 22 22"><path d="M11 0v22M0 11h22" stroke="#ffd54a" strokeOpacity=".7" strokeWidth="3" /></svg>,
  },
  {
    p: 0.3, style: { right: '30%', top: '14%', '--d': '6.5s', '--r': '-90deg' },
    el: <svg width="18" height="18" viewBox="0 0 22 22"><path d="M11 0v22M0 11h22" stroke="currentColor" strokeWidth="3" /></svg>,
  },
  {
    p: 0.22, cls: 'fx-hide-sm', style: { right: '18%', top: '44%', '--d': '11s' },
    el: <svg width="46" height="46" viewBox="0 0 46 46"><rect x="3" y="3" width="40" height="40" rx="12" fill="none" stroke="currentColor" strokeWidth="2.5" /></svg>,
  },
];

const Header = ({ data }) => {
  const heroRef = useRef(null);
  const fxRefs = useRef([]);
  const role = useTypewriter(data.roles || [data.position], 2600);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      fxRefs.current.forEach((el, i) => {
        if (el) el.style.translate = `0 ${y * FX[i].p}px`;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const onPointerMove = (e) => {
    const el = heroRef.current;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <header className="hero-section" id="home" ref={heroRef} onPointerMove={onPointerMove}>
      {FX.map((fx, i) => (
        <div
          key={i}
          className={`fx${fx.cls ? ` ${fx.cls}` : ''}`}
          style={fx.style}
          ref={(el) => { fxRefs.current[i] = el; }}
          aria-hidden="true"
        >
          {fx.el}
        </div>
      ))}

      <div className="hero-inner">
        <div className="hero-avatar hero-in">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="47" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.2" strokeDasharray="3 5" />
            <circle cx="50" cy="3" r="2.6" fill="#ffd54a" />
          </svg>
          <img src={Avatar} alt={data.name} />
          <span className="hero-status" title="Available for projects" />
        </div>
        <h1 className="hero-name hero-in">{data.name}</h1>
        <p className="hero-role hero-in"><b>{role}</b></p>
        <p className="hero-bio hero-in">{data.summary}</p>
        <div className="signature hero-signature" aria-hidden="true">{data.signature}</div>
        <div className="hero-cta hero-in">
          <a className="pill-btn pill-btn-white" href="#portfolio"><FaBriefcase /> View my work</a>
          <a className="pill-btn pill-btn-outline" href="#contact"><FaRegPaperPlane /> Let&apos;s talk</a>
        </div>
        <div className="hero-stats hero-in">
          <div><Counter value={13} />+<small>Years building</small></div>
          <div><Counter value={data.projects.length} /><small>Featured projects</small></div>
          <div><Counter value={20} />+<small>Languages &amp; tools</small></div>
        </div>
      </div>

      <a className="hero-down" href="#about" aria-label="Scroll to About"><FaChevronDown /></a>
    </header>
  );
};

export default Header;
