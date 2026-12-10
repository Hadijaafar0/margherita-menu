/**
 * ═════════════════════════════════════════════════════════════════
 *  MARGHERITA — ملف القائمة
 *  كل الأسعار والأوصاف والصور وإعدادات الاتصال موجودة هنا فقط.
 *  (الواجهة لا تحتوي على أي سعر أو وصف مكتوب داخلها)
 * ═════════════════════════════════════════════════════════════════
 *
 *  كيف أعدّل منتجاً؟
 *  ابحث عن اسمه العربي في هذا الملف (Ctrl + F) ثم عدّل الحقل:
 *
 *    price          السعر — أرقام فقط بدون فواصل      مثال: 250000
 *    descriptionAr  الوصف تحت اسم المنتج              (احذف السطر لإخفاء الوصف)
 *    image          صورة المنتج                        (احذف السطر لبطاقة بدون صورة)
 *    tag            شارة صغيرة اختيارية                مثال: "الأكثر طلباً" أو "جديد"
 *
 *  كيف أضع صوري الحقيقية؟
 *    1) انسخ الصورة إلى المجلد:  public/images/products/
 *       سمِّها بالإنجليزية وبدون مسافات، مثال: kaake-akkawi.jpg
 *    2) في المنتج استبدل   image: PLACEHOLDER.kaake2
 *       بـ                 image: "images/products/kaake-akkawi.jpg"
 *    أو الصق رابط صورة مرفوعة على الإنترنت:  image: "https://..."
 *    الأفضل: صورة مربعة 800×800 بكسل، WebP أو JPG، حجمها أقل من 200KB.
 *
 *  بعد أي تعديل:  npm run build  ثم ارفع مجلد dist كاملاً (مع الصور).
 *  دليل مفصّل مع أمثلة: EDITING-GUIDE.md
 * ═════════════════════════════════════════════════════════════════
 */

/* ── الاتصال وواتساب ──────────────────────────────────────────── */
export const CONTACT = {
  /** الرقم كما يظهر على الموقع */
  phoneDisplay: "03035766",
  /** الرقم الذي يُتصل به عند الضغط على «اتصال مباشر» */
  phoneDial: "03035766",
  /**
   * رقم واتساب بالصيغة الدولية: بدون + أو 00، وبدون صفر البداية.
   * لبنان (961):  03035766  ←  9613035766
   * اتركه فارغاً "" لإلغاء واتساب بالكامل.
   */
  whatsappNumber: "9613035766",
  /**
   * ماذا يحدث عند الضغط على الرقم في كل الموقع؟
   *   true  = يفتح محادثة واتساب مباشرة
   *   false = اتصال هاتفي عادي
   */
  numberOpensWhatsApp: true,
  /** رسالة تُكتب تلقائياً عند فتح المحادثة (اتركها "" لعدم كتابة شيء) */
  whatsappMessage: "مرحباً مارغريتا، بدي اطلب:",
};

/* ── سلة الطلب (تُرسل الطلبية كاملة إلى رقم واتساب أعلاه) ─────────── */
export const CART_SETTINGS = {
  /** العملة بجانب المجموع في السلة وفي رسالة واتساب */
  currency: "ل.ل",
  /** ملاحظة تظهر تحت مجموع الطلب وتُرسل مع الطلبية */
  deliveryNote: "السعر لا يشمل كلفة التوصيل (الديليفري)",
  /** أقصى كمية للصنف الواحد */
  maxQty: 50,
};

export const BRAND = {
  nameEn: "MARGHERITA",
  nameAr: "مارغريتا",
  since: "2017",
  taglineAr: "مناقيش · بيتزا · معجنات",
  taglineEn: "Manakish · Pizza · Bakery",
};

export type PizzaPrices = { small: number; medium: number; large: number };

export interface Product {
  id: string;
  nameAr: string;
  nameEn: string;
  /** single price (non-pizza categories) */
  price?: number;
  /** sized pricing (pizza category) */
  prices?: PizzaPrices;
  descriptionAr?: string;
  image?: string;
  imageAlt?: string;
  /** small highlighted label, e.g. "الأكثر طلباً" */
  tag?: string;
  /** hidden from customers (e.g. temporarily unavailable) */
  hidden?: boolean;
}

