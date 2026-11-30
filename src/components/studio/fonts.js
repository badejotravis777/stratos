// Curated Google Fonts for Brand Studio. Matches the pairings recommended in
// the Brand Kit Builder tool.

export const HEADING_FONTS = ['Playfair Display', 'Montserrat', 'Poppins', 'DM Serif Display', 'Bebas Neue', 'Inter'];
export const BODY_FONTS = ['Inter', 'Open Sans', 'Nunito', 'DM Sans', 'Roboto', 'Poppins'];

const loaded = new Set();

const familyParam = (family) =>
  family === 'Bebas Neue' || family === 'DM Serif Display'
    ? `family=${family.replace(/ /g, '+')}`
    : `family=${family.replace(/ /g, '+')}:wght@400;600;700;800`;

/** Adds the Google Fonts stylesheet for these families and waits until they can be drawn. */
export async function loadFonts(families) {
  const missing = families.filter((f) => f && !loaded.has(f));
  if (missing.length) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?${missing.map(familyParam).join('&')}&display=swap`;
    document.head.appendChild(link);
    missing.forEach((f) => loaded.add(f));
    await new Promise((resolve) => {
      link.onload = resolve;
      link.onerror = resolve;
      setTimeout(resolve, 2500);
    });
  }
  try {
    await Promise.all(
      families.filter(Boolean).flatMap((f) => [document.fonts.load(`700 48px "${f}"`), document.fonts.load(`400 32px "${f}"`)])
    );
  } catch {
    /* fall back to system fonts */
  }
}
