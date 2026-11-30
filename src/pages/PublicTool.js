import React, { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LuArrowLeft, LuArrowRight, LuGift } from 'react-icons/lu';
import '../components/landing/landing.css';
import './PublicToolkit.css';
import LandingNav from '../components/landing/LandingNav';
import LandingFooter from '../components/landing/LandingFooter';
import ToolView from '../components/tools/ToolView';
import ToolCard from '../components/tools/ToolCard';
import { getLibraryTool, TOOL_LIBRARY } from '../content';
import { useAuth } from '../context/AuthContext';
import usePersonalFields from '../hooks/usePersonalFields';
import { publicItem } from './PublicToolkit';

const PublicTool = () => {
  const { slug } = useParams();
  const tool = getLibraryTool(slug);
  const { user, profile } = useAuth();
  const { values, setValue, reset } = usePersonalFields(profile);
  const signedIn = Boolean(user && profile?.onboarding_complete);
  const locked = Boolean(tool && !tool.free && !signedIn);

  useEffect(() => {
    document.title = tool ? `${tool.title} – Stratos HQ toolkit` : 'Tool not found – Stratos HQ';
    window.scrollTo(0, 0);
  }, [tool]);

  const more = useMemo(() => {
    if (!tool) return [];
    const sameCategory = TOOL_LIBRARY.filter((t) => t.category === tool.category && t.slug !== tool.slug);
    const free = TOOL_LIBRARY.filter((t) => t.free && t.slug !== tool.slug && !sameCategory.includes(t));
    return [...sameCategory, ...free].slice(0, 3).map(publicItem);
  }, [tool]);

  return (
    <div className="lp pt-root">
      <LandingNav />
      <main className="pt-page pt-page--tool">
        <div className="lp-container">
          <Link to="/toolkit" className="pt-back">
            <LuArrowLeft aria-hidden="true" /> All tools
          </Link>

          {!tool ? (
            <div className="pt-missing">
              <h1>That tool doesn’t exist.</h1>
              <p>It may have been renamed. Browse the full toolkit instead.</p>
              <Link to="/toolkit" className="lp-btn lp-btn--primary">Open the toolkit</Link>
            </div>
          ) : (
            <>
              {tool.free && !signedIn && (
                <p className="pt-free-banner">
                  <LuGift aria-hidden="true" /> This tool is free. Use it as much as you like, no sign-up needed.
                </p>
              )}
              <ToolView
                tool={tool}
                toolKey={tool.slug}
                values={values}
                onFieldChange={setValue}
                onResetFields={reset}
                locked={locked}
                actions={
                  signedIn ? (
                    <Link to={`/tool/${tool.slug}`} className="tv-btn">Open in your dashboard</Link>
                  ) : null
                }
                lockedCta={
                  <div className="pt-locked-cta">
                    <p>Unlock this tool and the full Stratos toolkit with early access.</p>
                    <div>
                      <Link to="/waitlist" className="lp-btn lp-btn--primary">
                        Join the waitlist <LuArrowRight className="lp-btn-arrow" aria-hidden="true" />
                      </Link>
                      <Link to="/login" className="lp-btn lp-btn--ghost">Log in</Link>
                    </div>
                  </div>
                }
              >
                {more.length > 0 && (
                  <section className="pt-more">
                    <h2>Keep going</h2>
                    <div className="pt-grid pt-grid--3">
                      {more.map((item) => <ToolCard key={item.key} item={item} compact />)}
                    </div>
                  </section>
                )}
              </ToolView>
            </>
          )}
        </div>
      </main>
      <LandingFooter />
    </div>
  );
};

export default PublicTool;
