/**
 * ═════════════════════════════════════════════════════════════════
 *  ربط لوحة التحكم بالسحابة (Supabase) — الدليل الكامل: ADMIN-SETUP.md
 *
 *  • بدون هذه القيم: اللوحة تعمل في «الوضع المحلي» — التعديلات تُحفظ
 *    على الجهاز الذي عُدّلت منه فقط ولا يراها الزبائن.
 *  • بعد تعبئة supabaseUrl و supabaseKey: كل «حفظ ونشر» يظهر فوراً
 *    لكل الزبائن، والصور تُرفع إلى مخزن صور المطعم.
 * ═════════════════════════════════════════════════════════════════
 */
export const BACKEND = {
  /** Project URL — مثال: "https://abcdefgh.supabase.co" */
  supabaseUrl: "hqvkznntyjrfuxomaatx",
  /** Publishable key (sb_publishable_...) أو anon key القديم — آمن للنشر في الموقع */
  supabaseKey: "sb_publishable_OfurTj76RBFAwtO0kD7LVA_kUmPMhM5",
  /** بريد حساب الأدمن الذي أنشأته في Supabase (كلمة مروره هي كلمة مرور اللوحة) */
  adminEmail: "admin@margherita.app",
  /** اسم مخزن الصور في Supabase Storage */
  bucket: "menu-images",

  /**
   * الوضع المحلي فقط: بصمة PBKDF2 لكلمة المرور (وليست كلمة المرور نفسها).
   * في وضع السحابة تُتحقّق كلمة المرور من خوادم Supabase.
   */
  localPasswordSalt: "ee06d1417e5d43dae9b4886d73521a1f",
  localPasswordIterations: 150000,
  localPasswordHash: "a115d77e8a852c910bc5b9ef738dd298d207fd8600dddd784cf446c595bbac7a",
};
