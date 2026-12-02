// Ported verbatim from the current version of سپر (its own catalogue data).
export interface CatalogItem { id: string; name: string; unit: string; kcal: number; per100: number; basis: string; step: number; cat: string; group: string; }
export const CATALOG: CatalogItem[] = [
 {
  "id": "water",
  "name": "آب معدنی",
  "unit": "لیتر",
  "kcal": 0,
  "per100": 0,
  "basis": "هر لیتر",
  "step": 1,
  "cat": "water",
  "group": "مایعات"
 },
 {
  "id": "rice",
  "name": "برنج سفید خام",
  "unit": "کیلوگرم",
  "kcal": 3600,
  "per100": 360,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "غلات"
 },
 {
  "id": "brownrice",
  "name": "برنج قهوه‌ای خام",
  "unit": "کیلوگرم",
  "kcal": 3670,
  "per100": 367,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "غلات"
 },
 {
  "id": "pasta",
  "name": "ماکارونی خشک",
  "unit": "کیلوگرم",
  "kcal": 3710,
  "per100": 371,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "غلات"
 },
 {
  "id": "vermicelli",
  "name": "رشته خشک (ورمیشل)",
  "unit": "کیلوگرم",
  "kcal": 3710,
  "per100": 371,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "غلات"
 },
 {
  "id": "flour",
  "name": "آرد گندم",
  "unit": "کیلوگرم",
  "kcal": 3640,
  "per100": 364,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "غلات"
 },
 {
  "id": "oats",
  "name": "جو دوسر پرک",
  "unit": "کیلوگرم",
  "kcal": 3890,
  "per100": 389,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "غلات"
 },
 {
  "id": "bulgur",
  "name": "بلغور گندم",
  "unit": "کیلوگرم",
  "kcal": 3420,
  "per100": 342,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "غلات"
 },
 {
  "id": "barley",
  "name": "جو پوست‌کنده خشک",
  "unit": "کیلوگرم",
  "kcal": 3520,
  "per100": 352,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "غلات"
 },
 {
  "id": "cornmeal",
  "name": "آرد ذرت",
  "unit": "کیلوگرم",
  "kcal": 3620,
  "per100": 362,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "غلات"
 },
 {
  "id": "lentil",
  "name": "عدس سبز خشک",
  "unit": "کیلوگرم",
  "kcal": 3520,
  "per100": 352,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "حبوبات"
 },
 {
  "id": "redlentil",
  "name": "دال عدس (عدس قرمز)",
  "unit": "کیلوگرم",
  "kcal": 3580,
  "per100": 358,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "حبوبات"
 },
 {
  "id": "pinto",
  "name": "لوبیا چیتی خشک",
  "unit": "کیلوگرم",
  "kcal": 3470,
  "per100": 347,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "حبوبات"
 },
 {
  "id": "redbean",
  "name": "لوبیا قرمز خشک",
  "unit": "کیلوگرم",
  "kcal": 3370,
  "per100": 337,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "حبوبات"
 },
 {
  "id": "whitebean",
  "name": "لوبیا سفید خشک",
  "unit": "کیلوگرم",
  "kcal": 3330,
  "per100": 333,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "حبوبات"
 },
 {
  "id": "chickpea",
  "name": "نخود خشک",
  "unit": "کیلوگرم",
  "kcal": 3640,
  "per100": 364,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "حبوبات"
 },
 {
  "id": "splitpea",
  "name": "لپه خشک",
  "unit": "کیلوگرم",
  "kcal": 3410,
  "per100": 341,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "حبوبات"
 },
 {
  "id": "mung",
  "name": "ماش خشک",
  "unit": "کیلوگرم",
  "kcal": 3470,
  "per100": 347,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "حبوبات"
 },
 {
  "id": "soy",
  "name": "سویا خشک (پروتئین بالا)",
  "unit": "کیلوگرم",
  "kcal": 4460,
  "per100": 446,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "حبوبات"
 },
 {
  "id": "tuna_oil",
  "name": "کنسرو ماهی تن در روغن",
  "unit": "قوطی",
  "kcal": 350,
  "per100": 198,
  "basis": "قوطی ۱۸۰ گرمی",
  "step": 1,
  "cat": "food",
  "group": "کنسرو ماهی و گوشت"
 },
 {
  "id": "tuna_water",
  "name": "کنسرو ماهی تن در آب",
  "unit": "قوطی",
  "kcal": 210,
  "per100": 116,
  "basis": "قوطی ۱۸۰ گرمی",
  "step": 1,
  "cat": "food",
  "group": "کنسرو ماهی و گوشت"
 },
 {
  "id": "sardine",
  "name": "کنسرو ساردین در روغن",
  "unit": "قوطی",
  "kcal": 260,
  "per100": 208,
  "basis": "قوطی ۱۲۵ گرمی",
  "step": 1,
  "cat": "food",
  "group": "کنسرو ماهی و گوشت"
 },
 {
  "id": "sardine_tom",
  "name": "کنسرو ساردین در سس گوجه",
  "unit": "قوطی",
  "kcal": 210,
  "per100": 170,
  "basis": "قوطی ۱۲۵ گرمی",
  "step": 1,
  "cat": "food",
  "group": "کنسرو ماهی و گوشت"
 },
 {
  "id": "salmon_can",
  "name": "کنسرو ماهی سالمون در آب",
  "unit": "قوطی",
  "kcal": 250,
  "per100": 139,
  "basis": "قوطی ۱۸۰ گرمی",
  "step": 1,
  "cat": "food",
  "group": "کنسرو ماهی و گوشت"
 },
 {
  "id": "chicken_can",
  "name": "کنسرو خوراک مرغ آماده",
  "unit": "قوطی",
  "kcal": 360,
  "per100": 145,
  "basis": "قوطی ۲۵۰ گرمی",
  "step": 1,
  "cat": "food",
  "group": "کنسرو ماهی و گوشت"
 },
 {
  "id": "beef_can",
  "name": "کنسرو خوراک گوشت آماده",
  "unit": "قوطی",
  "kcal": 410,
  "per100": 165,
  "basis": "قوطی ۲۵۰ گرمی",
  "step": 1,
  "cat": "food",
  "group": "کنسرو ماهی و گوشت"
 },
 {
  "id": "beans_can",
  "name": "کنسرو لوبیا چیتی در سس گوجه",
  "unit": "قوطی",
  "kcal": 380,
  "per100": 94,
  "basis": "قوطی ۴۰۰ گرمی",
  "step": 1,
  "cat": "food",
  "group": "کنسرو حبوبات و غذای آماده"
 },
 {
  "id": "adasi_can",
  "name": "کنسرو عدسی آماده",
  "unit": "قوطی",
  "kcal": 300,
  "per100": 75,
  "basis": "قوطی ۴۰۰ گرمی",
  "step": 1,
  "cat": "food",
  "group": "کنسرو حبوبات و غذای آماده"
 },
 {
  "id": "stew_can",
  "name": "کنسرو خورشت آماده (قیمه / قورمه‌سبزی)",
  "unit": "قوطی",
  "kcal": 350,
  "per100": 140,
  "basis": "قوطی ۲۵۰ گرمی",
  "step": 1,
  "cat": "food",
  "group": "کنسرو حبوبات و غذای آماده"
 },
 {
  "id": "bademjan_can",
  "name": "کنسرو خوراک بادمجان",
  "unit": "قوطی",
  "kcal": 270,
  "per100": 95,
  "basis": "قوطی ۲۸۰ گرمی",
  "step": 1,
  "cat": "food",
  "group": "کنسرو حبوبات و غذای آماده"
 },
 {
  "id": "corn_can",
  "name": "کنسرو ذرت شیرین",
  "unit": "قوطی",
  "kcal": 240,
  "per100": 86,
  "basis": "قوطی ۴۰۰ گرمی، وزن آبکش ≈ ۲۸۰ گرم",
  "step": 1,
  "cat": "food",
  "group": "کنسرو حبوبات و غذای آماده"
 },
 {
  "id": "peas_can",
  "name": "کنسرو نخودفرنگی",
  "unit": "قوطی",
  "kcal": 170,
  "per100": 69,
  "basis": "قوطی ۴۰۰ گرمی، وزن آبکش ≈ ۲۴۰ گرم",
  "step": 1,
  "cat": "food",
  "group": "کنسرو حبوبات و غذای آماده"
 },
 {
  "id": "greenbean_can",
  "name": "کنسرو لوبیا سبز",
  "unit": "قوطی",
  "kcal": 50,
  "per100": 21,
  "basis": "قوطی ۴۰۰ گرمی، وزن آبکش ≈ ۲۴۰ گرم",
  "step": 1,
  "cat": "food",
  "group": "کنسرو حبوبات و غذای آماده"
 },
 {
  "id": "mushroom_can",
  "name": "کنسرو قارچ",
  "unit": "قوطی",
  "kcal": 60,
  "per100": 25,
  "basis": "قوطی ۴۰۰ گرمی، وزن آبکش ≈ ۲۴۰ گرم",
  "step": 1,
  "cat": "food",
  "group": "کنسرو حبوبات و غذای آماده"
 },
 {
  "id": "paste_can",
  "name": "کنسرو رب گوجه‌فرنگی",
  "unit": "قوطی",
  "kcal": 140,
  "per100": 82,
  "basis": "قوطی ۱۷۰ گرمی",
  "step": 1,
  "cat": "food",
  "group": "کنسرو حبوبات و غذای آماده"
 },
 {
  "id": "oil",
  "name": "روغن مایع (آفتابگردان)",
  "unit": "لیتر",
  "kcal": 8100,
  "per100": 884,
  "basis": "هر لیتر ≈ ۹۲۰ گرم",
  "step": 0.25,
  "cat": "food",
  "group": "روغن و چربی"
 },
 {
  "id": "oliveoil",
  "name": "روغن زیتون",
  "unit": "لیتر",
  "kcal": 8100,
  "per100": 884,
  "basis": "هر لیتر ≈ ۹۲۰ گرم",
  "step": 0.25,
  "cat": "food",
  "group": "روغن و چربی"
 },
 {
  "id": "solidoil",
  "name": "روغن جامد",
  "unit": "کیلوگرم",
  "kcal": 8840,
  "per100": 884,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.25,
  "cat": "food",
  "group": "روغن و چربی"
 },
 {
  "id": "tahini",
  "name": "ارده (کره کنجد)",
  "unit": "کیلوگرم",
  "kcal": 5950,
  "per100": 595,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.25,
  "cat": "food",
  "group": "روغن و چربی"
 },
 {
  "id": "walnut",
  "name": "گردو",
  "unit": "کیلوگرم",
  "kcal": 6540,
  "per100": 654,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.25,
  "cat": "food",
  "group": "خشکبار و آجیل"
 },
 {
  "id": "almond",
  "name": "بادام درختی",
  "unit": "کیلوگرم",
  "kcal": 5790,
  "per100": 579,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.25,
  "cat": "food",
  "group": "خشکبار و آجیل"
 },
 {
  "id": "pistachio",
  "name": "پسته",
  "unit": "کیلوگرم",
  "kcal": 5620,
  "per100": 562,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.25,
  "cat": "food",
  "group": "خشکبار و آجیل"
 },
 {
  "id": "hazelnut",
  "name": "فندق",
  "unit": "کیلوگرم",
  "kcal": 6280,
  "per100": 628,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.25,
  "cat": "food",
  "group": "خشکبار و آجیل"
 },
 {
  "id": "cashew",
  "name": "بادام هندی",
  "unit": "کیلوگرم",
  "kcal": 5530,
  "per100": 553,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.25,
  "cat": "food",
  "group": "خشکبار و آجیل"
 },
 {
  "id": "sunseed",
  "name": "تخمه آفتابگردان",
  "unit": "کیلوگرم",
  "kcal": 5840,
  "per100": 584,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.25,
  "cat": "food",
  "group": "خشکبار و آجیل"
 },
 {
  "id": "sesame",
  "name": "کنجد",
  "unit": "کیلوگرم",
  "kcal": 5730,
  "per100": 573,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.25,
  "cat": "food",
  "group": "خشکبار و آجیل"
 },
 {
  "id": "peanutbutter",
  "name": "کره بادام‌زمینی",
  "unit": "کیلوگرم",
  "kcal": 5880,
  "per100": 588,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.25,
  "cat": "food",
  "group": "خشکبار و آجیل"
 },
 {
  "id": "dates",
  "name": "خرما",
  "unit": "کیلوگرم",
  "kcal": 2770,
  "per100": 277,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "خشکبار و آجیل"
 },
 {
  "id": "raisin",
  "name": "کشمش",
  "unit": "کیلوگرم",
  "kcal": 2990,
  "per100": 299,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "خشکبار و آجیل"
 },
 {
  "id": "fig",
  "name": "انجیر خشک",
  "unit": "کیلوگرم",
  "kcal": 2490,
  "per100": 249,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "خشکبار و آجیل"
 },
 {
  "id": "apricot",
  "name": "برگه زردآلو خشک",
  "unit": "کیلوگرم",
  "kcal": 2410,
  "per100": 241,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "خشکبار و آجیل"
 },
 {
  "id": "milkpowder",
  "name": "شیر خشک کامل",
  "unit": "کیلوگرم",
  "kcal": 4960,
  "per100": 496,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.25,
  "cat": "food",
  "group": "لبنیات ماندگار"
 },
 {
  "id": "milkpowder_lf",
  "name": "شیر خشک کم‌چرب",
  "unit": "کیلوگرم",
  "kcal": 3620,
  "per100": 362,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.25,
  "cat": "food",
  "group": "لبنیات ماندگار"
 },
 {
  "id": "condensed",
  "name": "کنسرو شیر تغلیظ‌شده شیرین (شیر عسلی)",
  "unit": "قوطی",
  "kcal": 1270,
  "per100": 321,
  "basis": "قوطی ۳۹۷ گرمی",
  "step": 1,
  "cat": "food",
  "group": "لبنیات ماندگار"
 },
 {
  "id": "sugar",
  "name": "شکر سفید",
  "unit": "کیلوگرم",
  "kcal": 3870,
  "per100": 387,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "قند، شکر و شیرینی"
 },
 {
  "id": "ghande",
  "name": "قند حبه‌ای",
  "unit": "کیلوگرم",
  "kcal": 3870,
  "per100": 387,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.5,
  "cat": "food",
  "group": "قند، شکر و شیرینی"
 },
 {
  "id": "honey",
  "name": "عسل طبیعی",
  "unit": "کیلوگرم",
  "kcal": 3040,
  "per100": 304,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.25,
  "cat": "food",
  "group": "قند، شکر و شیرینی"
 },
 {
  "id": "datesyrup",
  "name": "شیره خرما / انگور",
  "unit": "کیلوگرم",
  "kcal": 2800,
  "per100": 280,
  "basis": "هر کیلو = ۱۰۰۰ گرم",
  "step": 0.25,
  "cat": "food",
  "group": "قند، شکر و شیرینی"
 },
 {
  "id": "jam",
  "name": "مربا (شیشه ۳۰۰ گرمی)",
  "unit": "عدد",
  "kcal": 830,
  "per100": 278,
  "basis": "شیشه ۳۰۰ گرمی",
  "step": 1,
  "cat": "food",
  "group": "قند، شکر و شیرینی"
 },
 {
  "id": "salt",
  "name": "نمک خوراکی",
  "unit": "کیلوگرم",
  "kcal": 0,
  "per100": 0,
  "basis": "هر کیلو",
  "step": 0.25,
  "cat": "other",
  "group": "اقلام ماندگار دیگر"
 },
 {
  "id": "tea",
  "name": "چای خشک",
  "unit": "کیلوگرم",
  "kcal": 0,
  "per100": 0,
  "basis": "هر کیلو",
  "step": 0.25,
  "cat": "other",
  "group": "نوشیدنی‌ها"
 },
 {
  "id": "coffee",
  "name": "پودر قهوه فوری",
  "unit": "بسته",
  "kcal": 0,
  "per100": 0,
  "basis": "بسته",
  "step": 1,
  "cat": "other",
  "group": "نوشیدنی‌ها"
 },
 {
  "id": "bread",
  "name": "نان لواش",
  "unit": "عدد",
  "kcal": 260,
  "per100": 275,
  "basis": "هر نان ≈ ۹۵ گرم",
  "step": 1,
  "cat": "food",
  "group": "اقلام ماندگار دیگر"
 },
 {
  "id": "biscuit",
  "name": "بیسکویت ساده",
  "unit": "بسته",
  "kcal": 430,
  "per100": 433,
  "basis": "بسته ۱۰۰ گرمی",
  "step": 1,
  "cat": "food",
  "group": "اقلام ماندگار دیگر"
 },
 {
  "id": "cracker",
  "name": "کراکر نمکی",
  "unit": "بسته",
  "kcal": 420,
  "per100": 421,
  "basis": "بسته ۱۰۰ گرمی",
  "step": 1,
  "cat": "food",
  "group": "اقلام ماندگار دیگر"
 },
 {
  "id": "chocolate",
  "name": "شکلات تلخ",
  "unit": "بسته",
  "kcal": 550,
  "per100": 546,
  "basis": "بسته ۱۰۰ گرمی",
  "step": 1,
  "cat": "food",
  "group": "اقلام ماندگار دیگر"
 },
 {
  "id": "soup",
  "name": "پودر سوپ فوری",
  "unit": "بسته",
  "kcal": 200,
  "per100": 340,
  "basis": "بسته ۶۰ گرمی",
  "step": 1,
  "cat": "food",
  "group": "اقلام ماندگار دیگر"
 },
 {
  "id": "petrol",
  "name": "بنزین",
  "unit": "لیتر",
  "kcal": 0,
  "per100": 0,
  "basis": "هر لیتر",
  "step": 1,
  "cat": "fuel",
  "group": "سوخت"
 },
 {
  "id": "gas_big",
  "name": "کپسول گاز بزرگ",
  "unit": "عدد",
  "kcal": 0,
  "per100": 0,
  "basis": "کپسول بزرگ (مثلاً ۱۱ کیلویی)",
  "step": 1,
  "cat": "fuel",
  "group": "سوخت"
 },
 {
  "id": "gas_small",
  "name": "کپسول گاز کوچک",
  "unit": "عدد",
  "kcal": 0,
  "per100": 0,
  "basis": "کپسول کوچک (پیک‌نیکی)",
  "step": 1,
  "cat": "fuel",
  "group": "سوخت"
 },
 {
  "id": "kerosene",
  "name": "نفت",
  "unit": "لیتر",
  "kcal": 0,
  "per100": 0,
  "basis": "هر لیتر",
  "step": 1,
  "cat": "fuel",
  "group": "سوخت"
 },
 {
  "id": "alcohol",
  "name": "الکل",
  "unit": "لیتر",
  "kcal": 0,
  "per100": 0,
  "basis": "هر لیتر",
  "step": 1,
  "cat": "fuel",
  "group": "سوخت"
 }
];
export function catalogItem(id: string): CatalogItem | undefined { return CATALOG.find((c) => c.id === id); }