export interface Category {
  id: string;
  number: string;
  titleAr: string;
  titleEn: string;
  taglineAr: string;
  image: string;
  imageAlt: string;
  products: Product[];
  /** optional note rendered under the grid (e.g. oat dough) */
  note?: { labelAr: string; labelEn: string; price: number; descriptionAr?: string };
  /** "sized" = three prices (S / M / L) like pizza */
  kind?: "standard" | "sized";
  /** hidden from customers */
  hidden?: boolean;
}

/* ── صور الواجهة والأقسام (مؤقتة — يمكن استبدال أي رابط هنا بصورتك) ── */
const px = (id: number, w = 900) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export const IMAGES = {
  hero: px(35017347, 1400),
  heroAlt: "بيتزا مارغريتا طازجة بالطماطم والريحان على لوح خشبي",
  kaake: px(38355179),
  kaakeAlt: "كعكة مخبوزة طازجة مغطاة بالسمسم",
  manakish: px(34349100),
  manakishAlt: "مناقيش زعتر طازجة على صينية خبز",
  manakishMini: px(34349105),
  cheeseFlatbread: px(36445011),
  sandwich: px(30380530),
  sandwichAlt: "ساندويش كرواسون طازج مع الخضار",
  croissant: px(34800842),
  croissantAlt: "كرواسون طازج مع قهوة الصباح",
  fatayer: px(6889715),
  fatayerAlt: "معجنات سبانخ مثلثة مخبوزة طازجة",
  fatayer2: px(6889716),
  pogaca: px(38355179),
  xl: px(6493111, 1400),
  xlAlt: "بيتزا كبيرة على سطح داكن — حجم عائلي",
  bakeryDisplay: px(5112583),
  pide: px(37290088),
};

/**
 * صور مؤقتة (Placeholders) من مكتبة صور مجانية — ليست صور منتجات المطعم.
 * في أي منتج، استبدل  image: PLACEHOLDER.xxx  بصورتك الحقيقية (انظر أعلى الملف).
 */
export const PLACEHOLDER = {
  kaake1: IMAGES.kaake, kaake2: IMAGES.croissant, kaake3: IMAGES.pogaca, kaake4: IMAGES.bakeryDisplay,
  manakish1: IMAGES.manakish, manakish2: IMAGES.manakishMini, manakish3: IMAGES.cheeseFlatbread, manakish4: IMAGES.pide,
  sandwich1: IMAGES.sandwich, sandwich2: px(29389139), sandwich3: IMAGES.bakeryDisplay, sandwich4: px(5112597),
  pizza1: px(33592991), pizza2: px(33592983), pizza3: px(33592997), pizza4: px(6493571),
  pizza5: px(33593000), pizza6: px(27650917), pizza7: px(12314142), pizza8: px(5280912),
  maajanat1: IMAGES.fatayer, maajanat2: IMAGES.fatayer2, maajanat3: IMAGES.croissant, maajanat4: IMAGES.pogaca,
};

