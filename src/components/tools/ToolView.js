import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LuCopy,
  LuCheck,
  LuBookmark,
  LuBookmarkCheck,
  LuPencilLine,
  LuLightbulb,
  LuLock,
  LuClock,
  LuGauge,
  LuSmartphone,
  LuChevronDown,
  LuWandSparkles,
  LuTarget,
  LuCircleCheck,
} from 'react-icons/lu';
import RichText from './RichText';
import { fillText, toolToText } from '../../content/format';
import { accentFor, typeMeta } from './toolMeta';
import useLocalState from '../../hooks/useLocalState';
import './ToolView.css';

export const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }
};

const useFlash = () => {
  const [on, setOn] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const flash = () => {
    setOn(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOn(false), 1600);
  };
  return [on, flash];
};

// ---------------------------------------------------------------------------
// Section renderers

const CopyCard = ({ item, values, fields }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [copied, flash] = useFlash();
  const filled = fillText(item.text, values, fields);

  const copy = async () => {
    if (await copyText(editing ? draft : filled)) flash();
  };

  return (
    <div className={`tv-copy${editing ? ' is-editing' : ''}`}>
      {item.label && <span className="tv-copy-label">{item.label}</span>}
      {editing ? (
        <textarea
          className="tv-copy-edit"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={Math.min(14, draft.split('\n').length + 1)}
          aria-label={`Edit ${item.label || 'text'}`}
          autoFocus
        />
      ) : (
        <p className="tv-copy-text">
          <RichText text={item.text} values={values} fields={fields} />
        </p>
      )}
      <div className="tv-copy-actions">
        <button
          type="button"
          className="tv-mini-btn"
          onClick={() => {
            if (!editing) setDraft(filled);
            setEditing((v) => !v);
          }}
        >
          {editing ? 'Done' : <><LuPencilLine aria-hidden="true" /> Edit</>}
        </button>
        <button type="button" className={`tv-mini-btn tv-mini-btn--accent${copied ? ' is-done' : ''}`} onClick={copy}>
          {copied ? <><LuCheck aria-hidden="true" /> Copied</> : <><LuCopy aria-hidden="true" /> Copy</>}
        </button>
      </div>
    </div>
  );
};

const Steps = ({ section, values, fields, done = [], onToggle }) => (
  <ol className="tv-steps">
    {section.items.map((raw, i) => {
      const step = typeof raw === 'string' ? { title: raw } : raw;
      const isDone = done.includes(i);
      return (
        <li key={i} className={isDone ? 'is-done' : ''}>
          <button
            type="button"
            className="tv-step-check"
            onClick={() => onToggle(i)}
            aria-pressed={isDone}
            aria-label={`Mark step ${i + 1} ${isDone ? 'not done' : 'done'}`}
          >
            {isDone ? <LuCheck aria-hidden="true" /> : i + 1}
          </button>
          <div>
            <strong><RichText text={step.title} values={values} fields={fields} /></strong>
            {step.text && <p><RichText text={step.text} values={values} fields={fields} /></p>}
          </div>
        </li>
      );
    })}
  </ol>
);

const Slides = ({ section, values, fields }) => (
  <div className="tv-slides" role="list">
    {section.items.map((slide, i) => (
      <div className="tv-slide" role="listitem" key={i}>
        <span className="tv-slide-num">{String(i + 1).padStart(2, '0')}</span>
        <strong><RichText text={slide.title} values={values} fields={fields} /></strong>
        <p><RichText text={slide.text} values={values} fields={fields} /></p>
      </div>
    ))}
  </div>
);

