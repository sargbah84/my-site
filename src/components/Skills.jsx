import React, { useState } from 'react';

const GROUPS = [
  { key: 'all', label: 'All' },
  { key: 'frontend', label: 'Frontend' },
  { key: 'backend', label: 'Backend' },
  { key: 'cms', label: 'CMS' },
  { key: 'workflow', label: 'Workflow' },
];

const Skills = ({ data }) => {
  const [group, setGroup] = useState('all');

  return (
    <section className="skills-section" id="skills">
      <div className="container px-md-0 px-4 reveal">
        <h3 className="skills-title">Coding Skills</h3>
        <div className="skill-filters">
          {GROUPS.map((g) => (
            <button
              key={g.key}
              type="button"
              className={group === g.key ? 'is-active' : ''}
              onClick={() => setGroup(g.key)}
            >
              {g.label}
            </button>
          ))}
        </div>
        <ul className="skill-chips">
          {data.skills.map((s) => (
            <li
              key={s.id}
              className={group !== 'all' && s.group !== group ? 'is-dim' : ''}
            >
              {s.name}
            </li>
          ))}
        </ul>
      </div>
      <svg className="skills-wave" viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 70 C360 0 1080 0 1440 70 Z" />
      </svg>
    </section>
  );
};

export default Skills;