export interface FoodPack { id: string; budget: string; budgetLbl: string; name: string; desc: string; items: [string, number][]; }
export const FOOD_PACKS: FoodPack[] = [
 {
  "id": "pack-eco",
  "budget": "eco",
  "budgetLbl": "بودجه کم · اقتصادی‌ترین",
  "name": "پک بقای اقتصادی — ۷ روزه",
  "desc": "حداقلِ لازم برای زنده ماندن یک نفر با کمترین هزینه؛ ساده، خشک و ماندگار.",
  "items": [
   [
    "rice",
    1.5
   ],
   [
    "lentil",
    0.8
   ],
   [
    "oil",
    0.3
   ],
   [
    "dates",
    0.5
   ],
   [
    "bread",
    8
   ],
   [
    "water",
    21
   ]
  ]
 },
 {
  "id": "pack-std",
  "budget": "std",
  "budgetLbl": "بودجه متوسط · متعادل",
  "name": "پک استاندارد — ۱۴ روزه",
  "desc": "برای بیشتر خانواده‌ها همین کافی است: تنوع بیشتر، پروتئین و انرژی متعادل برای دو هفته؛ با ۲ قوطی تن ماهی و ۲ قوطی لوبیا که هر کدام جدا حساب شده‌اند.",
  "items": [
   [
    "rice",
    3
   ],
   [
    "pasta",
    1
   ],
   [
    "lentil",
    1
   ],
   [
    "oil",
    0.7
   ],
   [
    "dates",
    0.5
   ],
   [
    "tuna_oil",
    2
   ],
   [
    "beans_can",
    2
   ],
   [
    "walnut",
    0.3
   ],
   [
    "water",
    42
   ]
  ]
 },
 {
  "id": "pack-full",
  "budget": "full",
  "budgetLbl": "بودجه کامل · خیال راحت",
  "name": "پک کامل — ۳۰ روزه",
  "desc": "یک ماه کامل برای یک نفر، با شیر خشک و مغزها برای کودکان و سالمندان و تنوع غذایی بیشتر؛ کنسرو تن، لوبیا و خورشت هر کدام جدا و با مقدار واقعی خودشان.",
  "items": [
   [
    "rice",
    5
   ],
   [
    "pasta",
    2
   ],
   [
    "pinto",
    2
   ],
   [
    "lentil",
    2
   ],
   [
    "oil",
    1.5
   ],
   [
    "milkpowder",
    0.5
   ],
   [
    "walnut",
    0.5
   ],
   [
    "dates",
    1
   ],
   [
    "sugar",
    0.5
   ],
   [
    "tuna_oil",
    3
   ],
   [
    "beans_can",
    2
   ],
   [
    "stew_can",
    2
   ],
   [
    "water",
    90
   ]
  ]
 }
];
export interface MedPack { id: string; budget: string; budgetLbl: string; name: string; desc: string; items: [string, number, string, number][]; }
export const MED_PACKS: MedPack[] = [
 {
  "id": "med-base",
  "budget": "eco",
  "budgetLbl": "بودجه کم · پایه",
  "name": "پک دارویی پایه — هر نفر",
  "desc": "کمک‌های اولیه و بهداشت پایه برای یک نفر؛ بدون این پک، کوچک‌ترین زخم هم در بحران دردسر می‌شود.",
  "items": [
   [
    "جعبه کمک‌های اولیه",
    1,
    "عدد",
    0
   ],
   [
    "باند کشی",
    2,
    "عدد",
    0
   ],
   [
    "گاز استریل",
    5,
    "عدد",
    0
   ],
   [
    "چسب زخم",
    10,
    "عدد",
    0
   ],
   [
    "محلول ضدعفونی",
    1,
    "عدد",
    0
   ],
   [
    "مسکن (استامینوفن / ایبوپروفن)",
    10,
    "عدد",
    0
   ],
   [
    "پودر ORS (جبران آب و املاح)",
    4,
    "بسته",
    0
   ],
   [
    "ماسک",
    5,
    "عدد",
    0
   ]
  ]
 },
 {
  "id": "med-full",
  "budget": "full",
  "budgetLbl": "بودجه کامل · مجهز",
  "name": "پک دارویی کامل — هر نفر",
  "desc": "پایه + ابزار و اقلام بیشتر برای بیماری، سوختگی و تصفیه آب، وقتی دسترسی به داروخانه نامعلوم است.",
  "items": [
   [
    "جعبه کمک‌های اولیه",
    1,
    "عدد",
    0
   ],
   [
    "باند کشی",
    3,
    "عدد",
    0
   ],
   [
    "گاز استریل",
    10,
    "عدد",
    0
   ],
   [
    "چسب زخم",
    20,
    "عدد",
    0
   ],
   [
    "محلول ضدعفونی",
    1,
    "عدد",
    0
   ],
   [
    "مسکن (استامینوفن / ایبوپروفن)",
    20,
    "عدد",
    0
   ],
   [
    "پودر ORS (جبران آب و املاح)",
    8,
    "بسته",
    0
   ],
   [
    "ماسک",
    10,
    "عدد",
    0
   ],
   [
    "پماد سوختگی",
    1,
    "عدد",
    0
   ],
   [
    "دماسنج",
    1,
    "عدد",
    0
   ],
   [
    "قرص تصفیه آب",
    10,
    "عدد",
    0
   ],
   [
    "داروی روزانه شخصی",
    30,
    "عدد",
    1
   ]
  ]
 }
];

