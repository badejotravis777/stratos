import contentTools from './tools/content.js';
import designTools from './tools/design.js';
import strategyTools from './tools/strategy.js';
import businessTools from './tools/business.js';
import fashionPlan from './plans/fashion.js';

export const CATEGORIES = ['Content', 'Design', 'Strategy', 'Brand & Business'];

export const TOOL_LIBRARY = [...contentTools, ...designTools, ...strategyTools, ...businessTools];

const BY_SLUG = new Map(TOOL_LIBRARY.map((t) => [t.slug, t]));

export const slugify = (text = '') =>
  text
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const BY_TITLE = new Map(TOOL_LIBRARY.map((t) => [slugify(t.title), t]));

// Older database titles that map onto library tools.
export const ALIASES = {
  'rate-card-template': 'rate-card-template',
  'pitch-deck': 'brand-pitch-kit',
  'invoice-template': 'invoice-payment-terms',
  'brand-kits': 'brand-kit-builder',
  'content-calendar': 'content-calendar-30-day',
  '30-day-plans': 'content-calendar-30-day',
  'competitor-sheet': 'competitor-research-sheet',
  'dm-scripts': 'dm-scripts',
  'dm-conversion-scripts': 'dm-scripts',
  'pitch-deck-template': 'brand-pitch-kit',
  'story-prompts': 'story-engagement-prompts',
  'carousel-templates': 'carousel-frameworks',
};

export const getLibraryTool = (slug) => BY_SLUG.get(slug) || null;

/** Finds the library version of a database tool row (by slug or title). */
export const matchLibraryTool = (dbTool) => {
  if (!dbTool) return null;
  if (dbTool.slug && BY_SLUG.has(dbTool.slug)) return BY_SLUG.get(dbTool.slug);
  const key = slugify(dbTool.title);
  return BY_TITLE.get(key) || BY_SLUG.get(ALIASES[key]) || null;
};

export const toolsForNiche = (nicheName) => {
  const niche = (nicheName || '').toLowerCase();
  return TOOL_LIBRARY.filter((t) => t.niches.includes('all') || t.niches.includes(niche));
};

/** Counts what a tool contains, e.g. "48 ready-to-copy items · 9 sections". */
export const toolStats = (tool) => {
  const copyItems = tool.sections
    .filter((s) => s.kind === 'copy')
    .reduce((n, s) => n + s.items.length, 0);
  const slides = tool.sections.filter((s) => s.kind === 'slides').reduce((n, s) => n + s.items.length, 0);
  const steps = tool.sections.filter((s) => s.kind === 'steps').reduce((n, s) => n + s.items.length, 0);
  return { copyItems, slides, steps, sections: tool.sections.length };
};

const PLANS = { fashion: fashionPlan };

export const getPlan = (nicheName) => PLANS[(nicheName || '').toLowerCase()] || null;

export const getPlanDay = (nicheName, day) => getPlan(nicheName)?.find((d) => d.day === day) || null;
