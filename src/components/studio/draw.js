// Canvas drawing for Brand Studio. Everything is drawn at full export size
// (e.g. 1080 × 1350) and scaled down with CSS for previews, so what you see is
// exactly what you download.

export const SIZES = {
  portrait: { w: 1080, h: 1350, label: 'Post 4:5' },
  square: { w: 1080, h: 1080, label: 'Square 1:1' },
  story: { w: 1080, h: 1920, label: 'Story 9:16' },
};

const hexToRgb = (hex) => {
  const h = (hex || '#000000').replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0');
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) || 0);
};

const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Dark or light text, whichever reads better on this background. */
export const textOn = (bg, kit) => (luminance(bg) > 0.4 ? kit.dark : kit.light);

export const withAlpha = (hex, alpha) => {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const font = (weight, size, family) => `${weight} ${size}px "${family}", Inter, system-ui, sans-serif`;

/** Breaks text into lines that fit maxWidth, respecting manual line breaks. */
export const wrapLines = (ctx, text, maxWidth) => {
  const lines = [];
  (text || '').split('\n').forEach((para) => {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) {
      lines.push('');
      return;
    }
    let line = words[0];
    for (let i = 1; i < words.length; i += 1) {
      const test = `${line} ${words[i]}`;
      if (ctx.measureText(test).width <= maxWidth) line = test;
      else {
        lines.push(line);
        line = words[i];
      }
    }
    lines.push(line);
  });
  return lines;
};

/** Finds the largest font size (down to minSize) at which text fits the box. */
export const fitText = (ctx, text, { weight, family, maxSize, minSize, maxWidth, maxHeight, lineHeight = 1.15 }) => {
  for (let size = maxSize; size >= minSize; size -= 2) {
    ctx.font = font(weight, size, family);
    const lines = wrapLines(ctx, text, maxWidth);
    if (lines.length * size * lineHeight <= maxHeight) return { size, lines, lineHeight };
  }
  ctx.font = font(weight, minSize, family);
  const lines = wrapLines(ctx, text, maxWidth);
  const maxLines = Math.max(1, Math.floor(maxHeight / (minSize * lineHeight)));
  const clipped = lines.slice(0, maxLines);
  if (lines.length > maxLines) clipped[maxLines - 1] = `${clipped[maxLines - 1].replace(/\s*\S*$/, '')}…`;
  return { size: minSize, lines: clipped, lineHeight };
};

const drawLines = (ctx, { lines, size, lineHeight }, x, y, { weight, family, color, align = 'left' }) => {
  ctx.font = font(weight, size, family);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * size * lineHeight));
  return y + lines.length * size * lineHeight;
};

const roundRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

// ---------------------------------------------------------------------------
// Carousel slides

const slideColors = (style, index, total, kit) => {
  const isEdge = index === 0 || index === total - 1;
  if (style === 'dark') return { bg: kit.dark, fg: kit.light, accent: kit.primary };
  if (style === 'minimal') return { bg: kit.light, fg: kit.dark, accent: kit.primary };
  // bold: brand colour on cover and last slide, light in between
  if (isEdge) return { bg: kit.primary, fg: textOn(kit.primary, kit), accent: kit.accent };
  return { bg: kit.light, fg: kit.dark, accent: kit.primary };
};

