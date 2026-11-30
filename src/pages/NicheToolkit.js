import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LuSearch, LuX, LuBookmark } from 'react-icons/lu';
import './NicheToolkit.css';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import ChatSidebar from '../components/ChatSidebar';
import ToolCard from '../components/tools/ToolCard';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { getGoal, toolMatchesGoal } from '../lib/goals';
import { buildCatalog } from '../lib/catalog';
import { CATEGORIES } from '../content';
import useSavedTools from '../hooks/useSavedTools';

const SAVED = 'Saved';

const NicheToolkit = () => {
  const { profile } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeGoal = getGoal(searchParams.get('goal'));
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [dbTools, setDbTools] = useState([]);
  const [recentIds, setRecentIds] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState(searchParams.get('filter') === 'saved' ? SAVED : 'All');
  const { saved, isSaved, toggle } = useSavedTools();

  const nicheId = profile?.niche_id;
  const userId = profile?.id;
  const nicheName = profile?.niches?.name || 'Fashion';

  useEffect(() => {
    if (!nicheId || !userId) return;
    const load = async () => {
      const { data: toolRows } = await supabase
        .from('tools')
        .select('id, title, description, type, category, content_text')
        .eq('niche_id', nicheId);
      setDbTools(toolRows || []);

      const { data: usageRows } = await supabase
        .from('user_tool_usage')
        .select('used_at, tool_id')
        .eq('user_id', userId)
        .order('used_at', { ascending: false })
        .limit(20);
      setRecentIds([...new Set((usageRows || []).map((r) => r.tool_id))].slice(0, 4));
    };
    load();
  }, [nicheId, userId]);

  const catalog = useMemo(() => buildCatalog(dbTools, nicheName), [dbTools, nicheName]);
  const recent = recentIds.map((id) => catalog.find((i) => i.id === id)).filter(Boolean);

  const term = searchTerm.trim().toLowerCase();
  const filtered = catalog.filter((item) => {
    if (activeGoal && !toolMatchesGoal(item, activeGoal)) return false;
    if (filter === SAVED && !saved.includes(item.key)) return false;
    if (filter !== 'All' && filter !== SAVED && item.category !== filter) return false;
    if (!term) return true;
    return `${item.title} ${item.description} ${item.category}`.toLowerCase().includes(term);
  });

  const browsing = !activeGoal && !term && filter === 'All';
  const cardState = activeGoal ? { source: 'categories_browse', goal: activeGoal.id } : undefined;

  const clearGoal = () => {
    searchParams.delete('goal');
    setSearchParams(searchParams, { replace: true });
  };

  const renderGrid = (items) => (
    <div className="nt-grid">
      {items.map((item) => (
        <ToolCard key={item.key} item={item} saved={isSaved(item.key)} onToggleSave={toggle} state={cardState} />
      ))}
    </div>
  );

  return (
    <div className="layout-container">
      <Sidebar />

      <main className="main-content">
        <TopBar title="Niche Toolkit" niche={nicheName} isChatOpen={isChatOpen} onToggleChat={() => setIsChatOpen(!isChatOpen)} />

        <div className="main-content-inner">
          <section className="nt">
            <header className="nt-head">
              <div>
                <h1>Your {nicheName} toolkit</h1>
                <p>{catalog.length} professional tools · captions, scripts, templates, strategy and business. All free during early access.</p>
              </div>
            </header>

            <div className="nt-search">
              <LuSearch aria-hidden="true" />
              <input
                type="search"
                placeholder="Search tools: captions, hooks, rate card, launch…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search tools"
              />
              {searchTerm && (
                <button type="button" onClick={() => setSearchTerm('')} aria-label="Clear search"><LuX /></button>
              )}
            </div>

            <div className="nt-filters" role="tablist" aria-label="Filter tools">
              {['All', ...CATEGORIES, SAVED].map((f) => (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={filter === f}
                  className={`nt-filter${filter === f ? ' is-active' : ''}`}
                  onClick={() => setFilter(f)}
                >
                  {f === SAVED && <LuBookmark aria-hidden="true" />}
                  {f}
                  <span>
                    {f === 'All'
                      ? catalog.length
                      : f === SAVED
                      ? catalog.filter((i) => saved.includes(i.key)).length
                      : catalog.filter((i) => i.category === f).length}
                  </span>
                </button>
              ))}
            </div>

            {activeGoal && (
              <div className="toolkit-goal-filter">
                <div>
                  <span className="toolkit-goal-label">Showing tools for</span>
                  <strong>{activeGoal.title}</strong>
                </div>
                <button type="button" onClick={clearGoal} aria-label="Clear goal filter">
                  <LuX aria-hidden="true" /> Show all tools
                </button>
              </div>
            )}

            {browsing ? (
              <>
                {recent.length > 0 && (
                  <div className="nt-group">
                    <h2>Recently used</h2>
                    {renderGrid(recent)}
                  </div>
                )}
                {CATEGORIES.map((cat) => {
                  const items = catalog.filter((i) => i.category === cat);
                  if (!items.length) return null;
                  return (
                    <div className="nt-group" key={cat}>
                      <h2>{cat} <span>{items.length}</span></h2>
                      {renderGrid(items)}
                    </div>
                  );
                })}
              </>
            ) : filtered.length > 0 ? (
              <div className="nt-group">
                <h2>
                  {filter === SAVED && !term ? 'Saved tools' : `${filtered.length} tool${filtered.length === 1 ? '' : 's'}`}
                </h2>
                {renderGrid(filtered)}
              </div>
            ) : (
              <div className="nt-empty">
                {filter === SAVED && !term ? (
                  <>
                    <h2>No saved tools yet</h2>
                    <p>Tap the bookmark on any tool to keep it here.</p>
                  </>
                ) : (
                  <>
                    <h2>No tools match that</h2>
                    <p>
                      {activeGoal
                        ? `No ${nicheName} tools for this goal yet. We’re adding more every week.`
                        : 'Try a different word, or ask Stratos Guide what you need.'}
                    </p>
                  </>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      <ChatSidebar
        isOpen={isChatOpen}
        welcomeMessage={`Hey ${profile?.first_name || 'there'}! Looking for something specific in your ${nicheName} toolkit? Just ask.`}
        prompts={['Write caption', 'Content ideas', 'What to post', 'DM script']}
        specialist={`${nicheName} Specialist`}
      />
    </div>
  );
};

export default NicheToolkit;
