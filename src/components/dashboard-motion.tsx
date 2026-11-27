import { useEffect, useRef, type RefObject } from 'react';
import { useReducedMotion } from 'motion/react';

/** Animate changed content without remounting inputs, charts or Number Ticker. */
export function useContentTransition(scope: string, target?: RefObject<HTMLDivElement | null>) {
  const ownRef = useRef<HTMLDivElement>(null);
  const ref = target ?? ownRef;
  const previous = useRef(scope);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (previous.current === scope) return;
    previous.current = scope;
    if (reduced || !ref.current?.animate) return;
    const animation = ref.current.animate(
      [{ opacity: .78, transform: 'translateY(3px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 170, easing: 'cubic-bezier(.2,.7,.2,1)' },
    );
    return () => animation.cancel();
  }, [scope, reduced, ref]);
  return ref;
}