const Table = ({ section, values, fields }) => (
  <div className="tv-table-wrap">
    <table className="tv-table">
      <thead>
        <tr>{section.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
      </thead>
      <tbody>
        {section.rows.map((row, r) => (
          <tr key={r}>
            {row.map((cell, c) => (
              <td key={c} data-label={section.columns[c]}>
                <RichText text={cell} values={values} fields={fields} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const SectionBody = ({ section, values, fields, stepsDone, onToggleStep }) => {
  switch (section.kind) {
    case 'copy':
      return (
        <div className="tv-copy-grid">
          {section.items.map((item, i) => <CopyCard key={i} item={item} values={values} fields={fields} />)}
        </div>
      );
    case 'steps':
      return <Steps section={section} values={values} fields={fields} done={stepsDone} onToggle={onToggleStep} />;
    case 'slides':
      return <Slides section={section} values={values} fields={fields} />;
    case 'table':
      return <Table section={section} values={values} fields={fields} />;
    case 'text':
      return (
        <div className="tv-text">
          {section.body.split('\n\n').map((para, i) => (
            <p key={i}><RichText text={para} values={values} fields={fields} /></p>
          ))}
        </div>
      );
    case 'tips':
      return (
        <ul className="tv-tips">
          {section.items.map((tip, i) => (
            <li key={i}><LuLightbulb aria-hidden="true" /><span><RichText text={tip} values={values} fields={fields} /></span></li>
          ))}
        </ul>
      );
    case 'list':
    default:
      return (
        <ul className="tv-list">
          {section.items.map((item, i) => (
            <li key={i}><LuCircleCheck aria-hidden="true" /><span><RichText text={item} values={values} fields={fields} /></span></li>
          ))}
        </ul>
      );
  }
};

// ---------------------------------------------------------------------------

/**
 * The full tool experience. Used inside the app (ToolDetail) and on the
 * public toolkit pages. `locked` shows a preview of the first sections only.
 */
const ToolView = ({
  tool,
  toolKey,
  values,
  onFieldChange,
  onResetFields,
  saved,
  onToggleSave,
  actions,
  heroNote,
  locked = false,
  lockedCta = null,
  previewSections = 2,
  children,
}) => {
  const accent = accentFor(tool.category);
  const { label: typeLabel, icon: TypeIcon } = typeMeta(tool.type);
  const fields = tool.fields || [];
  const [personalOpen, setPersonalOpen] = useState(true);
  const [activeId, setActiveId] = useState(tool.sections[0]?.id);
  const [steps, setSteps] = useLocalState(`stratos-steps:${toolKey}`, {});
  const [copiedAll, flashAll] = useFlash();
  const sectionRefs = useRef({});

  const visibleSections = locked ? tool.sections.slice(0, previewSections) : tool.sections;
  const hiddenSections = locked ? tool.sections.slice(previewSections) : [];
  const filledCount = fields.filter((f) => (values[f.key] || '').trim()).length;

  const counts = useMemo(() => {
    const sum = (kind) => tool.sections.filter((s) => s.kind === kind).reduce((n, s) => n + s.items.length, 0);
    return [
      { label: 'Ready to copy', value: sum('copy') },
      { label: 'Slides & shots', value: sum('slides') },
      { label: 'Steps', value: sum('steps') },
      { label: 'Sections', value: tool.sections.length },
    ].filter((c) => c.value > 0).slice(0, 3);
  }, [tool]);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.dataset.section);
      },
      { rootMargin: '-15% 0px -70% 0px' }
    );
    Object.values(sectionRefs.current).forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [tool, locked]);

  const jumpTo = (id) => {
    setActiveId(id);
    sectionRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleStep = (sectionId, index) =>
    setSteps((prev) => {
      const current = (prev && prev[sectionId]) || [];
      const next = current.includes(index) ? current.filter((i) => i !== index) : [...current, index];
      return { ...(prev || {}), [sectionId]: next };
    });

  const copyAll = async () => {
    if (await copyText(toolToText(tool, values))) flashAll();
  };

  return (
    <div className="tv" style={{ '--accent': accent }}>
      {/* Hero */}
      <header className="tv-hero">
        <div className="tv-hero-main">
          <span className="tv-kicker">
            <TypeIcon aria-hidden="true" /> {tool.category} · {typeLabel}
            {tool.badge && <em>{tool.badge}</em>}
          </span>
          <h1 className="tv-title">{tool.title}</h1>
          <p className="tv-summary">{tool.summary}</p>
          {tool.outcome && (
            <p className="tv-outcome"><LuTarget aria-hidden="true" /> {tool.outcome}</p>
          )}
          <ul className="tv-meta">
            {tool.minutes && <li><LuClock aria-hidden="true" /> {tool.minutes} min</li>}
            {tool.level && <li><LuGauge aria-hidden="true" /> {tool.level}</li>}
            {tool.platforms?.length > 0 && <li><LuSmartphone aria-hidden="true" /> {tool.platforms.slice(0, 3).join(', ')}</li>}
          </ul>
          <div className="tv-actions">
            {!locked && (
              <button type="button" className="tv-btn tv-btn--primary" onClick={copyAll}>
                {copiedAll ? <><LuCheck aria-hidden="true" /> Copied everything</> : <><LuCopy aria-hidden="true" /> Copy everything</>}
              </button>
            )}
            {onToggleSave && (
              <button type="button" className={`tv-btn${saved ? ' is-saved' : ''}`} onClick={onToggleSave} aria-pressed={saved}>
                {saved ? <><LuBookmarkCheck aria-hidden="true" /> Saved</> : <><LuBookmark aria-hidden="true" /> Save</>}
              </button>
            )}
            {actions}
          </div>
        </div>
        <aside className="tv-hero-side" aria-label="What’s inside">
          {counts.map((c) => (
            <div className="tv-stat" key={c.label}>
              <strong>{c.value}</strong>
              <span>{c.label}</span>
            </div>
          ))}
          {heroNote}
        </aside>
      </header>

      {/* Personalise */}
      {fields.length > 0 && onFieldChange && (
        <section className="tv-personal" aria-label="Personalise this tool">
          <button
            type="button"
            className="tv-personal-head"
            onClick={() => setPersonalOpen((v) => !v)}
            aria-expanded={personalOpen}
          >
            <span className="tv-personal-icon"><LuWandSparkles aria-hidden="true" /></span>
            <span className="tv-personal-title">
              <strong>Make it yours</strong>
              <span>{filledCount} of {fields.length} details filled · everything below updates as you type</span>
            </span>
            <LuChevronDown className="tv-personal-chevron" aria-hidden="true" />
          </button>
          {personalOpen && (
            <div className="tv-personal-body">
              <div className="tv-personal-grid">
                {fields.map((f) => (
                  <label key={f.key} className="tv-field">
                    <span>{f.label}</span>
                    <input
                      type="text"
                      value={values[f.key] || ''}
                      placeholder={f.placeholder}
                      onChange={(e) => onFieldChange(f.key, e.target.value)}
                    />
                  </label>
                ))}
              </div>
              <p className="tv-personal-note">
                Saved on this device and shared across all your tools.{' '}
                {onResetFields && <button type="button" onClick={onResetFields}>Clear details</button>}
              </p>
            </div>
          )}
        </section>
      )}

      {/* Section nav */}
      <nav className="tv-nav" aria-label="Sections">
        {tool.sections.map((s, i) => {
          const isHidden = locked && i >= previewSections;
          return (
            <button
              type="button"
              key={s.id}
              className={`tv-nav-chip${activeId === s.id ? ' is-active' : ''}`}
              onClick={() => (isHidden ? jumpTo('locked') : jumpTo(s.id))}
            >
              {isHidden && <LuLock aria-hidden="true" />}
              {s.title}
            </button>
          );
        })}
      </nav>

      {/* Sections */}
      <div className="tv-sections">
        {visibleSections.map((section) => (
          <section
            key={section.id}
            className={`tv-section tv-section--${section.kind}`}
            data-section={section.id}
            ref={(el) => { sectionRefs.current[section.id] = el; }}
            aria-labelledby={`tv-${section.id}`}
          >
            <div className="tv-section-head">
              <h2 id={`tv-${section.id}`}>{section.title}</h2>
              {section.kind === 'steps' && (
                <span className="tv-progress">
                  {(steps?.[section.id] || []).length}/{section.items.length} done
                </span>
              )}
            </div>
            {section.intro && (
              <p className="tv-section-intro"><RichText text={section.intro} values={values} fields={fields} /></p>
            )}
            <SectionBody
              section={section}
              values={values}
              fields={fields}
              stepsDone={steps?.[section.id] || []}
              onToggleStep={(i) => toggleStep(section.id, i)}
            />
          </section>
        ))}

        {locked && hiddenSections.length > 0 && (
          <section
            className="tv-locked"
            data-section="locked"
            ref={(el) => { sectionRefs.current.locked = el; }}
          >
            <div className="tv-locked-icon"><LuLock aria-hidden="true" /></div>
            <h2>{hiddenSections.length} more section{hiddenSections.length === 1 ? '' : 's'} inside</h2>
            <ul>
              {hiddenSections.map((s) => <li key={s.id}>{s.title}</li>)}
            </ul>
            {lockedCta}
          </section>
        )}
      </div>

      {children}
    </div>
  );
};

export default ToolView;
