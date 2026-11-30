import {
  LuMessageSquareText,
  LuLayoutTemplate,
  LuFileText,
  LuClapperboard,
  LuCalendarDays,
  LuCircleHelp,
} from 'react-icons/lu';

export const CATEGORY_ACCENT = {
  Content: '#F97316',
  Design: '#EC4899',
  Strategy: '#14B8A6',
  'Brand & Business': '#818CF8',
};

export const TYPE_META = {
  caption: { label: 'Captions', icon: LuMessageSquareText },
  template: { label: 'Template', icon: LuLayoutTemplate },
  guide: { label: 'Guide', icon: LuFileText },
  script: { label: 'Scripts', icon: LuClapperboard },
  calendar: { label: 'Planner', icon: LuCalendarDays },
  prompt: { label: 'Prompts', icon: LuCircleHelp },
};

export const accentFor = (category) => CATEGORY_ACCENT[category] || '#F97316';
export const typeMeta = (type) => TYPE_META[type] || TYPE_META.guide;

/** "48 ready-to-copy · 9 slides · 5 min" style summary of what a tool contains. */
export const statsLine = (item) => {
  const parts = [];
  if (item.stats?.copyItems) parts.push(`${item.stats.copyItems} ready to copy`);
  if (item.stats?.slides) parts.push(`${item.stats.slides} slides`);
  if (!item.stats?.copyItems && !item.stats?.slides && item.stats?.steps) parts.push(`${item.stats.steps} steps`);
  if (item.minutes) parts.push(`${item.minutes} min`);
  return parts.join(' · ');
};