export interface GearItem { id: string; name: string; desc: string; url: string; }
export const GEAR_ITEMS: GearItem[] = [
 {
  "id": "first-aid-kit",
  "name": "کیف کمک‌های اولیه",
  "desc": "جعبهٔ کامل کمک‌های اولیه برای خانه و کیف اضطراری",
  "url": "https://www.digikala.com/product/dkp-15432122/%DA%A9%DB%8C%D9%81-%DA%A9%D9%85%DA%A9-%D9%87%D8%A7%DB%8C-%D8%A7%D9%88%D9%84%DB%8C%D9%87-%D9%85%D8%A7%D9%87%D8%A7%D9%86-%DA%A9%D8%AF-1007/"
 },
 {
  "id": "flashlight",
  "name": "چراغ‌قوه",
  "desc": "چراغ‌قوهٔ دستی قوی برای قطعی برق و تاریکی",
  "url": "https://www.digikala.com/product/dkp-6785396/%DA%86%D8%B1%D8%A7%D8%BA-%D9%82%D9%88%D9%87-%D8%AF%D8%B3%D8%AA%DB%8C-%D9%85%D8%AF%D9%84-%D9%BE%D9%84%DB%8C%D8%B3-%D8%A8%D8%A7-%D9%86%D9%88%D8%B1-%D9%85%D9%87%D8%AA%D8%A7%D8%A8%DB%8C/"
 },
 {
  "id": "solar-light",
  "name": "چراغ خورشیدی",
  "desc": "چراغ شارژی خورشیدی؛ روشنایی بدون برق و باتری",
  "url": "https://www.digikala.com/product/dkp-10974342/%DA%86%D8%B1%D8%A7%D8%BA-%DA%A9%D9%85%D9%BE%DB%8C%D9%86%DA%AF-%D9%85%D8%AF%D9%84-%D8%AE%D9%88%D8%B1%D8%B4%DB%8C%D8%AF%DB%8C-%DA%A9%D8%AF-2029/"
 },
 {
  "id": "solar-powerbank",
  "name": "پاوربانک خورشیدی",
  "desc": "شارژ گوشی با نور خورشید، وقتی برق نیست",
  "url": "https://www.digikala.com/product/dkp-21643054/%D9%BE%D8%A7%D9%88%D8%B1%D8%A8%D8%A7%D9%86%DA%A9-%D8%AE%D9%88%D8%B1%D8%B4%DB%8C%D8%AF%DB%8C-225-%D9%88%D8%A7%D8%AA-%D9%BE%D8%A7%D9%88%D8%B1%D9%88%D9%84%D9%88%DA%98%DB%8C-%D9%85%D8%AF%D9%84-ppbcha99-%D8%B8%D8%B1%D9%81%DB%8C%D8%AA-20000-%D9%85%DB%8C%D9%84%DB%8C-%D8%A2%D9%85%D9%BE%D8%B1-%D8%B3%D8%A7%D8%B9%D8%AA/"
 },
 {
  "id": "pocket-radio",
  "name": "رادیو جیبی",
  "desc": "رادیوی کوچک باتری‌خور برای شنیدن خبرها بدون اینترنت",
  "url": "https://www.digikala.com/product/dkp-405853/%D8%B1%D8%A7%D8%AF%DB%8C%D9%88-%D8%AC%DB%8C%D8%A8%DB%8C-%D9%BE%D8%A7%D9%86%D8%A7%D8%B3%D9%88%D9%86%DB%8C%DA%A9-%D9%85%D8%AF%D9%84-rf-p50d/"
 },
 {
  "id": "backpack",
  "name": "کوله‌پشتی",
  "desc": "کولهٔ محکم و جادار برای کیف اضطراری کنار در",
  "url": "https://www.digikala.com/product/dkp-20062696/%DA%A9%D9%88%D9%84%D9%87-%D9%BE%D8%B4%D8%AA%DB%8C-%DA%A9%D9%88%D9%87%D9%86%D9%88%D8%B1%D8%AF%DB%8C-55-%D9%84%DB%8C%D8%AA%D8%B1%DB%8C-%DA%A9%D8%AF-1222/"
 },
 {
  "id": "bandage",
  "name": "چسب زخم",
  "desc": "بستهٔ چسب زخم برای بریدگی‌ها و زخم‌های کوچک",
  "url": "https://www.digikala.com/product/dkp-3292027/%DA%86%D8%B3%D8%A8-%D8%B2%D8%AE%D9%85-%D9%85%D8%AF%DB%8C%DA%A9%D8%B3-%D9%85%D8%AF%D9%84-antiallergic-%D8%A8%D8%B3%D8%AA%D9%87-100-%D8%B9%D8%AF%D8%AF%DB%8C/"
 },
 {
  "id": "disinfectant",
  "name": "ضدعفونی‌کننده",
  "desc": "محلول ضدعفونی‌کننده برای دست و زخم",
  "url": "https://www.digikala.com/product/dkp-5182400/%D9%85%D8%AD%D9%84%D9%88%D9%84-%D8%B6%D8%AF%D8%B9%D9%81%D9%88%D9%86%DB%8C-%DA%A9%D9%86%D9%86%D8%AF%D9%87-%DA%A9%D9%85%D8%A7%DA%A9%D9%84-%D9%85%D8%AF%D9%84-%D8%A7%D8%B3%D9%BE%D8%B1%DB%8C-%D8%AD%D8%AC%D9%85-500-%D9%85%DB%8C%D9%84%DB%8C-%D9%84%DB%8C%D8%AA%D8%B1/"
 },
 {
  "id": "emergency-blanket",
  "name": "پتوی اضطراری",
  "desc": "پتوی نجات سبک و کم‌جا برای سرما و شوک",
  "url": "https://www.digikala.com/product/dkp-896736/%D9%BE%D8%AA%D9%88-%D9%86%D8%AC%D8%A7%D8%AA-%D9%85%D8%AF%D9%84-130emegency-%D8%A8%D8%B3%D8%AA%D9%87-3-%D8%B9%D8%AF%D8%AF%DB%8C/"
 },
 {
  "id": "multitool",
  "name": "چاقوی چندکاره سفری",
  "desc": "ابزار چندکاره برای بریدن، باز کردن و تعمیرهای کوچک",
  "url": "https://www.digikala.com/product/dkp-14074289/%DA%86%D8%A7%D9%82%D9%88%DB%8C-%DA%86%D9%86%D8%AF%DA%A9%D8%A7%D8%B1%D9%87-%D8%B3%D9%81%D8%B1%DB%8C-%D8%AD%DB%8C%D8%AF%D8%B1%DB%8C-%D9%85%D8%AF%D9%84-%D8%AA%D8%A7%D8%B4%D9%88-bet-2024/"
 }
];

