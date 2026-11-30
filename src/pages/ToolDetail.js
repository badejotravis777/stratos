import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { LuArrowLeft, LuSparkles, LuPalette, LuDownload, LuExternalLink, LuCalendarCheck } from 'react-icons/lu';
import './ToolDetail.css';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import ChatSidebar from '../components/ChatSidebar';
import ToolView from '../components/tools/ToolView';
import ToolCard from '../components/tools/ToolCard';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { getLibraryTool, matchLibraryTool, getPlan } from '../content';
import { buildCatalog } from '../lib/catalog';
import { askGuide } from '../lib/guideBus';
import usePersonalFields from '../hooks/usePersonalFields';
import useSavedTools from '../hooks/useSavedTools';

const STUDIO_LABEL = { carousel: 'Carousel maker', quote: 'Quote card maker', brand: 'Brand kit' };

/** Turns an older plain-text database tool into the same shape as library tools. */
const legacyTool = (row) => {
  const blocks = (row.content_text || '')
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  const items = blocks.map((block) => {
    const lines = block.split('\n');
    const first = lines[0].trim();
    const isLabel = /:$/.test(first) && lines.length > 1;
    return isLabel ? { label: first.replace(/:$/, ''), text: lines.slice(1).join('\n') } : { text: block };
  });
  return {
    slug: null,
    title: row.title,
    category: row.category || 'Content',
    type: row.type || 'guide',
    summary: row.description || '',
    fields: [],
    sections: items.length
      ? [{ id: 'inside', title: 'What’s inside', kind: 'copy', items }]
      : [{ id: 'inside', title: 'What’s inside', kind: 'text', body: row.description || 'This tool is being updated.' }],
  };
};

