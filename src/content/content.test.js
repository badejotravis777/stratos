import { TOOL_LIBRARY, CATEGORIES, getPlan, getLibraryTool, matchLibraryTool, slugify } from './index';

const KINDS = new Set(['copy', 'steps', 'list', 'text', 'table', 'slides', 'tips']);

describe('tool library', () => {
  test('every tool has a unique slug and a valid category and type', () => {
    const slugs = TOOL_LIBRARY.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    TOOL_LIBRARY.forEach((t) => {
      expect(CATEGORIES).toContain(t.category);
      expect(['caption', 'template', 'guide', 'script', 'calendar', 'prompt']).toContain(t.type);
      expect(t.summary.length).toBeGreaterThan(40);
      expect(t.sections.length).toBeGreaterThan(1);
    });
  });

  test('sections are well formed', () => {
    const problems = [];
    TOOL_LIBRARY.forEach((t) => {
      const ids = t.sections.map((s) => s.id);
      if (new Set(ids).size !== ids.length) problems.push(`${t.slug}: duplicate section ids`);
      t.sections.forEach((s) => {
        const where = `${t.slug}/${s.id}`;
        if (!KINDS.has(s.kind)) problems.push(`${where}: unknown kind ${s.kind}`);
        const ok =
          s.kind === 'table'
            ? s.rows.length > 0 && s.rows.every((row) => row.length === s.columns.length)
            : s.kind === 'text'
            ? s.body.length > 0
            : s.items.length > 0;
        if (!ok) problems.push(`${where}: empty or malformed`);
      });
    });
    expect(problems).toEqual([]);
  });

  test('every {{placeholder}} has a matching field', () => {
    TOOL_LIBRARY.forEach((t) => {
      const used = [...JSON.stringify(t.sections).matchAll(/{{(\w+)}}/g)].map((m) => m[1]);
      used.forEach((key) => expect(t.fields.map((f) => f.key)).toContain(key));
    });
  });

  test('database titles map onto library tools', () => {
    expect(matchLibraryTool({ title: 'GRWM Carousel Template' })?.slug).toBe('grwm-carousel-template');
    expect(matchLibraryTool({ title: 'Caption Starter Pack' })?.slug).toBe('caption-starter-pack');
    expect(matchLibraryTool({ title: 'Posting CTA Guide' })?.slug).toBe('posting-cta-guide');
    expect(matchLibraryTool({ title: 'Pitch Deck' })?.slug).toBe('brand-pitch-kit');
    // Titles in the live database (Nov 2026)
    [
      ['Brand Brief Guide', 'brand-brief-guide'],
      ['Content Calendar', 'content-calendar-30-day'],
      ['DM Conversion Scripts', 'dm-scripts'],
      ['Hook Library', 'hook-library'],
      ['Pitch Deck Template', 'brand-pitch-kit'],
      ['Rate Card Template', 'rate-card-template'],
      ['Story Prompts', 'story-engagement-prompts'],
    ].forEach(([title, slug]) => expect(matchLibraryTool({ title })?.slug).toBe(slug));
    expect(matchLibraryTool({ title: 'Something else entirely' })).toBeNull();
    expect(slugify('Brand & Business')).toBe('brand-and-business');
  });
});

describe('fashion plan', () => {
  const plan = getPlan('Fashion');

  test('has 30 consecutive days', () => {
    expect(plan.map((d) => d.day)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
  });

  test('every day links to a real tool and has a checklist', () => {
    plan.forEach((d) => {
      expect(getLibraryTool(d.tool)).not.toBeNull();
      expect(d.steps.length).toBeGreaterThanOrEqual(3);
    });
  });
});