/* ── Categories ───────────────────────────────────────────── */
export const CATEGORIES: Category[] = [
  {
    id: "kaake",
    number: "01",
    titleAr: "كعكة عصرونية",
    titleEn: "Kaake Asronieh",
    taglineAr: "كعكة طرية مخبوزة على مهل، بحشوات غنية تُحضّر طازجة كل يوم",
    image: IMAGES.kaake,
    imageAlt: IMAGES.kaakeAlt,
    products: [
      { id: "kaake-sada", nameAr: "كعكة سادة", nameEn: "Kaake Sada", price: 50000,
        descriptionAr: "كعكة سادة ذهبية، طرية من الداخل ومقرمشة من الخارج",
        image: PLACEHOLDER.kaake1 },
      { id: "kaake-akkawi", nameAr: "كعكة جبنة عكاوي", nameEn: "Kaake Akkawi Cheese", price: 250000,
        descriptionAr: "جبنة عكاوي أصلية تذوب داخل الكعكة الساخنة",
        image: PLACEHOLDER.kaake2, tag: "الأكثر طلباً" },
      { id: "kaake-zaatar", nameAr: "كعكة زعتر", nameEn: "Kaake Zaatar", price: 100000,
        descriptionAr: "زعتر بلدي مع زيت زيتون بكر على عجينة طرية",
        image: PLACEHOLDER.kaake3 },
      { id: "kaake-turkey", nameAr: "كعكة جبنة وحبش", nameEn: "Kaake Cheese & Turkey", price: 350000,
        descriptionAr: "جبنة ذائبة مع شرائح الحبش المدخّن",
        image: PLACEHOLDER.kaake4 },
      { id: "kaake-fajita", nameAr: "كعكة جبنة وفاهيتا", nameEn: "Kaake Cheese & Fajita", price: 350000,
        descriptionAr: "دجاج فاهيتا متبّل مع جبنة ذائبة وفلفل ملوّن",
        image: PLACEHOLDER.kaake1 },
      { id: "kaake-pepperoni", nameAr: "كعكة جبنة وبيبروني", nameEn: "Kaake Cheese & Pepperoni", price: 350000,
        descriptionAr: "بيبروني غنيّ مع جبنة مطاطية ذائبة",
        image: PLACEHOLDER.kaake2 },
      { id: "kaake-sujuk", nameAr: "كعكة جبنة وسجق", nameEn: "Kaake Cheese & Sujuk", price: 350000,
        descriptionAr: "سجق شرقي متبّل مع جبنة ذائبة",
        image: PLACEHOLDER.kaake3 },
      { id: "kaake-mortadella", nameAr: "كعكة جبنة ومرتديلا", nameEn: "Kaake Cheese & Mortadella", price: 350000,
        descriptionAr: "مرتديلا مع جبنة ذائبة على كعكة ساخنة",
        image: PLACEHOLDER.kaake4 },
      { id: "kaake-picon", nameAr: "PICON", nameEn: "Picon", price: 200000,
        descriptionAr: "نكهة PICON الغنية داخل كعكة طازجة",
        image: PLACEHOLDER.kaake1 },
      { id: "kaake-picon-extra", nameAr: "PICON EXTRA", nameEn: "Picon Extra", price: 250000,
        descriptionAr: "نسخة PICON EXTRA الأكثر غنىً وكثافة",
        image: PLACEHOLDER.kaake2 },
      { id: "kaake-puck", nameAr: "PUCK", nameEn: "Puck", price: 300000,
        descriptionAr: "جبنة PUCK الكريمية الذائبة داخل الكعكة",
        image: PLACEHOLDER.kaake3 },
    ],
  },
  {
    id: "manakish",
    number: "02",
    titleAr: "مناقيش",
    titleEn: "Manakish",
    taglineAr: "عجينة رقيقة تُخبز على الحجر، وحشوات لبنانية أصيلة من قلب الفرن",
    image: IMAGES.manakish,
    imageAlt: IMAGES.manakishAlt,
    products: [
      { id: "man-cheese", nameAr: "جبنة", nameEn: "Cheese Manakish", price: 200000,
        descriptionAr: "جبنة بيضاء ذائبة على منقوشة رقيقة مقرمشة الأطراف",
        image: PLACEHOLDER.manakish1, tag: "الأكثر طلباً" },
      { id: "man-camel-cheese", nameAr: "جبنة الناقة", nameEn: "Camel Cheese Manakish", price: 300000,
        descriptionAr: "جبنة ناقة فاخرة بنكهة غنية وقوام كريمي",
        image: PLACEHOLDER.manakish2 },
      { id: "man-zaatar", nameAr: "زعتر", nameEn: "Zaatar Manakish", price: 70000,
        descriptionAr: "زعتر بلدي بزيت الزيتون البكر — الطعم اللبناني الأصيل",
        image: PLACEHOLDER.manakish3 },
      { id: "man-zaatar-khodra", nameAr: "زعتر مع خضرة", nameEn: "Zaatar with Vegetables", price: 90000,
        descriptionAr: "زعتر مع خضار طازجة مقطعة على الوجه",
        image: PLACEHOLDER.manakish4 },
      { id: "man-half-half", nameAr: "نص بنص", nameEn: "Half & Half", price: 150000,
        descriptionAr: "نصف زعتر ونصف جبنة في منقوشة واحدة",
        image: PLACEHOLDER.manakish1 },
      { id: "man-double", nameAr: "دوبل", nameEn: "Double Manakish", price: 250000,
        descriptionAr: "حشوة مضاعفة لعشّاق النكهة المكثفة",
        image: PLACEHOLDER.manakish2 },
      { id: "man-khodra", nameAr: "خضرة", nameEn: "Vegetable Manakish", price: 150000,
        descriptionAr: "خضار موسمية طازجة مع لمسة زيت زيتون",
        image: PLACEHOLDER.manakish3 },
      { id: "man-kishk", nameAr: "كشك", nameEn: "Kishk Manakish", price: 150000,
        descriptionAr: "كشك بلدي مع بندورة وبصل — نكهة الضيعة",
        image: PLACEHOLDER.manakish4 },
      { id: "man-meat", nameAr: "لحمة", nameEn: "Meat Manakish", price: 200000,
        descriptionAr: "لحم مفروم متبّل على الطريقة اللبنانية مع صنوبر",
        image: PLACEHOLDER.manakish1 },
      { id: "man-cheese-mortadella", nameAr: "جبنة ومرتديلا", nameEn: "Cheese & Mortadella", price: 250000,
        descriptionAr: "جبنة ذائبة مع مرتديلا على منقوشة ساخنة",
        image: PLACEHOLDER.manakish2 },
      { id: "man-cheese-turkey", nameAr: "جبنة وحبش", nameEn: "Cheese & Turkey", price: 250000,
        descriptionAr: "جبنة وحبش مدخّن بخبز رقيق مقرمش",
        image: PLACEHOLDER.manakish3 },
      { id: "man-cheese-sujuk", nameAr: "جبنة وسجق", nameEn: "Cheese & Sujuk", price: 300000,
        descriptionAr: "سجق شرقي مع جبنة ذائبة ونكهة حارة خفيفة",
        image: PLACEHOLDER.manakish4 },
      { id: "man-cheese-pepperoni", nameAr: "جبنة وبيبروني", nameEn: "Cheese & Pepperoni", price: 300000,
        descriptionAr: "بيبروني مع جبنة مطاطية على عجينة رقيقة",
        image: PLACEHOLDER.manakish1 },
      { id: "man-cheese-fajita", nameAr: "جبنة وفاهيتا", nameEn: "Cheese & Fajita", price: 300000,
        descriptionAr: "دجاج فاهيتا متبّل مع جبنة وفلفل ملوّن",
        image: PLACEHOLDER.manakish2 },
    ],
  },
  {
    id: "sandwich",
    number: "03",
    titleAr: "ساندويش",
    titleEn: "Sandwiches",
    taglineAr: "ساندويشات طازجة بحشوات سخية وخضار مقرمشة، تُحضّر عند الطلب",
    image: IMAGES.sandwich,
    imageAlt: IMAGES.sandwichAlt,
    note: {
      labelAr: "عجينة شوفان",
      labelEn: "Oat Dough",
      price: 50000,
      descriptionAr: "أضِف خيار عجينة الشوفان الصحية إلى أي ساندويش",
    },
    products: [
      { id: "sand-mortadella", nameAr: "مرتديلا", nameEn: "Mortadella Sandwich", price: 300000,
        descriptionAr: "مرتديلا مع خضار طازجة وصوص خاص",
        image: PLACEHOLDER.sandwich1 },
      { id: "sand-turkey", nameAr: "حبش", nameEn: "Turkey Sandwich", price: 300000,
        descriptionAr: "حبش مدخّن مع جبنة وخضار مقرمشة",
        image: PLACEHOLDER.sandwich2 },
      { id: "sand-sujuk", nameAr: "سجق", nameEn: "Sujuk Sandwich", price: 350000,
        descriptionAr: "سجق شرقي متبّل مع مخلل وصوص الثوم",
        image: PLACEHOLDER.sandwich3 },
      { id: "sand-fajita", nameAr: "فاهيتا", nameEn: "Fajita Sandwich", price: 350000,
        descriptionAr: "دجاج فاهيتا مع فلفل ملوّن وجبنة ذائبة",
        image: PLACEHOLDER.sandwich4, tag: "الأكثر طلباً" },
    ],
  },
  {
    id: "pizza",
    number: "04",
    titleAr: "بيتزا",
    titleEn: "Pizza",
    taglineAr: "عجينة مخمّرة ببطء، صلصة طماطم غنية وجبنة موزاريلا فاخرة — بثلاثة أحجام",
    image: px(33592991),
    imageAlt: "بيتزا مخبوزة طازجة على طاولة خشبية ريفية",
    products: [
      { id: "pizza-mortadella", nameAr: "مرتديلا", nameEn: "Mortadella Pizza", prices: { small: 400000, medium: 700000, large: 900000 },
        descriptionAr: "مرتديلا مع موزاريلا وصلصة الطماطم",
        image: PLACEHOLDER.pizza1 },
      { id: "pizza-turkey", nameAr: "حبش", nameEn: "Turkey Pizza", prices: { small: 400000, medium: 700000, large: 900000 },
        descriptionAr: "حبش مدخّن مع جبنة ذائبة وخضار",
        image: PLACEHOLDER.pizza2 },
      { id: "pizza-sujuk", nameAr: "سجق", nameEn: "Sujuk Pizza", prices: { small: 450000, medium: 750000, large: 950000 },
        descriptionAr: "سجق شرقي متبّل بنكهة حارة متوازنة",
        image: PLACEHOLDER.pizza3 },
      { id: "pizza-pepperoni", nameAr: "بيبروني", nameEn: "Pepperoni Pizza", prices: { small: 450000, medium: 750000, large: 950000 },
        descriptionAr: "بيبروني فاخر مع موزاريلا وصلصة غنية",
        image: PLACEHOLDER.pizza4, tag: "الأكثر طلباً" },
      { id: "pizza-fajita", nameAr: "فاهيتا", nameEn: "Fajita Pizza", prices: { small: 450000, medium: 750000, large: 950000 },
        descriptionAr: "دجاج فاهيتا مع فلفل ملوّن وبصل",
        image: PLACEHOLDER.pizza5 },
      { id: "pizza-margherita", nameAr: "مارغريتا", nameEn: "Margherita Pizza", prices: { small: 400000, medium: 700000, large: 900000 },
        descriptionAr: "صلصة طماطم، موزاريلا طازجة وريحان — الكلاسيك الأصيل",
        image: PLACEHOLDER.pizza6 },
      { id: "pizza-veggie", nameAr: "خضار", nameEn: "Vegetable Pizza", prices: { small: 400000, medium: 700000, large: 900000 },
        descriptionAr: "خضار موسمية طازجة مع موزاريلا",
        image: PLACEHOLDER.pizza7 },
      { id: "pizza-chicken-pesto", nameAr: "تشيكن بيستو", nameEn: "Chicken Pesto Pizza", prices: { small: 500000, medium: 800000, large: 1000000 },
        descriptionAr: "دجاج مشوي مع صلصة بيستو وجبنة ذائبة",
        image: PLACEHOLDER.pizza8, tag: "جديد" },
    ],
  },
  {
    id: "maajanat",
    number: "05",
    titleAr: "معجنات",
    titleEn: "Maajanat — Pastries",
    taglineAr: "فطائر ورولات وكرواسون تُخبز طازجة على مدار اليوم",
    image: IMAGES.fatayer,
    imageAlt: IMAGES.fatayerAlt,
    products: [
      { id: "maaj-pizza", nameAr: "بيتزا", nameEn: "Pizza Pastry", price: 400000,
        descriptionAr: "معجنات بنكهة البيتزا والجبنة الذائبة",
        image: PLACEHOLDER.maajanat1 },
      { id: "maaj-mixed", nameAr: "مشكل", nameEn: "Mixed Pastry", price: 400000,
        descriptionAr: "تشكيلة مشكّلة من أطيب الحشوات",
        image: PLACEHOLDER.maajanat2 },
      { id: "maaj-cheese", nameAr: "جبنة", nameEn: "Cheese Pastry", price: 250000,
        descriptionAr: "جبنة بيضاء ذائبة داخل عجينة ذهبية",
        image: PLACEHOLDER.maajanat3 },
      { id: "maaj-zaatar", nameAr: "زعتر", nameEn: "Zaatar Pastry", price: 200000,
        descriptionAr: "زعتر بلدي بزيت الزيتون في فطيرة طرية",
        image: PLACEHOLDER.maajanat4 },
      { id: "maaj-kishk", nameAr: "كشك", nameEn: "Kishk Pastry", price: 200000,
        descriptionAr: "كشك مع بندورة وبصل على عجينة رقيقة",
        image: PLACEHOLDER.maajanat1 },
      { id: "maaj-khodra", nameAr: "خضرة", nameEn: "Vegetable Pastry", price: 200000,
        descriptionAr: "خضار طازجة متبّلة بزيت الزيتون والليمون",
        image: PLACEHOLDER.maajanat2 },
      { id: "maaj-spinach", nameAr: "سبانخ", nameEn: "Spinach Pastry", price: 250000,
        descriptionAr: "سبانخ طازجة مع صنوبر وسماق — فطيرة مثلثة كلاسيكية",
        image: PLACEHOLDER.maajanat3, tag: "الأكثر طلباً" },
      { id: "maaj-meat", nameAr: "لحمة", nameEn: "Meat Pastry", price: 400000,
        descriptionAr: "لحم متبّل مع طحينة وبندورة",
        image: PLACEHOLDER.maajanat4 },
      { id: "maaj-fajita", nameAr: "فاهيتا", nameEn: "Fajita Pastry", price: 400000,
        descriptionAr: "دجاج فاهيتا مع جبنة وفلفل ملوّن",
        image: PLACEHOLDER.maajanat1 },
      { id: "maaj-turkey", nameAr: "حبش", nameEn: "Turkey Pastry", price: 400000,
        descriptionAr: "حبش مدخّن مع جبنة ذائبة",
        image: PLACEHOLDER.maajanat2 },
      { id: "maaj-sujuk", nameAr: "سجق", nameEn: "Sujuk Pastry", price: 400000,
        descriptionAr: "سجق شرقي مع جبنة ونكهة حارة خفيفة",
        image: PLACEHOLDER.maajanat3 },
      { id: "maaj-hotdog", nameAr: "هوت دوغ", nameEn: "Hot Dog Pastry", price: 400000,
        descriptionAr: "هوت دوغ داخل عجينة ذهبية مخبوزة",
        image: PLACEHOLDER.maajanat4 },
      { id: "maaj-mortadella", nameAr: "مرتديلا", nameEn: "Mortadella Pastry", price: 400000,
        descriptionAr: "مرتديلا مع جبنة وخضار طازجة",
        image: PLACEHOLDER.maajanat1 },
      { id: "maaj-pepperoni", nameAr: "بيبروني", nameEn: "Pepperoni Pastry", price: 400000,
        descriptionAr: "بيبروني مع موزاريلا وصلصة طماطم",
        image: PLACEHOLDER.maajanat2 },
      { id: "maaj-cheese-roll", nameAr: "رول جبنة", nameEn: "Cheese Roll", price: 250000,
        descriptionAr: "رول مقرمش محشو بجبنة ذائبة",
        image: PLACEHOLDER.maajanat3 },
      { id: "maaj-zaatar-roll", nameAr: "رول زعتر", nameEn: "Zaatar Roll", price: 200000,
        descriptionAr: "رول زعتر بلدي بعجينة مورّقة ذهبية",
        image: PLACEHOLDER.maajanat4 },
      { id: "maaj-croissant", nameAr: "كرواسون جبنة، شوكولا", nameEn: "Croissant — Cheese or Chocolate", price: 400000,
        descriptionAr: "كرواسون فرنسي مورّق بحشوة جبنة أو شوكولا",
        image: PLACEHOLDER.maajanat1 },
    ],
  },
];

