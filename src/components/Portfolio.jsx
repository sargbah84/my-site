import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FaArrowLeft, FaArrowRight, FaStar, FaXmark, FaArrowUpRightFromSquare } from 'react-icons/fa6';
import ProjectThumb from './ProjectThumb';

// Site screenshots, keyed by file name, bundled and fingerprinted by Vite.
const SHOTS = Object.fromEntries(
  Object.entries(
    import.meta.glob('../img/projects/*.jpg', { eager: true, import: 'default' })
  ).map(([path, url]) => [path.split('/').pop().replace('.jpg', ''), url])
);

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'saas', label: 'SaaS' },
  { key: 'web', label: 'Web App' },
  { key: 'mobile', label: 'Mobile App' },
  { key: 'design', label: 'UI Design' },
];

const GAP = 18;

// A real screenshot when there is one: a framed browser window whose page
// scrolls down on hover. Otherwise the drawn placeholder.
const Thumb = ({ project, fit }) => {
  const src = project.screenshot && SHOTS[project.screenshot];
  if (src) {
    return (
      <div className="shot">
        <div className="shot-bar" aria-hidden="true"><i /><i /><i /></div>
        <div className="shot-view">
          <img src={src} alt={`${project.name} website`} loading="lazy" />
        </div>
      </div>
    );
  }
  return <ProjectThumbFallback project={project} fit={fit} />;
};

const ProjectThumbFallback = ({ project, fit }) => (
  <ProjectThumb
    category={project.category}
    id={project.id}
    title={project.name}
    color={project.color}
    dashboard={project.thumb === 'dashboard'}
    fit={fit}
  />
);

const Portfolio = ({ data }) => {
  const projects = data.projects;
  const [active, setActive] = useState('all');
  const [open, setOpen] = useState(null);
  const [nav, setNav] = useState({ prev: false, next: true, width: 30, offset: 0 });
  const trackRef = useRef(null);
  const dialogRef = useRef(null);

  const visible =
    active === 'all' ? projects : projects.filter((p) => p.category === active);

  // Keeps the arrow states and progress bar in sync with the scroll position.
  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const width = Math.min(100, (el.clientWidth / el.scrollWidth) * 100);
    setNav({
      prev: el.scrollLeft > 2,
      next: el.scrollLeft < max - 2,
      width,
      offset: max > 0 ? (el.scrollLeft / max) * (10000 / width - 100) : 0,
    });
  }, []);

  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [update]);

  useEffect(() => {
    if (trackRef.current) trackRef.current.scrollLeft = 0;
    update();
  }, [active, update]);

  const scroll = (dir) => {
    const el = trackRef.current;
    const card = el.querySelector('.project-card');
    el.scrollBy({ left: dir * ((card ? card.offsetWidth : 280) + GAP), behavior: 'smooth' });
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); scroll(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); scroll(-1); }
  };

  const tilt = (e) => {
    const c = e.currentTarget;
    const r = c.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    c.style.transform = `perspective(700px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
  };

  const openProject = (p) => {
    setOpen(p);
    dialogRef.current.showModal();
  };

  const count = (key) =>
    key === 'all' ? projects.length : projects.filter((p) => p.category === key).length;

  return (
    <section className="portfolio-section position-relative" id="portfolio">
      <span className="deco-ring deco-ring-top" aria-hidden="true" />
      <span className="deco-ring deco-ring-left" aria-hidden="true" />

      <div className="container px-md-0 px-4 position-relative">
        <div className="row align-items-end mb-4 reveal">
          <div className="col-md-5">
            <div className="heading-stack">
              <span className="section-ghost" aria-hidden="true">
                my
                <br />
                portfolio
              </span>
              <h2 className="section-heading">
                <span className="section-mark" aria-hidden="true" />
                portfolio
              </h2>
            </div>
          </div>
          <div className="col-md-7">
            <p className="section-lead mb-0">
              A selection of client, professional and personal work, spanning
              corporate sites, business platforms and smaller experiments.
            </p>
          </div>
        </div>

        <div className="filter-tabs mb-4 reveal" role="tablist" aria-label="Filter projects">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={active === f.key}
              className={`filter-tab${active === f.key ? ' is-active' : ''}`}
              onClick={() => setActive(f.key)}
            >
              {f.label}
              <sup>{count(f.key)}</sup>
            </button>
          ))}
        </div>

        <div className="reveal">
          <div
            className="project-track"
            ref={trackRef}
            onScroll={update}
            onKeyDown={onKeyDown}
            tabIndex={0}
            aria-label="Projects carousel"
          >
            {visible.map((project) => (
              <button
                key={`${active}-${project.id}`}
                type="button"
                className="project-card"
                onMouseMove={tilt}
                onMouseLeave={(e) => { e.currentTarget.style.transform = ''; }}
                onClick={() => openProject(project)}
              >
                {project.featured && (
                  <span className="badge-featured"><FaStar /> Featured</span>
                )}
                <Thumb project={project} />
                <div className="project-card-body">
                  <span className="project-card-type">{project.type}</span>
                  <h5 className="project-card-title">
                    {project.name}
                    <FaArrowRight className="project-card-go" />
                  </h5>
                </div>
              </button>
            ))}
          </div>

          {visible.length === 0 && (
            <p className="text-center text-muted py-4 mb-0">
              No projects in this category yet.
            </p>
          )}

          <div className="carousel-nav">
            <button type="button" aria-label="Previous projects" disabled={!nav.prev} onClick={() => scroll(-1)}>
              <FaArrowLeft />
            </button>
            <div className="carousel-progress">
              <i style={{ width: `${nav.width}%`, transform: `translateX(${nav.offset}%)` }} />
            </div>
            <button type="button" aria-label="Next projects" disabled={!nav.next} onClick={() => scroll(1)}>
              <FaArrowRight />
            </button>
          </div>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="project-dialog"
        onClose={() => setOpen(null)}
        onClick={(e) => { if (e.target === dialogRef.current) dialogRef.current.close(); }}
      >
        {open && (
          <>
            <div
              className="project-dialog-media"
              style={{ background: !open.screenshot && open.thumb === 'dashboard' ? open.color : undefined }}
            >
              <Thumb project={open} fit="meet" />
              <button type="button" className="project-dialog-close" aria-label="Close" onClick={() => dialogRef.current.close()}>
                <FaXmark />
              </button>
            </div>
            <div className="project-dialog-body">
              <small>{open.type}</small>
              <h3>{open.name}</h3>
              <p>{open.details}</p>
              {open.stack && (
                <div className="project-tags">
                  {open.stack.map((t) => <span key={t}>{t}</span>)}
                </div>
              )}
              {open.url && (
                <>
                  <a className="pill-btn project-visit" href={open.url} target="_blank" rel="noopener noreferrer">
                    Visit website <FaArrowUpRightFromSquare />
                  </a>
                  <span className="project-url">{open.url.replace(/^https?:\/\//, '')}</span>
                </>
              )}
            </div>
          </>
        )}
      </dialog>
    </section>
  );
};

export default Portfolio;
