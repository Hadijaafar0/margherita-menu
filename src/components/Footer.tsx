import { useRef } from "react";
import { Phone } from "lucide-react";
import Logo from "./Logo";
import { OrderIcon, WhatsAppIcon, useOrderLink } from "./ContactLink";
import { useMenu } from "../lib/content";
import { scrollToSection } from "../lib/scroll";
import { openAdmin } from "../admin/adminEvents";
import { Reveal } from "./Reveal";

const BTN_PRIMARY =
  "inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition-all hover:bg-brand-dark active:scale-95";
const BTN_SECONDARY =
  "inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-bold text-white transition-all hover:border-brand hover:text-brand active:scale-95";

export default function Footer() {
  const year = new Date().getFullYear();
  const { brand, navItems } = useMenu();
  const { props: orderLinkProps, order, phoneDisplay, phoneHref, whatsappHref } = useOrderLink();

  // hidden admin entrance — five quick taps on «Est. 2017» (customers never notice)
  const taps = useRef<number[]>([]);
  const secretTap = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 2500), now];
    if (taps.current.length >= 5) {
      taps.current = [];
      openAdmin();
    }
  };

  return (
    <footer className="grain relative overflow-hidden bg-ink text-white">
      <div className="relative z-[2] mx-auto max-w-7xl px-4 pt-16 pb-28 sm:px-6 lg:px-10">
        <Reveal>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.3fr_1fr_1fr]">
            {/* brand */}
            <div>
              <Logo tone="light" size="lg" />
              <p className="font-arabic mt-5 text-xl font-bold text-white">
                {brand.nameAr}
                <span className="mt-1.5 block text-[15px] font-medium text-champagne/90">{brand.taglineAr}</span>
              </p>
              <p className="font-latin mt-3 text-[11px] font-medium tracking-[0.3em] text-white/50 uppercase" dir="ltr">
                {brand.taglineEn} — Since {brand.since}
              </p>
            </div>

            {/* categories */}
            <nav aria-label="روابط سريعة للأقسام">
              <h2 className="font-arabic text-[15px] font-bold text-champagne">أقسام القائمة</h2>
              <ul className="mt-4 space-y-2.5">
                {navItems.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      className="group flex items-center gap-2.5 text-[15px] text-white/70 transition-colors hover:text-white"
                    >
                      <span className="font-latin text-[10px] font-bold tracking-widest text-brand" dir="ltr">
                        {item.number}
                      </span>
                      <span className="transition-transform group-hover:-translate-x-0.5">{item.labelAr}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            {/* contact */}
            <div>
              <h2 className="font-arabic text-[15px] font-bold text-champagne">اطلب الآن</h2>
              <a
                {...orderLinkProps}
                aria-label={order.ariaLabel}
                className="font-latin mt-4 inline-flex items-center gap-3 text-3xl font-bold tracking-wide text-white transition-colors hover:text-brand"
                dir="ltr"
              >
                {phoneDisplay}
                <OrderIcon className="h-6 w-6 text-brand" />
              </a>
              <p className="mt-2 text-sm leading-7 text-white/55">
                {order.isWhatsApp
                  ? "راسلنا على واتساب لطلبك، أو اتصل بنا للاستفسار عن أي صنف."
                  : "اتصل بنا لطلبك أو للاستفسار عن أي صنف في القائمة."}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                {whatsappHref && (
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={order.isWhatsApp ? BTN_PRIMARY : BTN_SECONDARY}>
                    <WhatsAppIcon className="h-4 w-4" /> واتساب
                  </a>
                )}
                <a href={phoneHref} className={order.isWhatsApp ? BTN_SECONDARY : BTN_PRIMARY}>
                  <Phone className="h-4 w-4" /> اتصال مباشر
                </a>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-white/12 pt-6 text-[13px] text-white/45 sm:flex-row">
          <p>
            © {year} {brand.nameAr} — {brand.nameEn} · جميع الحقوق محفوظة
          </p>
          <p className="font-latin tracking-[0.25em] uppercase select-none" dir="ltr" onClick={secretTap} data-admin-trigger>
            Est. {brand.since}
          </p>
        </div>
      </div>
    </footer>
  );
}