/** Category 06 — dedicated XL section */
export const XL_PRODUCT = {
  id: "pizza-xl",
  nameAr: "بيتزا XL",
  nameEn: "XL Pizza",
  diameterCm: 40,
  price: 1250000,
  descriptionAr:
    "قطر كامل ٤٠ سم من عجينتنا المخمّرة ببطء، مغطاة بصوص الطماطم الغني وموزاريلا سخية — حجم عائلي يليق بالمشاركة.",
  image: IMAGES.xl,
  imageAlt: IMAGES.xlAlt,
};

export const PIZZA_SIZES: { key: keyof PizzaPrices; labelAr: string; labelEn: string }[] = [
  { key: "small", labelAr: "صغير", labelEn: "S" },
  { key: "medium", labelAr: "وسط", labelEn: "M" },
  { key: "large", labelAr: "كبير", labelEn: "L" },
];

/* ── Editable content (admin panel) ───────────────────────────
 *  Everything above is the DEFAULT menu. The admin panel edits a copy
 *  of it (MenuContent); once published, that copy is what customers see.
 * ──────────────────────────────────────────────────────────── */
export type SizeKey = keyof PizzaPrices;

export interface FeatureItem {
  id: string;
  nameAr: string;
  nameEn: string;
  diameterCm: number;
  price: number;
  descriptionAr: string;
  image: string;
  imageAlt: string;
  hidden?: boolean;
}

