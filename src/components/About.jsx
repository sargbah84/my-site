import React, { useEffect, useRef, useState } from 'react';
import { FaXmark, FaArrowRight, FaArrowUpRightFromSquare, FaBriefcase, FaGraduationCap, FaCertificate } from 'react-icons/fa6';

const TABS = [
  { key: 'experience', label: 'Experience', Icon: FaBriefcase },
  { key: 'education', label: 'Education', Icon: FaGraduationCap },
  { key: 'certificates', label: 'Certificates', Icon: FaCertificate },
];

// "2016/08" -> Date. "Present" -> today.
const toDate = (s) => {
  if (!s || s === 'Present') return new Date();
  const [y, m] = s.split('/').map(Number);
  return new Date(y, (m || 1) - 1);
};

// Whole months between two "YYYY/MM" stamps, written as "7 yrs 4 mos".
const duration = (start, end) => {
  if (!start) return null;
  const a = toDate(start);
  const b = toDate(end);
  const months = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() + 1;
  if (months <= 0) return null;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y && `${y} yr${y > 1 ? 's' : ''}`, m && `${m} mo${m > 1 ? 's' : ''}`]
    .filter(Boolean)
    .join(' ');
};

// Normalizes the three data shapes into one timeline row. Optional fields in
// data.json (details, highlights, skills, location, url) flow into the modal.
const rows = (data, tab) => {
  const extra = (r) => ({
    details: r.details,
    highlights: r.highlights,
    skills: r.skills,
    location: r.location,
    url: r.url,
  });
  if (tab === 'experience') {
    return data.experience.map((r) => ({
      id: r.id, kicker: r.position, title: r.name,
      date: `${r.start} – ${r.end}`, current: r.end === 'Present',
      length: duration(r.start, r.end), ...extra(r),
    }));
  }
  if (tab === 'education') {
    return data.education.map((r) => ({
      id: r.id, kicker: r.deploma, title: r.name,
      date: `${r.start} – ${r.end}`, length: duration(r.start, r.end), ...extra(r),
    }));
  }
  return data.certificates.map((r) => ({
    id: r.id, kicker: r.deploma, title: r.company, date: `Issued ${r.date}`, ...extra(r),
  }));
};

const About = ({ data }) => {
  const [tab, setTab] = useState('experience');
  const [fill, setFill] = useState(0);
  const [open, setOpen] = useState(null);
  const listRef = useRef(null);
  const dialogRef = useRef(null);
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

  const items = rows(data, tab);

  const show = (item) => {
    setOpen({ ...item, tab });
    dialogRef.current.showModal();
  };

  // Step to the previous or next entry without closing the modal.
  const step = (dir) => {
    const list = rows(data, open.tab);
    const i = list.findIndex((r) => r.id === open.id);
    const next = list[(i + dir + list.length) % list.length];
    setOpen({ ...next, tab: open.tab });
  };

  const OpenIcon = open ? TABS.find((t) => t.key === open.tab).Icon : null;
  const openList = open ? rows(data, open.tab) : [];
  const openIndex = open ? openList.findIndex((r) => r.id === open.id) : -1;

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
            {items.map((r) => (
              <button
                type="button"
                className={`timeline-item${r.current ? ' is-current' : ''}`}
                key={r.id}
                onClick={() => show(r)}
              >
                <small>{r.kicker}</small>
                <h3>
                  {r.title}
                  <FaArrowRight className="timeline-go" aria-hidden="true" />
                </h3>
                <div className="timeline-date">
                  <span>{r.date}{r.length && <> · {r.length}</>}</span>
                  {r.current && <span className="badge-current">Current</span>}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="about-dialog"
        onClose={() => setOpen(null)}
        onClick={(e) => { if (e.target === dialogRef.current) dialogRef.current.close(); }}
      >
        {open && (
          <>
            <div className="about-dialog-head">
              <span className="about-dialog-icon"><OpenIcon /></span>
              <div>
                <small>{open.kicker}</small>
                <h3>{open.title}</h3>
              </div>
              <button type="button" className="project-dialog-close" aria-label="Close" onClick={() => dialogRef.current.close()}>
                <FaXmark />
              </button>
            </div>

            <div className="about-dialog-body">
              <dl className="about-facts">
                <div><dt>{open.tab === 'certificates' ? 'Date' : 'Dates'}</dt><dd>{open.date.replace('Issued ', '')}</dd></div>
                {open.length && <div><dt>Duration</dt><dd>{open.length}</dd></div>}
                {open.location && <div><dt>Location</dt><dd>{open.location}</dd></div>}
                {open.current && <div><dt>Status</dt><dd><span className="badge-current">Current role</span></dd></div>}
              </dl>

              {open.details && <p className="about-details">{open.details}</p>}

              {open.highlights && open.highlights.length > 0 && (
                <>
                  <h4>Highlights</h4>
                  <ul className="about-highlights">
                    {open.highlights.map((h) => <li key={h}>{h}</li>)}
                  </ul>
                </>
              )}

              {open.skills && open.skills.length > 0 && (
                <div className="project-tags">
                  {open.skills.map((s) => <span key={s}>{s}</span>)}
                </div>
              )}

              {open.url && (
                <a className="pill-btn project-visit" href={open.url} target="_blank" rel="noopener noreferrer">
                  {open.tab === 'certificates' ? 'View credential' : 'Visit website'} <FaArrowUpRightFromSquare />
                </a>
              )}
            </div>

            <div className="about-dialog-nav">
              <button type="button" onClick={() => step(-1)} aria-label="Previous entry">← Previous</button>
              <span>{openIndex + 1} of {openList.length}</span>
              <button type="button" onClick={() => step(1)} aria-label="Next entry">Next →</button>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
};

export default About;