export function drawSlide(ctx, { slide, index, total, kit, style, handle }) {
  const W = 1080;
  const H = 1350;
  const pad = 96;
  const { bg, fg, accent } = slideColors(style, index, total, kit);
  const isCover = index === 0;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Decorative accent
  if (style === 'minimal') {
    ctx.fillStyle = accent;
    ctx.fillRect(pad, pad, 120, 10);
  } else if (style === 'dark') {
    ctx.fillStyle = withAlpha(accent, 0.18);
    ctx.beginPath();
    ctx.arc(W - 60, 80, 320, 0, Math.PI * 2);
    ctx.fill();
  } else if (isCover) {
    ctx.fillStyle = withAlpha(fg, 0.08);
    ctx.beginPath();
    ctx.arc(W + 40, H - 140, 420, 0, Math.PI * 2);
    ctx.fill();
  }

  // Slide number badge (not on the cover)
  if (!isCover) {
    ctx.fillStyle = accent;
    roundRect(ctx, pad, pad + (style === 'minimal' ? 40 : 0), 128, 64, 32);
    ctx.fill();
    ctx.font = font(700, 30, kit.bodyFont);
    ctx.fillStyle = textOn(accent, kit);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${String(index + 1).padStart(2, '0')}/${String(total).padStart(2, '0')}`, pad + 64, pad + (style === 'minimal' ? 72 : 32));
  }

  // Measure title and body first, then place the block: upper third on the
  // cover, vertically centred on content slides.
  const areaTop = 240;
  const areaBottom = H - 200;
  const title = fitText(ctx, slide.title || '', {
    weight: 800,
    family: kit.headingFont,
    maxSize: isCover ? 136 : 104,
    minSize: 44,
    maxWidth: W - pad * 2,
    maxHeight: isCover ? 600 : 420,
    lineHeight: 1.08,
  });
  const titleH = title.lines.length * title.size * title.lineHeight;
  const gap = 44;
  const body = slide.body
    ? fitText(ctx, slide.body, {
        weight: 400,
        family: kit.bodyFont,
        maxSize: isCover ? 48 : 54,
        minSize: 26,
        maxWidth: W - pad * 2,
        maxHeight: areaBottom - areaTop - titleH - gap,
        lineHeight: 1.4,
      })
    : null;
  const bodyH = body ? gap + body.lines.length * body.size * body.lineHeight : 0;
  const free = Math.max(0, areaBottom - areaTop - titleH - bodyH);
  const startY = areaTop + (isCover ? free * 0.3 : free / 2);

  let y = drawLines(ctx, title, pad, startY, { weight: 800, family: kit.headingFont, color: fg });
  if (body) {
    drawLines(ctx, body, pad, y + gap, { weight: 400, family: kit.bodyFont, color: withAlpha(fg, 0.82) });
  }

  // Footer: handle + progress / swipe cue
  ctx.font = font(600, 30, kit.bodyFont);
  ctx.fillStyle = withAlpha(fg, 0.75);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(handle || '', pad, H - pad);

  ctx.textAlign = 'right';
  if (index < total - 1) {
    ctx.fillStyle = isCover ? fg : accent;
    ctx.font = font(700, 30, kit.bodyFont);
    ctx.fillText('Swipe →', W - pad, H - pad);
  } else {
    ctx.fillStyle = accent;
    ctx.font = font(700, 30, kit.bodyFont);
    ctx.fillText('Save & share ♡', W - pad, H - pad);
  }
}

// ---------------------------------------------------------------------------
// Quote card

export function drawQuote(ctx, { size, quote, author, background, kit, handle }) {
  const { w: W, h: H } = SIZES[size] || SIZES.portrait;
  const pad = 110;
  const bg = background === 'primary' ? kit.primary : background === 'light' ? kit.light : kit.dark;
  const fg = textOn(bg, kit);
  const accent = background === 'primary' ? kit.accent : kit.primary;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = withAlpha(accent, 0.9);
  ctx.font = font(800, 260, kit.headingFont);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('“', pad - 20, H * 0.12);

  const block = fitText(ctx, quote || '', {
    weight: 700,
    family: kit.headingFont,
    maxSize: 88,
    minSize: 40,
    maxWidth: W - pad * 2,
    maxHeight: H * 0.5,
    lineHeight: 1.18,
  });
  const blockHeight = block.lines.length * block.size * block.lineHeight;
  const startY = Math.max(H * 0.3, (H - blockHeight) / 2);
  let y = drawLines(ctx, block, pad, startY, { weight: 700, family: kit.headingFont, color: fg });

  if (author) {
    y += 48;
    ctx.fillStyle = accent;
    ctx.fillRect(pad, y + 18, 56, 6);
    ctx.font = font(600, 38, kit.bodyFont);
    ctx.fillStyle = withAlpha(fg, 0.85);
    ctx.textBaseline = 'top';
    ctx.fillText(author, pad + 80, y);
  }

  ctx.font = font(600, 30, kit.bodyFont);
  ctx.fillStyle = withAlpha(fg, 0.6);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'right';
  ctx.fillText(handle || '', W - pad, H - pad * 0.8);
}

// ---------------------------------------------------------------------------
// Brand board

export function drawBoard(ctx, { kit, name, tagline, handle }) {
  const W = 1600;
  const H = 1000;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = kit.light;
  ctx.fillRect(0, 0, W, H);

  // Left: identity panel
  ctx.fillStyle = kit.primary;
  ctx.fillRect(0, 0, 640, H);
  const onPrimary = textOn(kit.primary, kit);
  const nameBlock = fitText(ctx, name || 'Your brand', {
    weight: 800, family: kit.headingFont, maxSize: 110, minSize: 48, maxWidth: 520, maxHeight: 360, lineHeight: 1.05,
  });
  let y = drawLines(ctx, nameBlock, 70, 120, { weight: 800, family: kit.headingFont, color: onPrimary });
  if (tagline) {
    const tag = fitText(ctx, tagline, { weight: 400, family: kit.bodyFont, maxSize: 36, minSize: 22, maxWidth: 500, maxHeight: 200, lineHeight: 1.35 });
    drawLines(ctx, tag, 70, y + 36, { weight: 400, family: kit.bodyFont, color: withAlpha(onPrimary, 0.85) });
  }
  ctx.font = font(600, 30, kit.bodyFont);
  ctx.fillStyle = withAlpha(onPrimary, 0.8);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillText(handle || '', 70, H - 70);

  // Right: palette
  const x0 = 720;
  ctx.fillStyle = kit.dark;
  ctx.font = font(700, 26, kit.bodyFont);
  ctx.textBaseline = 'top';
  ctx.fillText('COLOUR PALETTE', x0, 80);
  [['Primary', kit.primary], ['Accent', kit.accent], ['Dark', kit.dark], ['Light', kit.light]].forEach(([label, color], i) => {
    const x = x0 + i * 205;
    ctx.fillStyle = color;
    roundRect(ctx, x, 130, 180, 180, 24);
    ctx.fill();
    ctx.strokeStyle = withAlpha(kit.dark, 0.12);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = kit.dark;
    ctx.font = font(700, 24, kit.bodyFont);
    ctx.fillText(label, x, 330);
    ctx.font = font(400, 22, kit.bodyFont);
    ctx.fillStyle = withAlpha(kit.dark, 0.7);
    ctx.fillText(color.toUpperCase(), x, 362);
  });

  // Typography
  ctx.fillStyle = kit.dark;
  ctx.font = font(700, 26, kit.bodyFont);
  ctx.fillText('TYPOGRAPHY', x0, 450);
  ctx.font = font(800, 130, kit.headingFont);
  ctx.fillText('Aa', x0, 490);
  ctx.font = font(700, 30, kit.bodyFont);
  ctx.fillText(kit.headingFont, x0 + 230, 520);
  ctx.font = font(400, 24, kit.bodyFont);
  ctx.fillStyle = withAlpha(kit.dark, 0.7);
  ctx.fillText('Headlines', x0 + 230, 562);
  ctx.fillStyle = kit.dark;
  ctx.font = font(400, 130, kit.bodyFont);
  ctx.fillText('Aa', x0 + 460, 490);
  ctx.font = font(700, 30, kit.bodyFont);
  ctx.fillText(kit.bodyFont, x0 + 660, 520);
  ctx.font = font(400, 24, kit.bodyFont);
  ctx.fillStyle = withAlpha(kit.dark, 0.7);
  ctx.fillText('Body text', x0 + 660, 562);

  // Voice
  ctx.fillStyle = kit.dark;
  ctx.font = font(700, 26, kit.bodyFont);
  ctx.fillText('BRAND VOICE', x0, 720);
  let vx = x0;
  (kit.voice || []).filter(Boolean).forEach((word) => {
    ctx.font = font(600, 30, kit.bodyFont);
    const w = ctx.measureText(word).width + 56;
    ctx.fillStyle = withAlpha(kit.primary, 0.14);
    roundRect(ctx, vx, 770, w, 64, 32);
    ctx.fill();
    ctx.fillStyle = kit.dark;
    ctx.textBaseline = 'middle';
    ctx.fillText(word, vx + 28, 803);
    ctx.textBaseline = 'top';
    vx += w + 16;
  });
}

/** Saves a canvas as a PNG download. */
export const downloadCanvas = (canvas, filename) =>
  new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) return resolve(false);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return resolve(true);
    }, 'image/png');
  });
