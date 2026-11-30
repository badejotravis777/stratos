import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  LuPalette,
  LuGalleryHorizontalEnd,
  LuQuote,
  LuDownload,
  LuCopy,
  LuCheck,
  LuPlus,
  LuTrash2,
  LuArrowUp,
  LuArrowDown,
} from 'react-icons/lu';
import './BrandStudio.css';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import ChatSidebar from '../components/ChatSidebar';
import { useAuth } from '../context/AuthContext';
import usePersonalFields from '../hooks/usePersonalFields';
import useBrandKit, { PALETTES } from '../hooks/useBrandKit';
import useLocalState from '../hooks/useLocalState';
import { HEADING_FONTS, BODY_FONTS, loadFonts } from '../components/studio/fonts';
import { SIZES, drawSlide, drawQuote, drawBoard, downloadCanvas } from '../components/studio/draw';
import { CAROUSEL_PRESETS, QUOTE_STARTERS } from '../content/studio';
import { fillText } from '../content/format';
import { BRAND, CITY, HANDLE } from '../content/fields';
import { copyText } from '../components/tools/ToolView';

const TABS = [
  { id: 'brand', label: 'Brand kit', icon: LuPalette },
  { id: 'carousel', label: 'Carousel maker', icon: LuGalleryHorizontalEnd },
  { id: 'quote', label: 'Quote cards', icon: LuQuote },
];

const STYLES = [
  { id: 'bold', label: 'Bold' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'dark', label: 'Dark' },
];

const slug = (text) => (text || 'stratos').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'stratos';

/** A canvas drawn at export size and scaled down by CSS. Redraws when `signature` changes. */
const StudioCanvas = React.forwardRef(({ width, height, draw, signature, label }, outerRef) => {
  const canvasRef = useRef(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  useImperativeHandle(outerRef, () => canvasRef.current);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawRef.current(canvas.getContext('2d'));
  }, [signature, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="bs-canvas"
      style={{ aspectRatio: `${width} / ${height}` }}
      role="img"
      aria-label={label}
    />
  );
});
StudioCanvas.displayName = 'StudioCanvas';

const useFlash = () => {
  const [on, setOn] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  return [on, () => {
    setOn(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOn(false), 1600);
  }];
};

const presetSlides = (preset, values) =>
  preset.slides.map((s) => ({
    title: fillText(s.title, values, [BRAND, CITY, HANDLE]),
    body: fillText(s.body, values, [BRAND, CITY, HANDLE]),
  }));

