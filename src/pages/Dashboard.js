import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LuUsers, LuCirclePlay, LuPhoneCall } from "react-icons/lu";
import "./Dashboard.css";
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import ChatSidebar from '../components/ChatSidebar';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { getCurrentDay } from '../utils/planDay';
import { COMMUNITY_LINK, STRATEGY_CALL_LINK } from '../lib/contact';
import ToolCard from '../components/tools/ToolCard';
import { getPlanDay } from '../content';
import { buildCatalog, itemForSlug } from '../lib/catalog';
import useLocalState from '../hooks/useLocalState';
import useSavedTools from '../hooks/useSavedTools';

const QUICK_ACCESS = [
  { title: "Join the community", desc: "Live tips and wins, on WhatsApp", href: COMMUNITY_LINK, icon: LuUsers, external: true },
  { title: "How Stratos works", desc: "A quick walkthrough of the toolkit", to: "/#how-it-works", icon: LuCirclePlay },
  { title: "Book a strategy call", desc: "Free while you're in early access", href: STRATEGY_CALL_LINK, icon: LuPhoneCall, external: true },
];

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
);

// Today's tool first, then tools from the same category, then popular ones.
const pickResources = (catalog, todayItem) => {
  const rest = catalog.filter((t) => t.key !== todayItem?.key);
  const sameCategory = todayItem ? rest.filter((t) => t.category === todayItem.category) : [];
  const popular = rest.filter((t) => !sameCategory.includes(t) && t.badge === 'Popular');
  const others = rest.filter((t) => !sameCategory.includes(t) && !popular.includes(t));
  const picked = todayItem ? [{ ...todayItem, badge: 'For today' }] : [];
  return [...picked, ...sameCategory, ...popular, ...others].slice(0, 3);
};

const DEFAULT_STEPS = [
  "Pick a template from your toolkit",
  "Write your caption",
  "Add one clear call to action",
  "Post and reply to comments",
];

