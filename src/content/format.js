// Plain-text formatting for tools. Used for "copy" buttons in the app and to
// generate the database seed, so it must stay free of React and browser APIs.

const TOKEN = /(#?)\{\{(\w+)\}\}/g;

/** Replaces {{field}} tokens with the user's values, or "[Field label]" if empty. */
export const fillText = (text, values = {}, fields = []) =>
  text.replace(TOKEN, (_, hash, key) => {
    const value = (values[key] || '').trim();
    if (value) return hash ? `#${value.replace(/\s+/g, '')}` : value;
    const field = fields.find((f) => f.key === key);
    return `${hash}[${field ? field.label : key}]`;
  });

export const sectionToText = (section, values = {}, fields = []) => {
  const fill = (t) => fillText(t, values, fields);
  const out = [`## ${section.title}`];
  if (section.intro) out.push(fill(section.intro));

  switch (section.kind) {
    case 'copy':
      section.items.forEach((item) => out.push(`${item.label ? `${item.label}:\n` : ''}${fill(item.text)}`));
      break;
    case 'steps':
      section.items.forEach((item, i) => {
        const step = typeof item === 'string' ? { title: item } : item;
        out.push(`${i + 1}. ${fill(step.title)}${step.text ? ` — ${fill(step.text)}` : ''}`);
      });
      break;
    case 'slides':
      section.items.forEach((item) => out.push(`${fill(item.title)}\n${fill(item.text)}`));
      break;
    case 'table':
      out.push(
        section.rows
          .map((row) => row.map((cell, i) => `${section.columns[i]}: ${fill(cell)}`).join(' | '))
          .join('\n')
      );
      break;
    case 'text':
      out.push(fill(section.body));
      break;
    case 'tips':
      out.push(section.items.map((t) => `Tip: ${fill(t)}`).join('\n'));
      break;
    case 'list':
    default:
      out.push(section.items.map((t) => `- ${fill(t)}`).join('\n'));
  }
  return out.join('\n\n');
};

export const toolToText = (tool, values = {}) =>
  [tool.title, tool.summary, ...tool.sections.map((s) => sectionToText(s, values, tool.fields))].join('\n\n');
