import type React from 'react';

/**
 * Updates CSS pointer reflection coordinates on desktop pointer devices
 * without triggering React state updates.
 */
export function handleGlassPointerMove(
  event: React.PointerEvent<HTMLElement>
): void {
  if (event.pointerType === 'touch') return;
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  const x = ((event.clientX - rect.left) / rect.width) * 100;
  const y = ((event.clientY - rect.top) / rect.height) * 100;
  el.style.setProperty('--mx', `${x.toFixed(1)}%`);
  el.style.setProperty('--my', `${y.toFixed(1)}%`);
}
