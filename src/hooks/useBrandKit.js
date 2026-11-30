import useLocalState from './useLocalState';

export const PALETTES = [
  { name: 'Lagos Sunset', primary: '#F97316', accent: '#FDE68A', dark: '#1C1917', light: '#FFF7ED' },
  { name: 'Adire Indigo', primary: '#3730A3', accent: '#F59E0B', dark: '#111827', light: '#EEF2FF' },
  { name: 'Ankara Bold', primary: '#DC2626', accent: '#FACC15', dark: '#14532D', light: '#FEFCE8' },
  { name: 'Nude Luxe', primary: '#A16207', accent: '#E7D7C1', dark: '#292524', light: '#FAF7F2' },
  { name: 'Fresh Green', primary: '#059669', accent: '#A7F3D0', dark: '#052E16', light: '#F0FDF4' },
  { name: 'Midnight Gold', primary: '#18181B', accent: '#EAB308', dark: '#0A0A0A', light: '#FAFAF9' },
];

export const DEFAULT_KIT = {
  ...PALETTES[0],
  tagline: '',
  headingFont: 'Playfair Display',
  bodyFont: 'Inter',
  voice: ['Warm', 'Confident', 'Stylish'],
};

/** The user's brand kit (colours, fonts, voice), saved on this device. */
export default function useBrandKit() {
  const [stored, setStored] = useLocalState('stratos-brand-kit', DEFAULT_KIT);
  const kit = { ...DEFAULT_KIT, ...(stored || {}) };
  const update = (patch) => setStored((prev) => ({ ...DEFAULT_KIT, ...(prev || {}), ...patch }));
  return { kit, update };
}
