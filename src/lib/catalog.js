import { CATEGORIES, matchLibraryTool, toolsForNiche, toolStats, getLibraryTool } from '../content';

// A catalog item is what lists and cards render. It merges a database tool row
// (which gives us an id for usage tracking) with its professional library
// version (which gives us the content). Either side may be missing.

const BADGE_RANK = { Popular: 0, New: 1 };

const firstCopyText = (tool) => tool.sections.find((s) => s.kind === 'copy')?.items[0]?.text || '';

export const toCatalogItem = (lib, row = null) => ({
  key: lib ? lib.slug : `db-${row.id}`,
  id: row?.id ?? null,
  slug: lib?.slug ?? null,
  title: lib?.title ?? row.title,
  description: lib?.summary ?? row?.description ?? '',
  category: lib?.category ?? row?.category ?? 'Content',
  type: lib?.type ?? row?.type ?? 'guide',
  badge: lib?.badge ?? null,
  free: Boolean(lib?.free),
  minutes: lib?.minutes ?? null,
  level: lib?.level ?? null,
  stats: lib ? toolStats(lib) : null,
  sample: lib ? firstCopyText(lib) : row?.content_text || '',
  library: lib,
  href: row?.id ? `/tool/${row.id}` : `/tool/${lib.slug}`,
  publicHref: lib ? `/toolkit/${lib.slug}` : null,
});

export const sortCatalog = (items) =>
  [...items].sort((a, b) => {
    const cat = CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category);
    if (cat !== 0) return cat;
    const badge = (BADGE_RANK[a.badge] ?? 9) - (BADGE_RANK[b.badge] ?? 9);
    if (badge !== 0) return badge;
    return a.title.localeCompare(b.title);
  });

/** Database tools for a niche plus every library tool that fits the niche. */
export const buildCatalog = (dbTools = [], nicheName) => {
  const items = [];
  const used = new Set();

  dbTools.forEach((row) => {
    const lib = matchLibraryTool(row);
    if (lib) {
      if (used.has(lib.slug)) return;
      used.add(lib.slug);
    }
    items.push(toCatalogItem(lib, row));
  });

  toolsForNiche(nicheName).forEach((lib) => {
    if (!used.has(lib.slug)) items.push(toCatalogItem(lib, null));
  });

  return sortCatalog(items);
};

/** The catalog item for a library slug, preferring the one with a database id. */
export const itemForSlug = (catalog, slug) =>
  catalog.find((i) => i.slug === slug) || (getLibraryTool(slug) ? toCatalogItem(getLibraryTool(slug)) : null);
