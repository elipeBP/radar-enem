/** true quando o sistema pede "reduzir movimento" (animações desligadas). */
export function prefereMenosMovimento() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}
