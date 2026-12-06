import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FaArrowLeft, FaArrowRight, FaArrowUpRightFromSquare, FaLayerGroup, FaCode,
  FaCalculator, FaImage, FaTags, FaEnvelopeOpenText, FaBolt, FaGaugeHigh,
  FaRulerHorizontal, FaRecycle, FaLinkSlash, FaCropSimple, FaYoutube,
  FaShareNodes, FaQrcode, FaChartLine, FaRobot, FaStar, FaWrench,
} from 'react-icons/fa6';

const PLATFORMS = {
  postigniter: { label: 'Postigniter', topic: 'Social media', url: 'https://postigniter.com/tools' },
  seojama: { label: 'SeoJama', topic: 'SEO', url: 'https://seojama.com/tools' },
  terra: { label: 'Terra Market Group', topic: 'Marketing', url: 'https://www.terramarketgroup.com/tools' },
};

const ICONS = {
  layers: FaLayerGroup, code: FaCode, calc: FaCalculator, image: FaImage,
  tags: FaTags, mail: FaEnvelopeOpenText, bolt: FaBolt, gauge: FaGaugeHigh,
  ruler: FaRulerHorizontal, recycle: FaRecycle, link: FaLinkSlash,
  crop: FaCropSimple, youtube: FaYoutube, share: FaShareNodes, qr: FaQrcode,
  chart: FaChartLine, robot: FaRobot, star: FaStar,
};

const GAP = 18;

const FreeTools = ({ data }) => {
  const tools = data.freeTools || [];
  const [active, setActive] = useState('all');
  const [nav, setNav] = useState({ prev: false, next: true, width: 30, offset: 0 });
  const trackRef = useRef(null);

  const visible = active === 'all' ? tools : tools.filter((t) => t.platform === active);
  const count = (key) => (key === 'all' ? tools.length : tools.filter((t) => t.platform === key).length);

  // Same arrow and progress-bar sync as the portfolio carousel.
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
    const card = el.querySelector('.free-tool-card');
    el.scrollBy({ left: dir * ((card ? card.offsetWidth : 280) + GAP), behavior: 'smooth' });
  };

  const onKeyDown = (e) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); scroll(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); scroll(-1); }
  };

  if (!tools.length) return null;

  return (
    <section className="free-tools-section position-relative" id="free-tools">
      <span className="deco-ring deco-ring-left" aria-hidden="true" />

      <div className="container px-md-0 px-4 position-relative">
        <div className="row align-items-end mb-4 reveal">
          <div className="col-md-5">
            <div className="heading-stack">
              <span className="section-ghost" aria-hidden="true">
                free
                <br />
                tools
              </span>
              <h2 className="section-heading">
                <span className="section-mark" aria-hidden="true" />
                free tools
              </h2>
            </div>
          </div>
          <div className="col-md-7">
            <p className="section-lead mb-0">
              Handy, no-signup tools for social media, SEO and marketing, picked
              from platforms I build and work with.
            </p>
          </div>
        </div>

        <div className="filter-tabs mb-4 reveal" role="tablist" aria-label="Filter tools by platform">
          {['all', ...Object.keys(PLATFORMS)].map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active === key}
              className={`filter-tab${active === key ? ' is-active' : ''}`}
              onClick={() => setActive(key)}
            >
              {key === 'all' ? 'All' : PLATFORMS[key].label}
              <sup>{count(key)}</sup>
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
            aria-label="Free tools carousel"
          >
            {visible.map((tool) => {
              const Icon = ICONS[tool.icon] || FaWrench;
              const platform = PLATFORMS[tool.platform];
              return (
                <a
                  key={`${active}-${tool.id}`}
                  className={`free-tool-card is-${tool.platform}`}
                  href={tool.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <div className="free-tool-top">
                    <span className="free-tool-icon" aria-hidden="true"><Icon /></span>
                    <span className="free-tool-badge">Free</span>
                  </div>
                  <span className="project-card-type">{platform.label} · {platform.topic}</span>
                  <h5 className="project-card-title">{tool.name}</h5>
                  <p className="free-tool-desc">{tool.desc}</p>
                  <span className="free-tool-go">
                    Try it <FaArrowUpRightFromSquare />
                  </span>
                </a>
              );
            })}
          </div>

          <div className="carousel-nav">
            <button type="button" aria-label="Previous tools" disabled={!nav.prev} onClick={() => scroll(-1)}>
              <FaArrowLeft />
            </button>
            <div className="carousel-progress">
              <i style={{ width: `${nav.width}%`, transform: `translateX(${nav.offset}%)` }} />
            </div>
            <button type="button" aria-label="Next tools" disabled={!nav.next} onClick={() => scroll(1)}>
              <FaArrowRight />
            </button>
          </div>

          <p className="free-tools-more">
            More free tools at{' '}
            {Object.values(PLATFORMS).map((p, i, arr) => (
              <React.Fragment key={p.url}>
                <a href={p.url} target="_blank" rel="noopener noreferrer">{p.label}</a>
                {i < arr.length - 2 ? ', ' : i === arr.length - 2 ? ' and ' : '.'}
              </React.Fragment>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
};

export default FreeTools;
