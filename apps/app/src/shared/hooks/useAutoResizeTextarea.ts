import { useCallback, useEffect, useRef } from 'react';

/**
 * Keeps a textarea height in sync with its content. Recomputes on `value`
 * change (and on mount). Returns a ref to attach to the textarea.
 */
export const useAutoResizeTextarea = <T extends HTMLTextAreaElement>(
  value: string,
) => {
  const ref = useRef<T>(null);

  const resize = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, []);

  useEffect(() => {
    resize();
  }, [value, resize]);

  return ref;
};
