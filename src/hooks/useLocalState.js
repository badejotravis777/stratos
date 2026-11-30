import { useCallback, useEffect, useState } from 'react';

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
};

/**
 * useState that persists to localStorage and stays in sync across components
 * and tabs. Storage failures (private mode, quota) fall back to memory only.
 */
export default function useLocalState(key, initialValue) {
  const [value, setValue] = useState(() => read(key, initialValue));

  useEffect(() => {
    setValue(read(key, initialValue));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    const sync = (e) => {
      if (e.key === key || e.type === 'stratos-local') setValue(read(key, initialValue));
    };
    window.addEventListener('storage', sync);
    window.addEventListener('stratos-local', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('stratos-local', sync);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const update = useCallback(
    (next) => {
      setValue((prev) => {
        const resolved = typeof next === 'function' ? next(prev) : next;
        try {
          localStorage.setItem(key, JSON.stringify(resolved));
          window.dispatchEvent(new Event('stratos-local'));
        } catch {
          /* memory only */
        }
        return resolved;
      });
    },
    [key]
  );

  return [value, update];
}
