import React, { useEffect, useState } from 'react';
import { FaBars, FaXmark, FaArrowUp } from 'react-icons/fa6';

const LINKS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'tools', label: 'Tools' },
  { id: 'free-tools', label: 'Free Tools' },
  { id: 'contact', label: 'Contact' },
];

// Sticky top bar with a reading-progress line, active-section highlight,
// a mobile menu and a back-to-top button.
const Nav = ({ data }) => {
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(y > 40);
      setProgress(max > 0 ? (y / max) * 100 : 0);

      let current = '';
      LINKS.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (el && el.offsetTop - 120 <= y) current = id;
      });
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <div className="scroll-progress" style={{ width: `${progress}%` }} />
      <nav className={`site-nav${scrolled ? ' is-solid' : ''}`}>
        <div className="container px-md-0 px-4 site-nav-inner">
          <a className="nav-logo" href="#home">
            <span className="nav-logo-mark" aria-hidden="true" />
            {data.signature}
          </a>
          <button
            type="button"
            className="nav-toggle"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <FaXmark /> : <FaBars />}
          </button>
          <ul className={`nav-links${open ? ' is-open' : ''}`}>
            {LINKS.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className={active === id ? 'is-active' : ''}
                  onClick={() => setOpen(false)}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      <button
        type="button"
        className={`back-to-top${progress > 8 ? ' is-visible' : ''}`}
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <FaArrowUp />
      </button>
    </>
  );
};

export default Nav;
