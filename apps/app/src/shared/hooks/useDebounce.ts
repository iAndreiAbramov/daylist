import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

export const useDebounce = <TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  delay: number,
): ((...args: TArgs) => void) => {
  const fnRef = useRef(fn);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useLayoutEffect(() => {
    fnRef.current = fn;
  });

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  return useCallback(
    (...args: TArgs) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => fnRef.current(...args), delay);
    },
    [delay],
  );
};