export interface PriceItemMeta { id: string; name: string; unit: string; group: string; spec: string; }
export const PRICE_ITEMS: PriceItemMeta[] = [
 {
  "id": "rice-ir",
  "name": "برنج ایرانی",
  "unit": "کیسهٔ ۱۰ کیلویی",
  "group": "برنج و روغن",
  "spec": "برنج صدری خوشپخت — کیسهٔ ۱۰ کیلویی"
 },
 {
  "id": "rice-fr",
  "name": "برنج پاکستانی",
  "unit": "کیسهٔ ۱۰ کیلویی",
  "group": "برنج و روغن",
  "spec": "برنج ۳۸۶ لذیذ — کیسهٔ ۱۰ کیلویی"
 },
 {
  "id": "oil-liq",
  "name": "روغن مایع",
  "unit": "بطری",
  "group": "برنج و روغن",
  "spec": "روغن پخت لادن — بطری ۱٫۵ لیتری"
 },
 {
  "id": "oil-solid",
  "name": "روغن جامد",
  "unit": "حلب ۵ کیلویی",
  "group": "برنج و روغن",
  "spec": "روغن جامد لادن — حلب ۵ کیلویی"
 },
 {
  "id": "lentil",
  "name": "عدس",
  "unit": "بستهٔ ۹۰۰ گرمی",
  "group": "حبوبات",
  "spec": "عدس همدل — بستهٔ ۹۰۰ گرمی"
 },
 {
  "id": "pinto",
  "name": "لوبیا چیتی",
  "unit": "بستهٔ ۹۰۰ گرمی",
  "group": "حبوبات",
  "spec": "لوبیا چیتی اعلا ایرانی خمین کشت‌چین پاک‌شده — بستهٔ ۹۰۰ گرمی"
 },
 {
  "id": "redbean",
  "name": "لوبیا قرمز",
  "unit": "بستهٔ ۹۰۰ گرمی",
  "group": "حبوبات",
  "spec": "لوبیا قرمز همدل — بستهٔ ۹۰۰ گرمی"
 },
 {
  "id": "whitebean",
  "name": "لوبیا سفید",
  "unit": "بستهٔ ۹۰۰ گرمی",
  "group": "حبوبات",
  "spec": "لوبیا سفید همدل — بستهٔ ۹۰۰ گرمی"
 },
 {
  "id": "splitpea",
  "name": "لپه",
  "unit": "بستهٔ ۹۰۰ گرمی",
  "group": "حبوبات",
  "spec": "لپه گلستان درجه‌یک — بستهٔ ۹۰۰ گرمی"
 },
 {
  "id": "chickpea",
  "name": "نخود",
  "unit": "بستهٔ ۹۰۰ گرمی",
  "group": "حبوبات",
  "spec": "نخود عالیا — بستهٔ ۹۰۰ گرمی"
 },
 {
  "id": "tuna",
  "name": "کنسرو ماهی تن",
  "unit": "قوطی ۱۸۰ گرمی",
  "group": "کنسرو و غذای آماده",
  "spec": "کنسرو ماهی تن گلکسی — قوطی ۱۸۰ گرمی"
 },
 {
  "id": "beans-can",
  "name": "کنسرو لوبیا چیتی",
  "unit": "قوطی ۴۰۰ گرمی",
  "group": "کنسرو و غذای آماده",
  "spec": "کنسرو لوبیا چیتی چین‌چین — قوطی ۴۰۰ گرمی"
 },
 {
  "id": "stew-can",
  "name": "کنسرو خورشت آماده",
  "unit": "قوطی ۲۵۰ گرمی",
  "group": "کنسرو و غذای آماده",
  "spec": "کنسرو خورشت آماده چین‌چین — قوطی ۲۵۰ گرمی"
 },
 {
  "id": "paste",
  "name": "رب گوجه‌فرنگی",
  "unit": "قوطی",
  "group": "کنسرو و غذای آماده",
  "spec": "رب گوجه‌فرنگی همدانیان — قوطی ۸۰۰ گرمی"
 },
 {
  "id": "pasta",
  "name": "ماکارونی",
  "unit": "بستهٔ ۷۰۰ گرمی",
  "group": "اقلام پک",
  "spec": "ماکارونی زر ماکارون — بستهٔ ۷۰۰ گرمی"
 },
 {
  "id": "sugar",
  "name": "شکر",
  "unit": "بستهٔ ۱ کیلویی",
  "group": "اقلام پک",
  "spec": "شکر سفید امیرکبیر — بستهٔ ۱ کیلویی"
 },
 {
  "id": "tea",
  "name": "چای خشک",
  "unit": "بستهٔ ۴۵۰ گرمی",
  "group": "اقلام پک",
  "spec": "چای گلستان — بستهٔ ۴۵۰ گرمی"
 },
 {
  "id": "dates",
  "name": "خرما",
  "unit": "جعبهٔ ۹۰۰ گرمی",
  "group": "اقلام پک",
  "spec": "خرمای مضافتی سحرخیز — جعبهٔ ۹۰۰ گرمی"
 },
 {
  "id": "water",
  "name": "آب معدنی",
  "unit": "بطری ۱٫۵ لیتری",
  "group": "اقلام پک",
  "spec": "آب معدنی دماوند — بطری ۱٫۵ لیتری"
 }
];
export const PRICE_GROUPS: string[] = [...new Set(PRICE_ITEMS.map((i) => i.group))];
