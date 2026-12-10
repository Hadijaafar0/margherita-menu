/**
 * Reference-counted page scroll lock — safe when several overlays
 * (search, product sheet, cart) open and close in any order.
 */
let locks = 0;
let saved = "";

export function lockScroll() {
  if (locks++ === 0) {
    saved = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
}

export function unlockScroll() {
  if (locks === 0) return;
  if (--locks === 0) document.body.style.overflow = saved;
}
