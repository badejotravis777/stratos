import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LuSearch, LuX, LuArrowRight, LuGift } from 'react-icons/lu';
import '../components/landing/landing.css';
import './PublicToolkit.css';
import LandingNav from '../components/landing/LandingNav';
import LandingFooter from '../components/landing/LandingFooter';
import ToolCard from '../components/tools/ToolCard';
import { TOOL_LIBRARY, CATEGORIES } from '../content';
import { toCatalogItem, sortCatalog } from '../lib/catalog';

const FREE = 'Free to try';

export const publicItem = (lib) => ({
  ...toCatalogItem(lib),
  href: `/toolkit/${lib.slug}`,
  badge: lib.free ? 'Free' : lib.badge,
});

const PublicToolkit = () => {
  const [term, setTerm] = useState('');
  const [filter, setFilter] = useState('All');
  const topRef = useRef(null);

  useEffect(() => {
    document.title = 'The Stratos Toolkit – 25 professional tools for African creators';
    window.scrollTo(0, 0);
  }, []);

  const items = useMemo(() => sortCatalog(TOOL_LIBRARY.map(publicItem)), []);
  const freeCount = items.filter((i) => i.free).length;

  const q = term.trim().toLowerCase();
  const filtered = items.filter((i) => {
    if (filter === FREE && !i.free) return false;
    if (filter !== 'All' && filter !== FREE && i.category !== filter) return false;
    return !q || `${i.title} ${i.description} ${i.category}`.toLowerCase().includes(q);
  });

  return (
    <div className="lp pt-root">
      <LandingNav />
      <main className="pt-page" ref={topRef}>
        <section className="pt-hero lp-on-dark">
          <div className="lp-container">
            <span className="lp-eyebrow"><span className="lp-eyebrow-dot" /> The Stratos toolkit</span>
            <h1 className="pt-title">
              {items.length} professional tools. <span className="lp-accent">Built for African creators.</span>
            </h1>
            <p className="pt-sub">
              Captions, hooks, scripts, carousel templates, strategy and business tools, written by marketers who
              grow brands every day. {freeCount} are free to use right now, no sign-up needed.
            </p>

            <div className="pt-controls">
              <div className="pt-search">
                <LuSearch aria-hidden="true" />
                <input
                  type="search"
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  placeholder="Search: captions, hooks, rate card, WhatsApp…"
                  aria-label="Search tools"
                />
                {term && <button type="button" onClick={() => setTerm('')} aria-label="Clear search"><LuX /></button>}
              </div>
              <div className="pt-filters" role="tablist" aria-label="Filter tools">
                {['All', FREE, ...CATEGORIES].map((f) => (
                  <button
                    key={f}
                    type="button"
                    role="tab"
                    aria-selected={filter === f}
                    className={`pt-filter${filter === f ? ' is-active' : ''}`}
                    onClick={() => setFilter(f)}
                  >
                    {f === FREE && <LuGift aria-hidden="true" />}
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="pt-body">
          <div className="lp-container">
            {filtered.length ? (
              <div className="pt-grid">
                {filtered.map((item) => <ToolCard key={item.key} item={item} />)}
              </div>
            ) : (
              <p className="pt-empty">No tools match “{term}”. Try another word.</p>
            )}

            <div className="pt-cta">
              <div>
                <h2>Get the full toolkit, plus a 30-day growth plan</h2>
                <p>Join the waitlist for early access and founding-member pricing.</p>
              </div>
              <Link to="/waitlist" className="lp-btn lp-btn--primary">
                Join the waitlist <LuArrowRight className="lp-btn-arrow" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <LandingFooter />
    </div>
  );
};

export default PublicToolkit;
