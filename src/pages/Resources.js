import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { LuChevronRight, LuMessagesSquare } from 'react-icons/lu';
import './Resources.css';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import ChatSidebar from '../components/ChatSidebar';
import { ToolTypeIcon } from '../components/ToolTypeIcon';
import { accentFor, statsLine } from '../components/tools/toolMeta';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { fetchStarterKit } from '../lib/starterKit';
import { buildCatalog } from '../lib/catalog';
import { CATEGORIES } from '../content';
import { COMMUNITY_LINK } from '../lib/contact';

const KIT_TAB = 'Starter Kit';

const Resources = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [dbTools, setDbTools] = useState([]);
  const [activeTab, setActiveTab] = useState('All');
  const [starterKit, setStarterKit] = useState([]);
  const listRef = useRef(null);

  const nicheId = profile?.niche_id;
  const nicheName = profile?.niches?.name || 'Fashion';

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (nicheId) {
        const { data } = await supabase
          .from('tools')
          .select('id, title, description, type, category, content_text')
          .eq('niche_id', nicheId);
        if (!cancelled) setDbTools(data || []);
      }
      const kit = await fetchStarterKit(nicheId, nicheName);
      if (!cancelled) setStarterKit(kit);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [nicheId, nicheName]);

  const catalog = useMemo(() => buildCatalog(dbTools, nicheName), [dbTools, nicheName]);

  // Starter kit items, swapped for their database-backed versions when we have them.
  const kitItems = starterKit.map((k) => catalog.find((c) => c.key === k.key) || k);

  const tabs = ['All', ...(kitItems.length ? [KIT_TAB] : []), ...CATEGORIES];
  const list = activeTab === 'All' ? catalog : activeTab === KIT_TAB ? kitItems : catalog.filter((t) => t.category === activeTab);

  const openStarterKit = () => {
    setActiveTab(KIT_TAB);
    requestAnimationFrame(() => listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  return (
    <div className="layout-container">
      <Sidebar />

      <main className="main-content">
        <TopBar title="Resources" niche={nicheName} isChatOpen={isChatOpen} onToggleChat={() => setIsChatOpen(!isChatOpen)} />

        <div className="main-content-inner">
          <section className="resources-page">
            <div className="resources-section-header">
              <h2>Resources</h2>
              <p className="resources-subtext">Guides, templates and scripts, everything in one place.</p>
            </div>

            <div className="pinned-kit-banner">
              <span className="pinned-label">PINNED · START HERE</span>
              <h3>{nicheName} Creator Starter Kit</h3>
              <p>
                The {kitItems.length || ''} tools that set up your first 7 days: your bio, content pillars, your first
                carousel, Story prompts and a WhatsApp Business setup.
              </p>
              <button className="get-kit-btn" onClick={openStarterKit} disabled={!kitItems.length}>
                Get the Kit
              </button>
            </div>

            <div className="resource-tabs" ref={listRef} role="tablist" aria-label="Filter resources">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={activeTab === tab}
                  className={`resource-tab ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="resources-list">
              {list.length === 0 ? (
                <p className="resources-empty-note">No resources in this category yet.</p>
              ) : (
                list.map((item) => (
                  <button
                    type="button"
                    className="resource-row"
                    key={item.key}
                    onClick={() => navigate(item.href)}
                    style={{ '--accent': accentFor(item.category) }}
                  >
                    <div className="resource-row-icon"><ToolTypeIcon type={item.type} /></div>
                    <div className="resource-row-text">
                      <h5>
                        {item.title}
                        {item.badge && <span className="resource-badge">{item.badge}</span>}
                      </h5>
                      <p>{item.description}</p>
                      {statsLine(item) && <span className="resource-meta">{item.category} · {statsLine(item)}</span>}
                    </div>
                    <LuChevronRight className="resource-row-arrow" aria-hidden="true" />
                  </button>
                ))
              )}
            </div>

            <div className="community-row">
              <div className="community-row-left">
                <div className="community-icon"><LuMessagesSquare aria-hidden="true" /></div>
                <div>
                  <h5>Join the creator community</h5>
                  <p>Live tips, early access and wins, on WhatsApp.</p>
                </div>
              </div>
              <a className="join-now-btn" href={COMMUNITY_LINK} target="_blank" rel="noopener noreferrer">Join Now</a>
            </div>
          </section>
        </div>
      </main>

      <ChatSidebar
        isOpen={isChatOpen}
        welcomeMessage={`Hey ${profile?.first_name || 'there'}! Looking for something specific? I can point you to the best guides or templates for your ${nicheName} plan.`}
        prompts={['Find pitch decks', 'Growth guides', 'Content planners', 'Video hooks']}
        specialist={`${nicheName} Specialist`}
      />
    </div>
  );
};

export default Resources;
