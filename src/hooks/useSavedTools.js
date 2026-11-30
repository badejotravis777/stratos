import useLocalState from './useLocalState';

/** Tools the user has bookmarked, saved on this device (keyed by catalog key). */
export default function useSavedTools() {
  const [keys, setKeys] = useLocalState('stratos-saved-tools', []);
  const list = Array.isArray(keys) ? keys : [];

  const isSaved = (key) => list.includes(key);
  const toggle = (key) =>
    setKeys((prev) => {
      const current = Array.isArray(prev) ? prev : [];
      return current.includes(key) ? current.filter((k) => k !== key) : [key, ...current];
    });

  return { saved: list, isSaved, toggle };
}
