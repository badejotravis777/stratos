import { useMemo } from 'react';
import useLocalState from './useLocalState';

const handleFromUrl = (value = '') => {
  const match = value.match(/(?:instagram\.com\/|@)([A-Za-z0-9._]+)/);
  return match ? `@${match[1]}` : '';
};

/**
 * The details a user types into "Make it yours" (brand, city, WhatsApp...).
 * Shared by every tool and Brand Studio, saved on this device, and pre-filled
 * from the user's profile where we already know the answer.
 */
export default function usePersonalFields(profile) {
  const [saved, setSaved] = useLocalState('stratos-fields', {});

  const defaults = useMemo(
    () => ({
      name: profile?.first_name || '',
      niche: (profile?.niches?.name || '').toLowerCase(),
      product: profile?.industry || '',
      handle: handleFromUrl(profile?.instagram || ''),
    }),
    [profile]
  );

  const values = useMemo(() => {
    const merged = { ...defaults };
    Object.entries(saved || {}).forEach(([k, v]) => {
      if (v !== undefined && v !== null) merged[k] = v;
    });
    return merged;
  }, [defaults, saved]);

  const setValue = (key, value) => setSaved((prev) => ({ ...(prev || {}), [key]: value }));
  const reset = () => setSaved({});

  return { values, setValue, reset };
}