const BrandStudio = () => {
  const { profile } = useAuth();
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'brand';
  const [isChatOpen, setIsChatOpen] = useState(false);
  const { values, setValue } = usePersonalFields(profile);
  const { kit, update } = useBrandKit();
  const [fontsVersion, setFontsVersion] = useState(0);
  const [copiedKit, flashKit] = useFlash();

  const brandName = values.brand || '';
  const handle = values.handle || '';
  const nicheName = profile?.niches?.name || 'Fashion';

  const [carousel, setCarousel] = useLocalState('stratos-carousel', null);
  const [quote, setQuote] = useLocalState('stratos-quote', {
    quote: QUOTE_STARTERS[0],
    author: '',
    background: 'dark',
    size: 'portrait',
  });

  const slideRefs = useRef([]);
  const boardRef = useRef(null);
  const quoteRef = useRef(null);

  // Load the chosen fonts before drawing, then redraw.
  useEffect(() => {
    let cancelled = false;
    loadFonts([kit.headingFont, kit.bodyFont]).then(() => {
      if (!cancelled) setFontsVersion((v) => v + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [kit.headingFont, kit.bodyFont]);

  // First visit to the carousel maker: start from the first preset.
  useEffect(() => {
    if (!carousel) {
      setCarousel({ presetId: CAROUSEL_PRESETS[0].id, style: 'bold', slides: presetSlides(CAROUSEL_PRESETS[0], values) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [carousel]);

  const slides = carousel?.slides || [];
  const style = carousel?.style || 'bold';
  const kitSig = JSON.stringify([kit, brandName, handle, fontsVersion]);

  const setTab = (id) => setParams({ tab: id }, { replace: true });

  const updateSlide = (i, patch) =>
    setCarousel((prev) => ({ ...prev, slides: prev.slides.map((s, idx) => (idx === i ? { ...s, ...patch } : s)) }));
  const moveSlide = (i, dir) =>
    setCarousel((prev) => {
      const next = [...prev.slides];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return { ...prev, slides: next };
    });
  const removeSlide = (i) =>
    setCarousel((prev) => ({ ...prev, slides: prev.slides.length > 1 ? prev.slides.filter((_, idx) => idx !== i) : prev.slides }));
  const addSlide = () =>
    setCarousel((prev) => ({ ...prev, slides: [...prev.slides, { title: 'New slide', body: '' }].slice(0, 10) }));
  const applyPreset = (id) => {
    const preset = CAROUSEL_PRESETS.find((p) => p.id === id);
    if (preset) setCarousel((prev) => ({ ...prev, presetId: id, slides: presetSlides(preset, values) }));
  };

  const fileBase = slug(brandName);
  const downloadSlide = (i) => downloadCanvas(slideRefs.current[i], `${fileBase}-slide-${String(i + 1).padStart(2, '0')}.png`);
  const downloadAll = async () => {
    for (let i = 0; i < slides.length; i += 1) {
      // eslint-disable-next-line no-await-in-loop
      await downloadSlide(i);
      // eslint-disable-next-line no-await-in-loop
      await new Promise((r) => setTimeout(r, 350));
    }
  };

  const copyKit = async () => {
    const text = [
      `${brandName || 'Brand'} — brand kit`,
      kit.tagline && `Tagline: ${kit.tagline}`,
      handle && `Handle: ${handle}`,
      `Colours: primary ${kit.primary}, accent ${kit.accent}, dark ${kit.dark}, light ${kit.light}`,
      `Fonts: ${kit.headingFont} (headlines), ${kit.bodyFont} (body)`,
      `Voice: ${(kit.voice || []).filter(Boolean).join(', ')}`,
    ]
      .filter(Boolean)
      .join('\n');
    if (await copyText(text)) flashKit();
  };

  const quoteSize = SIZES[quote.size] || SIZES.portrait;

  return (
    <div className="layout-container">
      <Sidebar />
      <main className="main-content">
        <TopBar title="Brand Studio" niche={nicheName} isChatOpen={isChatOpen} onToggleChat={() => setIsChatOpen(!isChatOpen)} />
        <div className="main-content-inner">
          <section className="bs">
            <header className="bs-head">
              <h1>Brand Studio</h1>
              <p>Set up your brand once, then make on-brand carousels and quote cards in minutes. Everything downloads as ready-to-post images.</p>
            </header>

            <div className="bs-tabs" role="tablist" aria-label="Brand Studio tools">
              {TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  className={`bs-tab${tab === id ? ' is-active' : ''}`}
                  onClick={() => setTab(id)}
                >
                  <Icon aria-hidden="true" /> {label}
                </button>
              ))}
            </div>

            {/* ---------------- Brand kit ---------------- */}
            {tab === 'brand' && (
              <div className="bs-layout">
                <div className="bs-panel">
                  <h2>Identity</h2>
                  <label className="bs-field">
                    <span>Brand name</span>
                    <input value={brandName} placeholder="e.g. Adaeze Studio" onChange={(e) => setValue('brand', e.target.value)} />
                  </label>
                  <label className="bs-field">
                    <span>Instagram handle</span>
                    <input value={handle} placeholder="@yourbrand" onChange={(e) => setValue('handle', e.target.value)} />
                  </label>
                  <label className="bs-field">
                    <span>Tagline</span>
                    <input value={kit.tagline} placeholder="e.g. Ready-to-wear for women who mean business" onChange={(e) => update({ tagline: e.target.value })} />
                  </label>

                  <h2>Colours</h2>
                  <div className="bs-palettes">
                    {PALETTES.map((p) => (
                      <button
                        key={p.name}
                        type="button"
                        className={`bs-palette${kit.primary === p.primary && kit.light === p.light ? ' is-active' : ''}`}
                        onClick={() => update({ primary: p.primary, accent: p.accent, dark: p.dark, light: p.light })}
                        title={p.name}
                      >
                        <span className="bs-palette-swatches">
                          {[p.primary, p.accent, p.dark, p.light].map((c) => <i key={c} style={{ background: c }} />)}
                        </span>
                        {p.name}
                      </button>
                    ))}
                  </div>
                  <div className="bs-colors">
                    {[['primary', 'Primary'], ['accent', 'Accent'], ['dark', 'Dark'], ['light', 'Light']].map(([key, label]) => (
                      <label key={key} className="bs-color">
                        <input type="color" value={kit[key]} onChange={(e) => update({ [key]: e.target.value })} aria-label={`${label} colour`} />
                        <span>
                          <strong>{label}</strong>
                          <input
                            className="bs-hex"
                            value={kit[key]}
                            onChange={(e) => /^#[0-9a-f]{0,6}$/i.test(e.target.value) && update({ [key]: e.target.value })}
                            aria-label={`${label} hex value`}
                          />
                        </span>
                      </label>
                    ))}
                  </div>

                  <h2>Fonts</h2>
                  <div className="bs-row">
                    <label className="bs-field">
                      <span>Headlines</span>
                      <select value={kit.headingFont} onChange={(e) => update({ headingFont: e.target.value })}>
                        {HEADING_FONTS.map((f) => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </label>
                    <label className="bs-field">
                      <span>Body text</span>
                      <select value={kit.bodyFont} onChange={(e) => update({ bodyFont: e.target.value })}>
                        {BODY_FONTS.map((f) => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </label>
                  </div>

                  <h2>Voice</h2>
                  <p className="bs-hint">Three words that describe how {brandName || 'your brand'} sounds.</p>
                  <div className="bs-row bs-row--3">
                    {[0, 1, 2].map((i) => (
                      <input
                        key={i}
                        className="bs-input"
                        value={kit.voice?.[i] || ''}
                        placeholder={['Warm', 'Confident', 'Stylish'][i]}
                        onChange={(e) => {
                          const voice = [...(kit.voice || ['', '', ''])];
                          voice[i] = e.target.value;
                          update({ voice });
                        }}
                        aria-label={`Voice word ${i + 1}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="bs-preview">
                  <StudioCanvas
                    ref={boardRef}
                    width={1600}
                    height={1000}
                    signature={`${kitSig}${kit.tagline}`}
                    label="Brand board preview"
                    draw={(ctx) => drawBoard(ctx, { kit, name: brandName, tagline: kit.tagline, handle })}
                  />
                  <div className="bs-actions">
                    <button type="button" className="bs-btn bs-btn--primary" onClick={() => downloadCanvas(boardRef.current, `${fileBase}-brand-board.png`)}>
                      <LuDownload aria-hidden="true" /> Download brand board
                    </button>
                    <button type="button" className="bs-btn" onClick={copyKit}>
                      {copiedKit ? <><LuCheck aria-hidden="true" /> Copied</> : <><LuCopy aria-hidden="true" /> Copy kit as text</>}
                    </button>
                  </div>
                  <p className="bs-hint">Your kit is used by the carousel and quote makers, and saved on this device.</p>
                </div>
              </div>
            )}

            {/* ---------------- Carousel maker ---------------- */}
            {tab === 'carousel' && carousel && (
              <div className="bs-layout bs-layout--carousel">
                <div className="bs-panel">
                  <h2>Start from</h2>
                  <div className="bs-chips">
                    {CAROUSEL_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className={`bs-chip${carousel.presetId === p.id ? ' is-active' : ''}`}
                        onClick={() => applyPreset(p.id)}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                  <h2>Style</h2>
                  <div className="bs-chips">
                    {STYLES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        className={`bs-chip${style === s.id ? ' is-active' : ''}`}
                        onClick={() => setCarousel((prev) => ({ ...prev, style: s.id }))}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>

                  <h2>Slides <span className="bs-count">{slides.length}/10</span></h2>
                  <ol className="bs-slides">
                    {slides.map((s, i) => (
                      <li key={i} className="bs-slide-edit">
                        <div className="bs-slide-edit-head">
                          <strong>Slide {i + 1}{i === 0 ? ' · Cover' : ''}</strong>
                          <span>
                            <button type="button" onClick={() => moveSlide(i, -1)} disabled={i === 0} aria-label={`Move slide ${i + 1} up`}><LuArrowUp /></button>
                            <button type="button" onClick={() => moveSlide(i, 1)} disabled={i === slides.length - 1} aria-label={`Move slide ${i + 1} down`}><LuArrowDown /></button>
                            <button type="button" onClick={() => removeSlide(i)} disabled={slides.length === 1} aria-label={`Delete slide ${i + 1}`}><LuTrash2 /></button>
                          </span>
                        </div>
                        <textarea
                          className="bs-input"
                          rows={2}
                          value={s.title}
                          onChange={(e) => updateSlide(i, { title: e.target.value })}
                          aria-label={`Slide ${i + 1} headline`}
                          placeholder="Headline"
                        />
                        <textarea
                          className="bs-input"
                          rows={3}
                          value={s.body}
                          onChange={(e) => updateSlide(i, { body: e.target.value })}
                          aria-label={`Slide ${i + 1} text`}
                          placeholder="Supporting text (optional)"
                        />
                      </li>
                    ))}
                  </ol>
                  <button type="button" className="bs-btn bs-btn--block" onClick={addSlide} disabled={slides.length >= 10}>
                    <LuPlus aria-hidden="true" /> Add slide
                  </button>
                </div>

                <div className="bs-preview">
                  <div className="bs-actions">
                    <button type="button" className="bs-btn bs-btn--primary" onClick={downloadAll}>
                      <LuDownload aria-hidden="true" /> Download all {slides.length} slides
                    </button>
                  </div>
                  <p className="bs-hint">Tip: replace every [bracket] before downloading. Upload the slides in order as one carousel post.</p>
                  <div className="bs-slide-grid">
                    {slides.map((s, i) => (
                      <figure key={i} className="bs-slide-preview">
                        <StudioCanvas
                          ref={(el) => { slideRefs.current[i] = el; }}
                          width={1080}
                          height={1350}
                          signature={`${kitSig}|${style}|${slides.length}|${i}|${s.title}|${s.body}`}
                          label={`Slide ${i + 1} preview`}
                          draw={(ctx) => drawSlide(ctx, { slide: s, index: i, total: slides.length, kit, style, handle })}
                        />
                        <figcaption>
                          <span>Slide {i + 1}</span>
                          <button type="button" onClick={() => downloadSlide(i)} aria-label={`Download slide ${i + 1}`}>
                            <LuDownload aria-hidden="true" /> PNG
                          </button>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ---------------- Quote cards ---------------- */}
            {tab === 'quote' && (
              <div className="bs-layout">
                <div className="bs-panel">
                  <h2>Quote</h2>
                  <textarea
                    className="bs-input"
                    rows={4}
                    value={quote.quote}
                    onChange={(e) => setQuote((q) => ({ ...q, quote: e.target.value }))}
                    aria-label="Quote text"
                  />
                  <div className="bs-chips bs-chips--wrap">
                    {QUOTE_STARTERS.map((q) => (
                      <button key={q} type="button" className="bs-chip bs-chip--small" onClick={() => setQuote((prev) => ({ ...prev, quote: q }))}>
                        {q.length > 34 ? `${q.slice(0, 34)}…` : q}
                      </button>
                    ))}
                  </div>
                  <label className="bs-field">
                    <span>Attribution (optional)</span>
                    <input value={quote.author} placeholder={brandName || 'e.g. a customer, or your name'} onChange={(e) => setQuote((q) => ({ ...q, author: e.target.value }))} />
                  </label>
                  <h2>Background</h2>
                  <div className="bs-chips">
                    {[['dark', 'Dark'], ['primary', 'Brand colour'], ['light', 'Light']].map(([id, label]) => (
                      <button key={id} type="button" className={`bs-chip${quote.background === id ? ' is-active' : ''}`} onClick={() => setQuote((q) => ({ ...q, background: id }))}>
                        {label}
                      </button>
                    ))}
                  </div>
                  <h2>Size</h2>
                  <div className="bs-chips">
                    {Object.entries(SIZES).map(([id, s]) => (
                      <button key={id} type="button" className={`bs-chip${quote.size === id ? ' is-active' : ''}`} onClick={() => setQuote((q) => ({ ...q, size: id }))}>
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="bs-preview bs-preview--narrow">
                  <StudioCanvas
                    ref={quoteRef}
                    width={quoteSize.w}
                    height={quoteSize.h}
                    signature={`${kitSig}|${JSON.stringify(quote)}`}
                    label="Quote card preview"
                    draw={(ctx) => drawQuote(ctx, { ...quote, kit, handle })}
                  />
                  <div className="bs-actions">
                    <button type="button" className="bs-btn bs-btn--primary" onClick={() => downloadCanvas(quoteRef.current, `${fileBase}-quote.png`)}>
                      <LuDownload aria-hidden="true" /> Download quote card
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
      <ChatSidebar
        isOpen={isChatOpen}
        welcomeMessage="Need help with your brand? I can suggest colours, a tagline, or carousel copy."
        prompts={['Suggest a tagline', 'Carousel ideas', 'Describe my brand voice']}
        specialist={`${nicheName} Specialist`}
      />
    </div>
  );
};

export default BrandStudio;