const Dashboard = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [dbTools, setDbTools] = useState([]);
  const [dbToday, setDbToday] = useState(null);
  const [dbNext, setDbNext] = useState(null);
  const [completedDays, setCompletedDays] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isSaved, toggle } = useSavedTools();

  const currentDay = getCurrentDay(profile?.plan_start_date);
  const nicheId = profile?.niche_id;
  const userId = profile?.id;
  const nicheName = profile?.niches?.name || "Fashion";

  // The Stratos plan for this niche (if there is one) wins over older database tasks.
  const planToday = getPlanDay(nicheName, currentDay);
  const planNext = getPlanDay(nicheName, currentDay + 1);
  const todayTask = planToday || dbToday;
  const nextTask = planNext ? { ...planNext, day_number: planNext.day } : dbNext;
  const steps = planToday?.steps || DEFAULT_STEPS;

  const [checked, setChecked] = useLocalState(
    `stratos-day:${userId || "anon"}:${profile?.plan_start_date || "start"}:${currentDay}`,
    []
  );

  useEffect(() => {
    if (!userId) return;
    if (!nicheId) {
      setLoading(false);
      return;
    }

    const loadDashboard = async () => {
      setLoading(true);

      const { data: taskRow } = await supabase
        .from("daily_tasks")
        .select("*, tools(id, title, description, type, category)")
        .eq("niche_id", nicheId)
        .eq("day_number", currentDay)
        .maybeSingle();
      setDbToday(taskRow);

      const { data: nicheTools } = await supabase
        .from("tools")
        .select("id, title, description, type, category, content_text")
        .eq("niche_id", nicheId);
      setDbTools(nicheTools || []);

      const { data: upNextRow } = await supabase
        .from("daily_tasks")
        .select("day_number, title, description")
        .eq("niche_id", nicheId)
        .eq("day_number", currentDay + 1)
        .maybeSingle();
      setDbNext(upNextRow);

      const { data: progressRows } = await supabase
        .from("user_progress")
        .select("day_number, completed_at")
        .eq("user_id", userId)
        .not("completed_at", "is", null);
      setCompletedDays((progressRows || []).map((r) => r.day_number));
      setLoading(false);
    };

    loadDashboard();
  }, [nicheId, userId, currentDay]);

  const dayAlreadyDone = completedDays.includes(currentDay);
  const checkedList = Array.isArray(checked) ? checked : [];
  const isChecked = (i) => dayAlreadyDone || checkedList.includes(i);

  const toggleStep = (index) => {
    if (dayAlreadyDone) return;
    setChecked((prev) => {
      const list = Array.isArray(prev) ? prev : [];
      return list.includes(index) ? list.filter((i) => i !== index) : [...list, index];
    });
  };

  const completedCount = steps.filter((_, i) => isChecked(i)).length;
  const allDone = completedCount === steps.length;

  useEffect(() => {
    if (!allDone || !userId) return;

    const markComplete = async () => {
      await supabase
        .from("user_progress")
        .upsert(
          { user_id: userId, day_number: currentDay, completed_at: new Date().toISOString() },
          { onConflict: "user_id,day_number" }
        );
      setCompletedDays((prev) => (prev.includes(currentDay) ? prev : [...prev, currentDay]));
    };

    markComplete();
  }, [allDone, userId, currentDay]);

  // Week strip: group into weeks of 7 relative to Day 1, not calendar weekdays
  const weekStart = Math.floor((currentDay - 1) / 7) * 7 + 1;
  const weekDays = Array.from({ length: 7 }, (_, i) => weekStart + i).filter((d) => d <= 30);
  const daysDoneThisWeek = weekDays.filter((d) => completedDays.includes(d)).length;

  const firstName = profile?.first_name || "there";
  const streak = completedDays.length;

  const catalog = buildCatalog(dbTools, nicheName);
  const todayItem = planToday
    ? itemForSlug(catalog, planToday.tool)
    : dbToday?.tools
    ? catalog.find((i) => i.id === dbToday.tools.id) || null
    : null;
  const resources = pickResources(catalog, todayItem);

  const startTask = () => navigate(todayItem ? todayItem.href : "/growth-plan");

  if (loading) {
    return (
      <div className="layout-container">
        <Sidebar />
        <main className="main-content">
          <TopBar title="Dashboard" niche={nicheName} isChatOpen={isChatOpen} onToggleChat={() => setIsChatOpen(!isChatOpen)} />
          <div className="main-content-inner">
            <p style={{ color: "#9CA3AF" }}>Loading your plan...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="layout-container">
      <Sidebar />

      <main className="main-content">
        <TopBar title="Dashboard" niche={nicheName} isChatOpen={isChatOpen} onToggleChat={() => setIsChatOpen(!isChatOpen)} />

        <div className="main-content-inner">
          <div className="welcome-area">
            <div className="welcome-text">
              <h1>Good to see you, <span className="text-orange">{firstName}.</span></h1>
              <p className="subtitle">Here's what to do today.</p>
              <div className="progress-dot-text">
                <span className="dot"></span> {daysDoneThisWeek} of {weekDays.length} days done this week.
              </div>
            </div>
            <div className="streak-badge">
              <span className="streak-number">{streak}</span>
              <svg className="streak-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
            </div>
          </div>

          <div className="content-grid">
            <div className="task-card">
              {todayTask ? (
                <>
                  <p className="task-kicker text-orange">
                    TODAY'S GROWTH STEP • DAY {currentDay} OF 30 • {nicheName.toUpperCase()} PLAN
                  </p>
                  <h2 className="task-title">{todayTask.title}</h2>
                  <p className="task-desc">{todayTask.description}</p>
                </>
              ) : (
                <>
                  <p className="task-kicker text-orange">DAY {currentDay} OF 30</p>
                  <h2 className="task-title">No task found for today</h2>
                  <p className="task-desc">This day hasn't been set up yet for your niche.</p>
                </>
              )}

              <div className="task-list-container">
                <div className="task-list">
                  {steps.map((step, i) => (
                    <label key={i} className={`task-item ${isChecked(i) ? 'completed' : ''}`}>
                      <input type="checkbox" checked={isChecked(i)} onChange={() => toggleStep(i)} />
                      <span className="custom-checkbox"></span>
                      {step}
                    </label>
                  ))}
                </div>

                <div className="task-progress-box">
                  <div className="progress-header">
                    <span>Progress</span>
                    <span className="text-orange">{completedCount} / {steps.length} done</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div className="progress-bar-fill" style={{ width: `${(completedCount / steps.length) * 100}%` }}></div>
                  </div>
                  <div className="task-actions">
                    <button className="start-task-btn" onClick={startTask}>
                      {todayItem ? "Start task" : "Open plan"}
                    </button>
                    <button className="view-plan-btn" onClick={() => navigate("/growth-plan")}>View plan</button>
                  </div>
                </div>
              </div>
            </div>

            <div className="status-column">
              <div className="status-card this-week">
                <div className="week-header"><h3>THIS WEEK</h3></div>
                <div className="days-row">
                  {weekDays.map((d) => (
                    <div key={d} className={`day ${completedDays.includes(d) ? 'completed' : d === currentDay ? 'active' : ''}`}>
                      <div className="circle">
                        {completedDays.includes(d) ? (
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        ) : d}
                      </div>
                      <span>Day {d}</span>
                    </div>
                  ))}
                </div>
                <div className="week-footer">
                  <p>{daysDoneThisWeek} of {weekDays.length} days done</p>
                  <Link to="/growth-plan" className="text-orange">View plan</Link>
                </div>
              </div>

              <button type="button" className="status-card stratos-guide" onClick={() => setIsChatOpen(true)}>
                <div className="guide-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
                </div>
                <div className="guide-text">
                  <h4>Stratos Guide</h4>
                  <p>Ask anything about your growth plan</p>
                </div>
                <div className="arrow">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </div>
              </button>

              {nextTask && (
                <div className="status-card up-next">
                  <p className="kicker">UP NEXT · DAY {nextTask.day_number}</p>
                  <h4>{nextTask.title}</h4>
                  <p>{nextTask.description}</p>
                </div>
              )}
            </div>
          </div>

          <section className="section-block">
            <div className="section-header">
              <h3>Today's Resources</h3>
              <Link to="/niche-toolkit" className="text-orange">See full toolkit &rarr;</Link>
            </div>
            {resources.length === 0 ? (
              <p className="resources-empty">Tools for your niche are on the way. Check the toolkit soon.</p>
            ) : (
              <div className="dash-tools-grid">
                {resources.map((item) => (
                  <ToolCard key={item.key} item={item} saved={isSaved(item.key)} onToggleSave={toggle} />
                ))}
              </div>
            )}
          </section>

          <section className="section-block">
            <h3 className="section-title">QUICK ACCESS</h3>
            <div className="quick-access-grid">
              {QUICK_ACCESS.map(({ title, desc, href, to, icon: Icon, external }) => {
                const inner = (
                  <>
                    <div className="qa-icon"><Icon aria-hidden="true" /></div>
                    <div className="qa-text"><h4>{title}</h4><p>{desc}</p></div>
                    <div className="qa-arrow"><ArrowIcon /></div>
                  </>
                );
                return external ? (
                  <a key={title} className="qa-card" href={href} target="_blank" rel="noopener noreferrer">{inner}</a>
                ) : (
                  <Link key={title} className="qa-card" to={to}>{inner}</Link>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <ChatSidebar
        isOpen={isChatOpen}
        welcomeMessage={todayTask ? `Hey ${firstName}! You're on Day ${currentDay} of your plan. Today's task is "${todayTask.title}". Want help with it?` : `Hey ${firstName}! Ask me anything about your growth plan.`}
        prompts={["Write caption", "Content ideas", "What to post", "DM script"]}
      />
    </div>
  );
};

export default Dashboard;