export interface MenuContent {
  schema: 1;
  updatedAt?: string;
  brand: { nameEn: string; nameAr: string; since: string; taglineAr: string; taglineEn: string };
  texts: { heroEyebrow: string; heroIntro: string };
  hero: { image: string; imageAlt: string };
  contact: {
    phoneDisplay: string;
    phoneDial: string;
    whatsappNumber: string;
    numberOpensWhatsApp: boolean;
    whatsappMessage: string;
  };
  cart: { currency: string; deliveryNote: string; maxQty: number };
  categories: Category[];
  xl: FeatureItem;
}

export const DEFAULT_CONTENT: MenuContent = {
  schema: 1,
  brand: { ...BRAND },
  texts: {
    heroEyebrow: "Since 2017 — Artisan Bakery",
    heroIntro:
      "مناقيش على الحجر، بيتزا بعجينة مخمّرة ببطء، ومعجنات تُخبز طازجة كل يوم. تصفّح القائمة كاملةً بالأسعار، واطلب بضغطة واحدة.",
  },
  hero: { image: IMAGES.hero, imageAlt: IMAGES.heroAlt },
  contact: { ...CONTACT },
  cart: { ...CART_SETTINGS },
  categories: CATEGORIES.map((c) => ({ ...c, kind: (c.id === "pizza" ? "sized" : "standard") as Category["kind"] })),
  xl: { ...XL_PRODUCT },
};

