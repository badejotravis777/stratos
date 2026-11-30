import { supabase } from './supabaseClient';
import { getPlan, getLibraryTool } from '../content';
import { toCatalogItem } from './catalog';

const TOOL_FIELDS = 'id, title, description, type, category';

/**
 * The Starter Kit is the set of tools a niche's plan uses in its first week
 * (days 1–7), in plan order. Niches with a Stratos plan use it directly;
 * others fall back to the tools linked in the database, then to the first
 * few tools in the niche. Returns catalog items (each has an `href`).
 */
export async function fetchStarterKit(nicheId, nicheName, limit = 5) {
  const plan = getPlan(nicheName);
  if (plan) {
    const slugs = [...new Set(plan.filter((d) => d.day <= 7).map((d) => d.tool))];
    return slugs.map((slug) => toCatalogItem(getLibraryTool(slug))).slice(0, limit);
  }

  if (!nicheId) return [];

  const { data: taskRows } = await supabase
    .from('daily_tasks')
    .select(`day_number, tools(${TOOL_FIELDS})`)
    .eq('niche_id', nicheId)
    .lte('day_number', 7)
    .order('day_number', { ascending: true });

  const seen = new Set();
  const kit = [];
  (taskRows || []).forEach((row) => {
    if (row.tools && !seen.has(row.tools.id)) {
      seen.add(row.tools.id);
      kit.push(toCatalogItem(null, row.tools));
    }
  });
  if (kit.length > 0) return kit.slice(0, limit);

  const { data: fallback } = await supabase
    .from('tools')
    .select(TOOL_FIELDS)
    .eq('niche_id', nicheId)
    .order('title', { ascending: true })
    .limit(limit);
  return (fallback || []).map((row) => toCatalogItem(null, row));
}
