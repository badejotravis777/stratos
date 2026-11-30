import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LuSearch,
  LuHouse,
  LuActivity,
  LuFolderOpen,
  LuBookmark,
  LuLayoutGrid,
  LuFolder,
  LuPalette,
  LuGalleryHorizontalEnd,
  LuQuote,
  LuUserRound,
  LuSettings,
  LuSparkles,
  LuCornerDownLeft,
} from 'react-icons/lu';
import { TOOL_LIBRARY } from '../content';
import { typeMeta, accentFor } from './tools/toolMeta';
import { askGuide } from '../lib/guideBus';
import './CommandPalette.css';

const PAGES = [
  { label: 'Dashboard', to: '/dashboard', icon: LuHouse, keywords: 'home today' },
  { label: 'Growth Plan', to: '/growth-plan', icon: LuActivity, keywords: '30 day plan tasks' },
  { label: 'Niche Toolkit', to: '/niche-toolkit', icon: LuFolderOpen, keywords: 'tools library' },
  { label: 'Saved tools', to: '/niche-toolkit?filter=saved', icon: LuBookmark, keywords: 'bookmarks favourites' },
  { label: 'Categories', to: '/categories', icon: LuLayoutGrid, keywords: 'goals' },
  { label: 'Resources', to: '/Resources', icon: LuFolder, keywords: 'starter kit guides' },
  { label: 'Brand Studio: Brand kit', to: '/brand-studio?tab=brand', icon: LuPalette, keywords: 'colours fonts logo brand board' },
  { label: 'Brand Studio: Carousel maker', to: '/brand-studio?tab=carousel', icon: LuGalleryHorizontalEnd, keywords: 'slides design canva' },
  { label: 'Brand Studio: Quote cards', to: '/brand-studio?tab=quote', icon: LuQuote, keywords: 'quote image post' },
  { label: 'Profile', to: '/profile', icon: LuUserRound, keywords: 'account' },
  { label: 'Settings', to: '/settings', icon: LuSettings, keywords: 'notifications password' },
];

const CommandPalette = ({ open, onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (text) => !q || text.toLowerCase().includes(q);
    const pages = PAGES.filter((p) => match(`${p.label} ${p.keywords}`)).map((p) => ({ ...p, kind: 'Page' }));
    const tools = TOOL_LIBRARY.filter((t) => match(`${t.title} ${t.summary} ${t.category}`))
      .slice(0, q ? 12 : 6)
      .map((t) => ({
        kind: 'Tool',
        label: t.title,
        hint: t.category,
        to: `/tool/${t.slug}`,
        icon: typeMeta(t.type).icon,
        accent: accentFor(t.category),
      }));
    const ask = q ? [{ kind: 'Ask', label: `Ask Stratos Guide: “${query.trim()}”`, icon: LuSparkles, ask: query.trim() }] : [];
    return [...tools, ...pages.slice(0, q ? 6 : 4), ...ask];
  }, [query]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  if (!open) return null;

  const run = (item) => {
    onClose();
    if (item.ask) askGuide(item.ask);
    else navigate(item.to);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault();
      run(results[active]);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div className="cp-backdrop" onMouseDown={onClose} role="presentation">
      <div className="cp" role="dialog" aria-modal="true" aria-label="Search Stratos" onMouseDown={(e) => e.stopPropagation()}>
        <div className="cp-input">
          <LuSearch aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search tools and pages, or ask a question…"
            aria-label="Search"
            aria-controls="cp-results"
            aria-activedescendant={results[active] ? `cp-item-${active}` : undefined}
          />
          <kbd>Esc</kbd>
        </div>
        <ul className="cp-results" id="cp-results" role="listbox" ref={listRef}>
          {results.length === 0 && <li className="cp-empty">Nothing found. Try another word.</li>}
          {results.map((item, i) => {
            const Icon = item.icon;
            return (
              <li
                key={`${item.kind}-${item.label}`}
                id={`cp-item-${i}`}
                data-index={i}
                role="option"
                aria-selected={i === active}
                className={`cp-item${i === active ? ' is-active' : ''}`}
                onMouseEnter={() => setActive(i)}
                onClick={() => run(item)}
              >
                <span className="cp-icon" style={item.accent ? { color: item.accent } : undefined}><Icon aria-hidden="true" /></span>
                <span className="cp-label">{item.label}</span>
                <span className="cp-kind">{item.hint || item.kind}</span>
                {i === active && <LuCornerDownLeft className="cp-enter" aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default CommandPalette;
