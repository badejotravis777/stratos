import React from 'react';
import { Link } from 'react-router-dom';
import { LuBookmark, LuBookmarkCheck, LuClock } from 'react-icons/lu';
import { fillText } from '../../content/format';
import { accentFor, typeMeta, statsLine } from './toolMeta';
import './ToolCard.css';

// Thumbnails read like real posts: fill fields with sample values, drop [brackets].
const sampleValues = (fields = []) =>
  Object.fromEntries(fields.map((f) => [f.key, (f.placeholder || '').replace(/^e\.g\.\s*/i, '')]));

const firstLines = (text, fields, n = 2) =>
  fillText(text || '', sampleValues(fields), fields)
    .replace(/\[([^\]]+)\]/g, '$1')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, n);

/** A designed mini preview of what's inside a tool, by tool type. */
export const ToolThumb = ({ item }) => {
  const accent = accentFor(item.category);
  const fields = item.library?.fields || [];
  const lines = firstLines(item.sample, fields, 2);
  const slides = item.library?.sections.find((s) => s.kind === 'slides')?.items || [];

  switch (item.type) {
    case 'caption':
      return (
        <div className="tt tt-post" style={{ '--accent': accent }} aria-hidden="true">
          <div className="tt-post-head"><i /><span /></div>
          <div className="tt-post-img" />
          <p>{lines[0] || item.title}</p>
        </div>
      );
    case 'script':
      return (
        <div className="tt tt-video" style={{ '--accent': accent }} aria-hidden="true">
          <div className="tt-phone">
            <span className="tt-hook">{(firstLines(slides[0]?.text, fields, 1)[0] || lines[0] || item.title).replace(/^[^"]*"|"$/g, '').slice(0, 60)}</span>
            <i className="tt-play" />
          </div>
        </div>
      );
    case 'template':
      return (
        <div className="tt tt-slides" style={{ '--accent': accent }} aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`tt-slide tt-slide-${i}`}>
              <b>{slides[i]?.title?.split('·')[0]?.trim() || `Slide ${i + 1}`}</b>
              <span /><span />
            </div>
          ))}
        </div>
      );
    case 'calendar':
      return (
        <div className="tt tt-cal" style={{ '--accent': accent }} aria-hidden="true">
          {Array.from({ length: 28 }, (_, i) => (
            <i key={i} className={[1, 3, 5, 8, 10, 12, 15, 17, 19, 22, 24, 26].includes(i) ? 'on' : ''} />
          ))}
        </div>
      );
    case 'prompt':
      return (
        <div className="tt tt-story" style={{ '--accent': accent }} aria-hidden="true">
          <div className="tt-poll">
            <b>{(lines[0] || 'Which one?').split('?')[0].slice(0, 32)}?</b>
            <div><span>Yes 😍</span><span>No 🙈</span></div>
          </div>
        </div>
      );
    case 'guide':
    default:
      return (
        <div className="tt tt-doc" style={{ '--accent': accent }} aria-hidden="true">
          <b />
          {(item.library?.sections || []).slice(0, 4).map((s) => (
            <div key={s.id} className="tt-doc-row"><i />{s.title}</div>
          ))}
          {!item.library && <><span /><span /><span /></>}
        </div>
      );
  }
};

const ToolCard = ({ item, saved = false, onToggleSave, state, compact = false }) => {
  const accent = accentFor(item.category);
  const { label, icon: TypeIcon } = typeMeta(item.type);
  const stats = statsLine(item);

  return (
    <article className={`tc${compact ? ' tc--compact' : ''}`} style={{ '--accent': accent }}>
      <div className="tc-thumb">
        <ToolThumb item={item} />
        {item.badge && <span className="tc-badge">{item.badge}</span>}
      </div>
      <div className="tc-body">
        <span className="tc-kind">
          <TypeIcon aria-hidden="true" /> {item.category} · {label}
        </span>
        <h3 className="tc-title">
          <Link to={item.href} state={state} className="tc-link">{item.title}</Link>
        </h3>
        {!compact && <p className="tc-desc">{item.description}</p>}
        {stats && (
          <p className="tc-stats">
            <LuClock aria-hidden="true" /> {stats}
          </p>
        )}
      </div>
      {onToggleSave && (
        <button
          type="button"
          className={`tc-save${saved ? ' is-saved' : ''}`}
          onClick={() => onToggleSave(item.key)}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${item.title} from saved` : `Save ${item.title}`}
          title={saved ? 'Saved' : 'Save for later'}
        >
          {saved ? <LuBookmarkCheck /> : <LuBookmark />}
        </button>
      )}
    </article>
  );
};

export default ToolCard;
