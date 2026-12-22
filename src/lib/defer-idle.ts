/**
 * Runs non-critical client work during browser idle time with a bounded delay,
 * falling back to a macrotask when requestIdleCallback is unavailable.
 */
export function deferToIdle(callback: () => void, timeout = 1000): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const handle = window.requestIdleCallback(callback, { timeout });
    return () => window.cancelIdleCallback(handle);
  }

  const handle = window.setTimeout(callback, 0);
  return () => window.clearTimeout(handle);
}