/* ── Helpers ──────────────────────────────────────────────── */
export const formatPrice = (n: number) => n.toLocaleString("en-US");

/* ── Search ───────────────────────────────────────────────── */
const CHAR_MAP: Record<string, string> = {
  "إ": "ا", "أ": "ا", "آ": "ا", "ٱ": "ا",
  "ى": "ي", "ئ": "ي", "ة": "ه", "ؤ": "و",
};
const STRIP = /[\u064B-\u065F\u0670\u0640]/; // harakat + tatweel

function normChar(c: string): string {
  if (STRIP.test(c)) return "";
  return (CHAR_MAP[c] ?? c).toLowerCase();
}

/** Normalise Arabic + Latin for forgiving search (hamza, taa marbuta, diacritics, case). */
export function normalize(str: string): string {
  let out = "";
  for (const c of str) out += normChar(c);
  return out.replace(/\s+/g, " ").trim();
}

/** Locate the query inside the original text (for highlighting), tolerant to normalisation. */
export function findMatch(text: string, query: string): [number, number] | null {
  const q = normalize(query);
  if (!q) return null;
  let norm = "";
  const map: number[] = [];
  for (let i = 0; i < text.length; i++) {
    for (const ch of normChar(text[i])) {
      norm += ch;
      map.push(i);
    }
  }
  const at = norm.indexOf(q);
  if (at === -1) return null;
  return [map[at], map[at + q.length - 1] + 1];
}
