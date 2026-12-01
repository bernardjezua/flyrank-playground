/** Elements the browser can focus via Tab. */
const TABBABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'summary',
  '[contenteditable=""]',
  '[contenteditable="true"]',
  '[tabindex]',
].join(',')

function isVisible(el: HTMLElement): boolean {
  // `hidden`, display:none and visibility:hidden ancestors all collapse this check.
  return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'
}

/** All tabbable descendants of `root`, in DOM order (tabindex > 0 is deliberately not supported). */
export function getTabbables(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR)).filter(
    (el) => el.tabIndex >= 0 && !el.hasAttribute('inert') && isVisible(el),
  )
}
