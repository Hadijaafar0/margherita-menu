/**
 * ─────────────────────────────────────────────────────────────
 *  Scroll navigation engine
 *
 *  Why not element.scrollIntoView()?
 *  In Chromium a smooth scrollIntoView() aborts any other smooth
 *  scrollIntoView() still in flight. The category bar re-centring
 *  its active tab was silently cancelling the page scroll, so one
 *  tap moved the page only a few hundred pixels.
 *
 *  Now the window and the category bar are driven independently
 *  (window.scrollTo / element.scrollBy), the landing offset is the
 *  live height of the sticky header, and the active tab is locked
 *  to the tapped category until the page arrives.
 * ─────────────────────────────────────────────────────────────
 */

const INTERRUPTS = ["wheel", "touchstart", "keydown", "mousedown"] as const;
const startListeners = new Set<(sectionId: string) => void>();
const endListeners = new Set<() => void>();

let navigating = false;
let idleTimer = 0;
let safetyTimer = 0;

export const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Live height of the sticky header stack (brand bar + category bar). */
export function getStickyOffset(): number {
  const el = document.querySelector<HTMLElement>("[data-sticky-header]");
  return el ? Math.round(el.getBoundingClientRect().height) : 0;
}

/** True while a tap-triggered scroll is still travelling. */
export const isNavigating = () => navigating;

export function onNavigationStart(fn: (sectionId: string) => void) {
  startListeners.add(fn);
  return () => void startListeners.delete(fn);
}

export function onNavigationEnd(fn: () => void) {
  endListeners.add(fn);
  return () => void endListeners.delete(fn);
}

function finish() {
  if (!navigating) return;
  navigating = false;
  window.clearTimeout(idleTimer);
  window.clearTimeout(safetyTimer);
  window.removeEventListener("scroll", onScroll);
  INTERRUPTS.forEach((type) => window.removeEventListener(type, onInterrupt));
  endListeners.forEach((fn) => fn());
}

/** Scrolling has been quiet for a moment → we have arrived. */
function onScroll() {
  window.clearTimeout(idleTimer);
  idleTimer = window.setTimeout(finish, 160);
}

/** The customer takes over (wheel / touch / keys) → hand control back. */
function onInterrupt(e: Event) {
  const target = e.target as Element | null;
  // taps on the header start a new navigation themselves
  if (target && typeof target.closest === "function" && target.closest("[data-sticky-header]")) return;
  finish();
}

function glideTo(sectionId: string, top: number) {
  finish(); // settle any navigation that is still in flight

  const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const target = Math.min(Math.max(0, Math.round(top)), max);

  navigating = true;
  startListeners.forEach((fn) => fn(sectionId));
  window.addEventListener("scroll", onScroll, { passive: true });
  INTERRUPTS.forEach((type) => window.addEventListener(type, onInterrupt, { passive: true }));
  idleTimer = window.setTimeout(finish, 260); // already there → nothing will scroll
  safetyTimer = window.setTimeout(finish, 3000);

  window.scrollTo({ top: target, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

/** Smoothly bring a section's top edge right under the sticky header. */
export function scrollToSection(id: string) {
  if (id === "top") return glideTo("top", 0);
  const el = document.getElementById(id);
  if (!el) return;
  glideTo(id, el.getBoundingClientRect().top + window.scrollY - getStickyOffset());
}

/** Smoothly centre an element (e.g. a searched product) in the visible area. */
export function scrollToElement(el: HTMLElement, sectionId: string) {
  const offset = getStickyOffset();
  const rect = el.getBoundingClientRect();
  const free = window.innerHeight - offset;
  const pad = Math.max(16, (free - rect.height) / 2);
  glideTo(sectionId, rect.top + window.scrollY - offset - pad);
}

/** Instant jump — used for incoming deep links such as /#pizza (QR codes). */
export function jumpToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  window.scrollTo({
    top: el.getBoundingClientRect().top + window.scrollY - getStickyOffset(),
    behavior: "instant" as ScrollBehavior,
  });
}

/** Scroll-spy: the last section whose top has crossed the reading line. */
export function getActiveSection(ids: string[]): string {
  const line = getStickyOffset() + Math.min(window.innerHeight * 0.3, 220);
  let current = ids[0];
  for (const id of ids) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= line) current = id;
  }
  return current;
}
