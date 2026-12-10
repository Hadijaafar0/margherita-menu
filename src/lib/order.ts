import { formatPrice } from "../data/menu";
import type { ResolvedLine } from "./cart";
import type { MenuModel } from "./content";

type OrderSettings = Pick<MenuModel, "contact" | "cart">;

/**
 * The WhatsApp message the restaurant receives, e.g.
 *
 *   مرحباً مارغريتا، بدي اطلب:
 *
 *   *تفاصيل الطلب:*
 *   1. كعكة جبنة عكاوي (كعكة عصرونية)
 *      العدد: 2 × 250,000 = 500,000
 *
 *   *المجموع: 500,000 ل.ل*
 *   _السعر لا يشمل كلفة التوصيل (الديليفري)_
 *
 *   *ملاحظات:* بدون بصل
 */
export function buildOrderMessage(lines: ResolvedLine[], note: string, settings: OrderSettings): string {
  const total = lines.reduce((sum, l) => sum + l.total, 0);
  const out: string[] = [];
  if (settings.contact.whatsappMessage) out.push(settings.contact.whatsappMessage, "");
  out.push("*تفاصيل الطلب:*");
  lines.forEach((l, i) => {
    out.push(`${i + 1}. ${l.messageTitle}`);
    out.push(`   العدد: ${l.qty} × ${formatPrice(l.unitPrice)} = ${formatPrice(l.total)}`);
  });
  out.push("", `*المجموع: ${formatPrice(total)} ${settings.cart.currency}*`);
  if (settings.cart.deliveryNote) out.push(`_${settings.cart.deliveryNote}_`);
  const cleanNote = note.trim();
  if (cleanNote) out.push("", `*ملاحظات:* ${cleanNote}`);
  return out.join("\n");
}

/** wa.me link carrying the full order — null when WhatsApp is disabled. */
export function buildOrderHref(lines: ResolvedLine[], note: string, settings: OrderSettings): string | null {
  if (!settings.contact.whatsappNumber || lines.length === 0) return null;
  return `https://wa.me/${settings.contact.whatsappNumber}?text=${encodeURIComponent(buildOrderMessage(lines, note, settings))}`;
}