const ToolDetail = () => {
  const { toolId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const usageSource = location.state?.source || 'tool_detail';
  const { profile } = useAuth();
  const { values, setValue, reset } = usePersonalFields(profile);
  const { isSaved, toggle } = useSavedTools();

  const [isChatOpen, setIsChatOpen] = useState(true);
  const [row, setRow] = useState(null);
  const [nicheTools, setNicheTools] = useState([]);
  const [usageCount, setUsageCount] = useState(null);
  const [dbPlanDay, setDbPlanDay] = useState(null);
  const [loading, setLoading] = useState(true);

  const userId = profile?.id;
  const nicheId = profile?.niche_id;
  const nicheName = profile?.niches?.name || 'Fashion';
  const libraryFromParam = getLibraryTool(toolId);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);

      const { data: toolsInNiche } = nicheId
        ? await supabase.from('tools').select('id, title, description, type, category').eq('niche_id', nicheId)
        : { data: [] };
      if (cancelled) return;
      setNicheTools(toolsInNiche || []);

      // Resolve the database row: by id, or (for library slugs) by matching title.
      let found = null;
      if (libraryFromParam) {
        found = (toolsInNiche || []).find((t) => matchLibraryTool(t)?.slug === libraryFromParam.slug) || null;
      } else {
        const { data } = await supabase.from('tools').select('*').eq('id', toolId).maybeSingle();
        found = data;
      }
      if (cancelled) return;
      setRow(found);

      if (found) {
        const { data: count } = await supabase.rpc('get_tool_usage_count', { tool_id_param: found.id });
        if (!cancelled) setUsageCount(count ?? null);

        const { data: task } = await supabase
          .from('daily_tasks')
          .select('day_number')
          .eq('tool_id', found.id)
          .maybeSingle();
        if (!cancelled) setDbPlanDay(task?.day_number ?? null);

        if (userId) {
          const usage = { user_id: userId, tool_id: found.id, source: usageSource };
          const { error } = await supabase.from('user_tool_usage').insert(usage);
          if (error && usageSource !== 'tool_detail') {
            await supabase.from('user_tool_usage').insert({ ...usage, source: 'tool_detail' });
          }
        }
      }

      if (!cancelled) setLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [toolId, nicheId, userId, usageSource, libraryFromParam]);

  const library = libraryFromParam || (row ? matchLibraryTool(row) : null);
  const tool = library || (row ? legacyTool(row) : null);
  const toolKey = library?.slug || (row ? `db-${row.id}` : toolId);

  const planDay = useMemo(() => {
    if (library) {
      const day = getPlan(nicheName)?.find((d) => d.tool === library.slug);
      if (day) return day.day;
    }
    return dbPlanDay;
  }, [library, nicheName, dbPlanDay]);

  const related = useMemo(() => {
    if (!tool) return [];
    return buildCatalog(nicheTools, nicheName)
      .filter((item) => item.category === tool.category && item.key !== toolKey)
      .slice(0, 3);
  }, [tool, nicheTools, nicheName, toolKey]);

  const openGuide = () => {
    setIsChatOpen(true);
    askGuide(`Help me use the "${tool.title}" tool for my brand. Personalise the most useful part of it for me.`);
  };

  const shell = (title, body) => (
    <div className="layout-container">
      <Sidebar />
      <main className="main-content">
        <TopBar title={title} niche={nicheName} isChatOpen={isChatOpen} onToggleChat={() => setIsChatOpen(!isChatOpen)} />
        <div className="main-content-inner">{body}</div>
      </main>
      <ChatSidebar
        isOpen={isChatOpen}
        welcomeMessage={tool ? `Want help using "${tool.title}"? I can personalise any part of it for you.` : 'Ask me anything about your toolkit.'}
        prompts={['Write caption', 'Content ideas', 'What to post', 'DM script']}
        specialist={`${nicheName} Specialist`}
      />
    </div>
  );

  if (loading && !libraryFromParam) {
    return shell('Loading…', (
      <div className="td-skeleton" aria-busy="true" aria-label="Loading tool">
        <div /><div /><div />
      </div>
    ));
  }

  if (!tool) {
    return shell('Not found', (
      <div className="td-missing">
        <h2>This tool doesn’t exist or was removed.</h2>
        <p>Browse the full toolkit to find what you need.</p>
        <Link to="/niche-toolkit" className="td-missing-link">Open the toolkit</Link>
      </div>
    ));
  }

  return shell(tool.title, (
    <>
      <button type="button" className="td-back" onClick={() => navigate(-1)}>
        <LuArrowLeft aria-hidden="true" /> Back
      </button>

      <ToolView
        tool={tool}
        toolKey={toolKey}
        values={values}
        onFieldChange={setValue}
        onResetFields={reset}
        saved={isSaved(toolKey)}
        onToggleSave={() => toggle(toolKey)}
        actions={
          <>
            <button type="button" className="tv-btn" onClick={openGuide}>
              <LuSparkles aria-hidden="true" /> Ask Stratos Guide
            </button>
            {library?.studio && (
              <Link to={`/brand-studio?tab=${library.studio}`} className="tv-btn">
                <LuPalette aria-hidden="true" /> Open {STUDIO_LABEL[library.studio] || 'Brand Studio'}
              </Link>
            )}
            {row?.asset_url && (
              <>
                <a href={row.asset_url} download className="tv-btn"><LuDownload aria-hidden="true" /> Download file</a>
                <a href={row.asset_url} target="_blank" rel="noopener noreferrer" className="tv-btn">
                  <LuExternalLink aria-hidden="true" /> Open file
                </a>
              </>
            )}
          </>
        }
        heroNote={
          <>
            {planDay && (
              <Link to="/growth-plan" className="td-plan-note">
                <LuCalendarCheck aria-hidden="true" /> Day {planDay} of your plan
              </Link>
            )}
            {typeof usageCount === 'number' && usageCount > 0 && (
              <p className="td-usage-note">Opened {usageCount} time{usageCount === 1 ? '' : 's'} by creators</p>
            )}
          </>
        }
      >
        {related.length > 0 && (
          <section className="td-related" aria-label={`More in ${tool.category}`}>
            <h2>More in {tool.category}</h2>
            <div className="td-related-grid">
              {related.map((item) => (
                <ToolCard key={item.key} item={item} compact saved={isSaved(item.key)} onToggleSave={toggle} />
              ))}
            </div>
          </section>
        )}
      </ToolView>
    </>
  ));
};

export default ToolDetail;
