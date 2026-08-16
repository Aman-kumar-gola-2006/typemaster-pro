import { useState, useEffect, useRef } from 'react';

export function useAnimatedNumber(
  target: number,
  duration: number = 500,
  easing: (t: number) => number = (t) => 1 - Math.pow(1 - t, 3)
): number {
  const [displayValue, setDisplayValue] = useState(target);
  const prevTargetRef = useRef(target);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (prevTargetRef.current === target) return;

    const startValue = prevTargetRef.current;
    prevTargetRef.current = target;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    startTimeRef.current = null;

    const animate = (now: number) => {
      if (!startTimeRef.current) startTimeRef.current = now;
      const elapsed = now - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easing(progress);
      const current = Math.round(startValue + (target - startValue) * eased);

      setDisplayValue(current);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target, duration, easing]);

  useEffect(() => {
    setDisplayValue(target);
  }, []);

  return displayValue;
}
