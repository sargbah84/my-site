import React, { useEffect, useRef, useState } from 'react';

const TABS = [
  { key: 'experience', label: 'Experience' },
  { key: 'education', label: 'Education' },
  { key: 'certificates', label: 'Certificates' },
];

// Normalizes the three data shapes into one timeline row.
const rows = (data, tab) => {
  if (tab === 'experience') {
    return data.experience.map((r) => ({
      id: r.id, kicker: r.position, title: r.name,
      date: `${r.start} – ${r.end}`, current: r.end === 'Present',
    }));
  }
  if (tab === 'education') {
    return data.education.map((r) => ({
      id: r.id, kicker: r.deploma, title: r.name, date: `${r.start} – ${r.end}`,
    }));
  }
  return data.certificates.map((r) => ({
    id: r.id, kicker: r.deploma, title: r.company, date: r.date,
  }));
};

const About = ({ data }) => {
  const [tab, setTab] = useState('experience');
  const [fill, setFill] = useState(0);
  const listRef = useRef(null);
  const seen = useRef(false);

  // Grow the timeline line once it scrolls into view, and again on tab change.
  useEffect(() => {
    const el = listRef.current;
    const grow = () => {
      setFill(0);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => setFill(el.offsetHeight - 20))
      );
    };
    if (seen.current) {
      grow();
      return undefined;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.current = true;
      io.disconnect();
      grow();
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [tab]);

  return (
    <section className="about-section" id="about">
      <div className="container px-md-0 px-4">
        <div className="heading-center reveal">
          <div className="heading-stack heading-stack-center">
            <span className="section-ghost" aria-hidden="true">about me</span>
            <h2 className="section-heading">
              <span className="section-mark" aria-hidden="true" />
              about
            </h2>
          </div>
          <p className="section-lead">
            My educational and work achievements, as well as my coding skills.
          </p>
        </div>

        <div className="about-tabs reveal" role="tablist" aria-label="About sections">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="timeline">
          <span className="timeline-fill" style={{ height: fill }} />
          <div ref={listRef} key={tab} className="timeline-list">
            {rows(data, tab).map((r) => (
              <div className={`timeline-item${r.current ? ' is-current' : ''}`} key={r.id}>
                <small>{r.kicker}</small>
                <h3>{r.title}</h3>
                <div className="timeline-date">
                  <span>{r.date}</span>
                  {r.current && <span className="badge-current">Current</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
