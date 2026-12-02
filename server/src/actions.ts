// Actions for سپر — سروردار (server-backed Separ).
//
// Server holds the shop (daily food prices, margin settings, the hidden
// affiliate link, the admin password hash and customer orders) and, since
// the login feature, user accounts: guests keep all personal household
// data (family, assets, bag, owner card) on their device in localStorage
// exactly as before, while a signed-in user's data is also stored under
// their own account (see the auth section below) so it follows them
// across devices and is never visible to anyone else.

import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { asc, desc, eq } from "drizzle-orm";
import * as schema from "./schema";

/* ------------------------------------------------------------------ */
/* Fixed price-table rows (mirrors the client catalogue in data/catalog.ts).
 * Most rows are public «قیمت روز» items refreshed daily from live Iranian
 * price sources; walnut / milkpowder / bread are pack staples priced
 * manually by the owner in admin.
 *
 * Every row offers THREE specific products — economy (کف), mid (متوسط) and
 * premium (سقف) — each a named brand + package size with its OWN exact
 * price, so the customer chooses between three exact prices, never a
 * range. The stored base price of a tier is the exact WHOLESALE
 * (بنکداری/عمده) price of that one package — never the consumer retail
 * price — so final price = wholesale + the owner's margin stays at or
 * below the market consumer price. `packUnits` is how many catalogue
 * units (kg / litre / piece) one package holds, so the shop's per-unit
 * price = package price ÷ packUnits. The owner can change every tier's
 * brand/weight (`label`), package size (`packUnits`) and minimum
 * wholesale quantity (`minQty`) in admin; those live in the
 * `product_specs` setting and fall back to the defaults below. Base
 * prices are stored in price_items under the key `<rowId>__<tier>`
 * (e.g. `rice-ir__mid`).
 *
 * EXCEPTION — عدس (lentil) has only TWO tiers (اقتصادی و متوسط): the
 * owner decided «فعلا عدس دو رده بمونه» (2026-11-25). Its premium tier
 * must not appear in the price table, the shop or admin, and no
 * `lentil__prem` price may be stored or ingested. See tiersForRow(). */
export type TierKey = "eco" | "mid" | "prem";
export const TIERS: TierKey[] = ["eco", "mid", "prem"];
/** Rows kept at two tiers only (اقتصادی و متوسط) by the owner's decision. */
const TWO_TIER_ROWS = new Set(["lentil"]);
/** The tiers a price row actually offers (lentil: eco + mid only). */
export function tiersForRow(id: string): TierKey[] {
  return TWO_TIER_ROWS.has(id) ? ["eco", "mid"] : TIERS;
}
export const TIER_LABELS: Record<TierKey, string> = { eco: "اقتصادی", mid: "متوسط", prem: "ممتاز" };
/** One specific product: brand+weight label, package size in catalogue
 * units, and the minimum wholesale purchase quantity (shown in admin). */
export interface TierSpec { label: string; packUnits: number; minQty: string }
export type ProductSpec = Record<TierKey, TierSpec>;
interface TierBase { label: string; packUnits: number }
const T = (label: string, packUnits: number): TierBase => ({ label, packUnits });

interface PriceRowMeta { id: string; name: string; unit: string; group: string; tiers: Record<TierKey, TierBase> }
const PRICE_ROWS: PriceRowMeta[] = [
  { id: "rice-ir", name: "برنج ایرانی", unit: "کیسهٔ ۱۰ کیلویی", group: "برنج و روغن", tiers: { eco: T("برنج خوشپخت دشت — کیسهٔ ۱۰ کیلویی", 10), mid: T("برنج صدری خوشپخت — کیسهٔ ۱۰ کیلویی", 10), prem: T("برنج هاشمی بهترینه — کیسهٔ ۱۰ کیلویی", 10) } },
  { id: "rice-fr", name: "برنج پاکستانی", unit: "کیسهٔ ۱۰ کیلویی", group: "برنج و روغن", tiers: { eco: T("برنج ۳۸۶ آراد — کیسهٔ ۱۰ کیلویی", 10), mid: T("برنج ۳۸۶ لذیذ — کیسهٔ ۱۰ کیلویی", 10), prem: T("برنج سوپرکرنل یزدان — کیسهٔ ۱۰ کیلویی", 10) } },
  { id: "oil-liq", name: "روغن مایع", unit: "بطری", group: "برنج و روغن", tiers: { eco: T("روغن پخت غنچه — بطری ۸۱۰ گرمی", 0.88), mid: T("روغن پخت لادن — بطری ۱٫۵ لیتری", 1.5), prem: T("روغن سرخ‌کردنی غنچه — بطری ۳ لیتری", 3) } },
  { id: "oil-solid", name: "روغن جامد", unit: "حلب ۵ کیلویی", group: "برنج و روغن", tiers: { eco: T("روغن جامد غنچه — حلب ۵ کیلویی", 5), mid: T("روغن جامد لادن — حلب ۵ کیلویی", 5), prem: T("روغن جامد لادن طلایی — حلب ۵ کیلویی", 5) } },
  { id: "lentil", name: "عدس", unit: "بستهٔ ۹۰۰ گرمی", group: "حبوبات", tiers: { eco: T("عدس گلستان — بستهٔ ۹۰۰ گرمی", 0.9), mid: T("عدس همدل — بستهٔ ۹۰۰ گرمی", 0.9), prem: T("عدس ریز گلستان — بستهٔ ۹۰۰ گرمی", 0.9) } },
  { id: "pinto", name: "لوبیا چیتی", unit: "بستهٔ ۹۰۰ گرمی", group: "حبوبات", tiers: { eco: T("لوبیا چیتی گلستان — بستهٔ ۹۰۰ گرمی", 0.9), mid: T("لوبیا چیتی اعلا ایرانی خمین کشت‌چین پاک‌شده — بستهٔ ۹۰۰ گرمی", 0.9), prem: T("لوبیا چیتی ارگانیک آبگینه — بستهٔ ۹۰۰ گرمی", 0.9) } },
  { id: "redbean", name: "لوبیا قرمز", unit: "بستهٔ ۹۰۰ گرمی", group: "حبوبات", tiers: { eco: T("لوبیا قرمز گلستان — بستهٔ ۹۰۰ گرمی", 0.9), mid: T("لوبیا قرمز همدل — بستهٔ ۹۰۰ گرمی", 0.9), prem: T("لوبیا قرمز ایرانی خمین اعلا کشت‌چین خوشپخت پاک‌شده — بستهٔ ۹۰۰ گرمی", 0.9) } },
  { id: "whitebean", name: "لوبیا سفید", unit: "بستهٔ ۹۰۰ گرمی", group: "حبوبات", tiers: { eco: T("لوبیا سفید گلستان — بستهٔ ۹۰۰ گرمی", 0.9), mid: T("لوبیا سفید همدل — بستهٔ ۹۰۰ گرمی", 0.9), prem: T("لوبیا سفید ایرانی اعلا خمین کشت‌چین یکدست پاک‌شده — بستهٔ ۹۰۰ گرمی", 0.9) } },
  { id: "splitpea", name: "لپه", unit: "بستهٔ ۹۰۰ گرمی", group: "حبوبات", tiers: { eco: T("لپه همدل — بستهٔ ۹۰۰ گرمی", 0.9), mid: T("لپه گلستان درجه‌یک — بستهٔ ۹۰۰ گرمی", 0.9), prem: T("لپه ریز اعلا کشت‌چین خوشپخت پاک‌شده — بستهٔ ۹۰۰ گرمی", 0.9) } },
  { id: "chickpea", name: "نخود", unit: "بستهٔ ۹۰۰ گرمی", group: "حبوبات", tiers: { eco: T("نخود گلستان — بستهٔ ۹۰۰ گرمی", 0.9), mid: T("نخود عالیا — بستهٔ ۹۰۰ گرمی", 0.9), prem: T("نخود ایرانی اعلا کرمانشاه کشت‌چین پاک‌شده — بستهٔ ۹۰۰ گرمی", 0.9) } },
  { id: "tuna", name: "کنسرو ماهی تن", unit: "قوطی ۱۸۰ گرمی", group: "کنسرو و غذای آماده", tiers: { eco: T("کنسرو ماهی تن طبیعت — قوطی ۱۸۰ گرمی", 1), mid: T("کنسرو ماهی تن گلکسی — قوطی ۱۸۰ گرمی", 1), prem: T("کنسرو ماهی تن شیلتون — قوطی ۱۸۰ گرمی", 1) } },
  { id: "beans-can", name: "کنسرو لوبیا چیتی", unit: "قوطی ۴۰۰ گرمی", group: "کنسرو و غذای آماده", tiers: { eco: T("کنسرو لوبیا چیتی طبیعت — قوطی ۴۰۰ گرمی", 1), mid: T("کنسرو لوبیا چیتی چین‌چین — قوطی ۴۰۰ گرمی", 1), prem: T("کنسرو لوبیا چیتی دلپذیر — قوطی ۴۰۰ گرمی", 1) } },
  { id: "stew-can", name: "کنسرو خورشت آماده", unit: "قوطی ۲۵۰ گرمی", group: "کنسرو و غذای آماده", tiers: { eco: T("کنسرو خورشت آماده طبیعت — قوطی ۲۵۰ گرمی", 1), mid: T("کنسرو خورشت آماده چین‌چین — قوطی ۲۵۰ گرمی", 1), prem: T("کنسرو خورشت آماده دلپذیر — قوطی ۲۵۰ گرمی", 1) } },
  { id: "paste", name: "رب گوجه‌فرنگی", unit: "قوطی", group: "کنسرو و غذای آماده", tiers: { eco: T("رب گوجه‌فرنگی فامیلا — قوطی ۸۱۰ گرمی", 1), mid: T("رب گوجه‌فرنگی همدانیان — قوطی ۸۰۰ گرمی", 1), prem: T("رب گوجه‌فرنگی روژین — قوطی ۸۰۰ گرمی", 1) } },
  { id: "pasta", name: "ماکارونی", unit: "بستهٔ ۷۰۰ گرمی", group: "اقلام پک", tiers: { eco: T("ماکارونی تک ماکارون — بستهٔ ۷۰۰ گرمی", 0.7), mid: T("ماکارونی زر ماکارون — بستهٔ ۷۰۰ گرمی", 0.7), prem: T("ماکارونی مک — بستهٔ ۷۰۰ گرمی", 0.7) } },
  { id: "sugar", name: "شکر", unit: "بستهٔ ۱ کیلویی", group: "اقلام پک", tiers: { eco: T("شکر سفید هفت‌تپه — بستهٔ ۱ کیلویی", 1), mid: T("شکر سفید امیرکبیر — بستهٔ ۱ کیلویی", 1), prem: T("شکر سفید کارون — بستهٔ ۱ کیلویی", 1) } },
  { id: "tea", name: "چای خشک", unit: "بستهٔ ۴۵۰ گرمی", group: "اقلام پک", tiers: { eco: T("چای سیاه شهرزاد — بستهٔ ۴۵۰ گرمی", 0.45), mid: T("چای گلستان — بستهٔ ۴۵۰ گرمی", 0.45), prem: T("چای احمد — بستهٔ ۴۵۰ گرمی", 0.45) } },
  { id: "dates", name: "خرما", unit: "جعبهٔ ۹۰۰ گرمی", group: "اقلام پک", tiers: { eco: T("خرمای مضافتی کریستال — جعبهٔ ۹۰۰ گرمی", 0.9), mid: T("خرمای مضافتی سحرخیز — جعبهٔ ۹۰۰ گرمی", 0.9), prem: T("خرمای پیارم سحرخیز — جعبهٔ ۹۰۰ گرمی", 0.9) } },
  { id: "water", name: "آب معدنی", unit: "بطری ۱٫۵ لیتری", group: "اقلام پک", tiers: { eco: T("آب معدنی میوا — بطری ۱٫۵ لیتری", 1.5), mid: T("آب معدنی دماوند — بطری ۱٫۵ لیتری", 1.5), prem: T("آب معدنی واتا — بطری ۱٫۵ لیتری", 1.5) } },
  { id: "walnut", name: "گردو", unit: "بستهٔ ۵۰۰ گرمی", group: "اقلام پک", tiers: { eco: T("گردوی پوست‌کنده آفتاب — بستهٔ ۵۰۰ گرمی", 0.5), mid: T("مغز گردو آفتاب — بستهٔ ۵۰۰ گرمی", 0.5), prem: T("مغز گردوی ارگانیک آبگینه — بستهٔ ۵۰۰ گرمی", 0.5) } },
  { id: "milkpowder", name: "شیر خشک کامل", unit: "قوطی ۴۰۰ گرمی", group: "اقلام پک", tiers: { eco: T("شیر خشک کامل پگاه — قوطی ۴۰۰ گرمی", 0.4), mid: T("شیر خشک کامل رامک — قوطی ۴۰۰ گرمی", 0.4), prem: T("شیر خشک کامل نستله نیدو — قوطی ۴۰۰ گرمی", 0.4) } },
  { id: "bread", name: "نان لواش", unit: "بستهٔ ۵ عددی", group: "اقلام پک", tiers: { eco: T("نان لواش سه‌نان — بستهٔ ۵ عددی", 5), mid: T("نان لواش نان سحر — بستهٔ ۵ عددی", 5), prem: T("نان لواش سنتی سحر — بستهٔ ۵ عددی", 5) } },
];
const PRICE_IDS = new Set(PRICE_ROWS.map((r) => r.id));
/** price_items key for one row+tier, e.g. `lentil__eco`. */
const tierPriceKey = (id: string, tier: TierKey): string => id + "__" + tier;
const TIER_PRICE_IDS = new Set(PRICE_ROWS.flatMap((r) => tiersForRow(r.id).map((t) => tierPriceKey(r.id, t))));

/* ------------------------------------------------------------------ */
/* Emergency-gear products sold directly in the shop (فروش مستقیم).
 * Each is ONE specific branded product (no tiers), priced by the same
 * automatic machine as the food: the stored base price is its exact
 * WHOLESALE price and the final price = wholesale + the owner's margin
 * (base margin, or the «وسایل اضطراری» group override). The machine
 * looks for them on the sources where their wholesale prices were
 * actually found before (see `hint`): بابساطی for the Owali powerbanks,
 * پخش عمدهٔ همتانوین for the Earldam, استوک امین (the direct Small Sun
 * importer) for the flashlights, ترب wholesale for the Royal bag.
 * These are separate from the 10 affiliate gear items in the client
 * catalogue, which keep their Digikala buy route untouched. */
export const GEAR_GROUP = "وسایل اضطراری";
export interface GearRowMeta { id: string; name: string; label: string; unit: string; hint: string }
const GEAR_ROWS: GearRowMeta[] = [
  { id: "gear-pb-owali300", name: "پاوربانک اوالی", label: "پاوربانک اوالی iPower 300 — ظرفیت ۲۰۰۰۰ میلی‌آمپر", unit: "عدد", hint: "بابساطی — قیمت عمدهٔ پاوربانک اوالی آن‌جا پیدا شد" },
  { id: "gear-pb-owali200", name: "پاوربانک اوالی", label: "پاوربانک اوالی iPower 200 — ظرفیت ۲۰۰۰۰ میلی‌آمپر", unit: "عدد", hint: "بابساطی — قیمت عمدهٔ پاوربانک اوالی آن‌جا پیدا شد" },
  { id: "gear-pb-earldam", name: "پاوربانک ارلدام", label: "پاوربانک ارلدام PD22 — ظرفیت ۲۰۰۰۰ میلی‌آمپر", unit: "عدد", hint: "پخش عمدهٔ همتانوین (بندر گناوه) — قیمت عمدهٔ ارلدام آن‌جا پیدا شد؛ بعد بابساطی و ترب" },
  { id: "gear-fl-smallsun-t229", name: "چراغ‌قوه اسمال سان", label: "چراغ‌قوه اسمال سان T229 پلیسی دسته‌دار", unit: "عدد", hint: "استوک امین — واردکنندهٔ مستقیم اسمال سان، «به قیمت عمده»" },
  { id: "gear-fl-smallsun-x3", name: "چراغ‌قوه اسمال سان", label: "چراغ‌قوه اسمال سان X3 پلیسی دسته‌دار", unit: "عدد", hint: "استوک امین — واردکنندهٔ مستقیم اسمال سان، «به قیمت عمده»" },
  { id: "gear-fl-smallsun-t222", name: "چراغ‌قوه اسمال سان", label: "چراغ‌قوه اسمال سان T222 پلیسی دسته‌دار", unit: "عدد", hint: "استوک امین — واردکنندهٔ مستقیم اسمال سان، «به قیمت عمده»" },
  { id: "gear-bag-royal", name: "کیف کمک‌های اولیه رویال", label: "کیف کمک‌های اولیهٔ خالی رویال — فروش عمده", unit: "عدد", hint: "ترب — این کیف فقط به‌صورت عمده عرضه می‌شود و قیمت عمده‌اش آن‌جا پیدا شد" },
];
const GEAR_IDS = new Set(GEAR_ROWS.map((g) => g.id));
/** Every key the price machine / admin may write into price_items. */
const ALL_PRICE_IDS = new Set([...TIER_PRICE_IDS, ...GEAR_IDS]);

/** Human label for any price_items key (tier key or gear id), used in the
 * admin refresh report. */
function labelForPriceId(id: string, specs: Record<string, ProductSpec>): string {
  const gear = GEAR_ROWS.find((g) => g.id === id);
  if (gear) return gear.label;
  const idx = id.lastIndexOf("__");
  if (idx > 0) {
    const rowId = id.slice(0, idx);
    const tier = id.slice(idx + 2) as TierKey;
    const meta = PRICE_ROWS.find((r) => r.id === rowId);
    const spec = specs[rowId]?.[tier]?.label ?? meta?.tiers[tier]?.label;
    if (meta && spec) return spec + " (" + TIER_LABELS[tier] + ")";
  }
  return id;
}

/** Default minimum wholesale purchase per row (owner-editable in admin). */
const ROW_MIN_QTY: Record<string, string> = {
  "rice-ir": "۵۰۰ کیلو",
  "rice-fr": "۵۰۰ کیلو",
  "oil-liq": "۲۰ عدد",
  "oil-solid": "۲۰ حلب",
  lentil: "۱۲ بسته (یک کارتن)",
  pinto: "۱۲ بسته (یک کارتن)",
  redbean: "۱۲ بسته (یک کارتن)",
  whitebean: "۱۲ بسته (یک کارتن)",
  splitpea: "۱۲ بسته (یک کارتن)",
  chickpea: "۱۲ بسته (یک کارتن)",
  tuna: "۲۴ عدد (یک کارتن)",
  "beans-can": "۲۴ عدد (یک کارتن)",
  "stew-can": "۲۴ عدد (یک کارتن)",
  paste: "۲۴ عدد (یک کارتن)",
  pasta: "۵۰ بسته",
  sugar: "۲۰۰ کیلو",
  tea: "۵۰ بسته",
  dates: "۱۰۰ کیلو",
  water: "۱۰۰ بطری",
  walnut: "۵۰ کیلو",
  milkpowder: "۴۸ قوطی",
  bread: "۱۰۰ بسته",
};

function defaultSpecs(): Record<string, ProductSpec> {
  const out: Record<string, ProductSpec> = {};
  for (const r of PRICE_ROWS) {
    const mq = ROW_MIN_QTY[r.id] ?? "";
    out[r.id] = {
      eco: { ...r.tiers.eco, minQty: mq },
      mid: { ...r.tiers.mid, minQty: mq },
      prem: { ...r.tiers.prem, minQty: mq },
    };
  }
  return out;
}

/* Catalogue food items sold in the shop: id → display name + unit.
 * (Mirrors the food/water part of the client CATALOG.) */
const SELLABLE: Record<string, { name: string; unit: string }> = {
  water: { name: "آب معدنی", unit: "لیتر" },
  rice: { name: "برنج سفید خام", unit: "کیلوگرم" },
  brownrice: { name: "برنج قهوه‌ای خام", unit: "کیلوگرم" },
  pasta: { name: "ماکارونی خشک", unit: "کیلوگرم" },
  vermicelli: { name: "رشته خشک (ورمیشل)", unit: "کیلوگرم" },
  flour: { name: "آرد گندم", unit: "کیلوگرم" },
  oats: { name: "جو دوسر پرک", unit: "کیلوگرم" },
  bulgur: { name: "بلغور گندم", unit: "کیلوگرم" },
  barley: { name: "جو پوست‌کنده خشک", unit: "کیلوگرم" },
  cornmeal: { name: "آرد ذرت", unit: "کیلوگرم" },
  lentil: { name: "عدس سبز خشک", unit: "کیلوگرم" },
  redlentil: { name: "دال عدس (عدس قرمز)", unit: "کیلوگرم" },
  pinto: { name: "لوبیا چیتی خشک", unit: "کیلوگرم" },
  redbean: { name: "لوبیا قرمز خشک", unit: "کیلوگرم" },
  whitebean: { name: "لوبیا سفید خشک", unit: "کیلوگرم" },
  chickpea: { name: "نخود خشک", unit: "کیلوگرم" },
  splitpea: { name: "لپه خشک", unit: "کیلوگرم" },
  mung: { name: "ماش خشک", unit: "کیلوگرم" },
  soy: { name: "سویا خشک (پروتئین بالا)", unit: "کیلوگرم" },
  tuna_oil: { name: "کنسرو ماهی تن در روغن", unit: "قوطی" },
  tuna_water: { name: "کنسرو ماهی تن در آب", unit: "قوطی" },
  sardine: { name: "کنسرو ساردین در روغن", unit: "قوطی" },
  sardine_tom: { name: "کنسرو ساردین در سس گوجه", unit: "قوطی" },
  salmon_can: { name: "کنسرو ماهی سالمون در آب", unit: "قوطی" },
  chicken_can: { name: "کنسرو خوراک مرغ آماده", unit: "قوطی" },
  beef_can: { name: "کنسرو خوراک گوشت آماده", unit: "قوطی" },
  beans_can: { name: "کنسرو لوبیا چیتی در سس گوجه", unit: "قوطی" },
  adasi_can: { name: "کنسرو عدسی آماده", unit: "قوطی" },
  stew_can: { name: "کنسرو خورشت آماده (قیمه / قورمه‌سبزی)", unit: "قوطی" },
  bademjan_can: { name: "کنسرو خوراک بادمجان", unit: "قوطی" },
  corn_can: { name: "کنسرو ذرت شیرین", unit: "قوطی" },
  peas_can: { name: "کنسرو نخودفرنگی", unit: "قوطی" },
  greenbean_can: { name: "کنسرو لوبیا سبز", unit: "قوطی" },
  mushroom_can: { name: "کنسرو قارچ", unit: "قوطی" },
  paste_can: { name: "کنسرو رب گوجه‌فرنگی", unit: "قوطی" },
  oil: { name: "روغن مایع (آفتابگردان)", unit: "لیتر" },
  oliveoil: { name: "روغن زیتون", unit: "لیتر" },
  solidoil: { name: "روغن جامد", unit: "کیلوگرم" },
  tahini: { name: "ارده (کره کنجد)", unit: "کیلوگرم" },
  walnut: { name: "گردو", unit: "کیلوگرم" },
  almond: { name: "بادام درختی", unit: "کیلوگرم" },
  pistachio: { name: "پسته", unit: "کیلوگرم" },
  hazelnut: { name: "فندق", unit: "کیلوگرم" },
  cashew: { name: "بادام هندی", unit: "کیلوگرم" },
  sunseed: { name: "تخمه آفتابگردان", unit: "کیلوگرم" },
  sesame: { name: "کنجد", unit: "کیلوگرم" },
  peanutbutter: { name: "کره بادام‌زمینی", unit: "کیلوگرم" },
  dates: { name: "خرما", unit: "کیلوگرم" },
  raisin: { name: "کشمش", unit: "کیلوگرم" },
  fig: { name: "انجیر خشک", unit: "کیلوگرم" },
  apricot: { name: "برگه زردآلو خشک", unit: "کیلوگرم" },
  milkpowder: { name: "شیر خشک کامل", unit: "کیلوگرم" },
  milkpowder_lf: { name: "شیر خشک کم‌چرب", unit: "کیلوگرم" },
  condensed: { name: "کنسرو شیر تغلیظ‌شده شیرین (شیر عسلی)", unit: "قوطی" },
  sugar: { name: "شکر سفید", unit: "کیلوگرم" },
  ghande: { name: "قند حبه‌ای", unit: "کیلوگرم" },
  honey: { name: "عسل طبیعی", unit: "کیلوگرم" },
  datesyrup: { name: "شیره خرما / انگور", unit: "کیلوگرم" },
  jam: { name: "مربا (شیشه ۳۰۰ گرمی)", unit: "عدد" },
  salt: { name: "نمک خوراکی", unit: "کیلوگرم" },
  tea: { name: "چای خشک", unit: "کیلوگرم" },
  coffee: { name: "پودر قهوه فوری", unit: "بسته" },
  bread: { name: "نان لواش", unit: "عدد" },
  biscuit: { name: "بیسکویت ساده", unit: "بسته" },
  cracker: { name: "کراکر نمکی", unit: "بسته" },
  chocolate: { name: "شکلات تلخ", unit: "بسته" },
  soup: { name: "پودر سوپ فوری", unit: "بسته" },
};

/* Daily-price → catalogue mapping: each catalogue item is priced from one
 * specific product (price row). The row's stored price is the exact price
 * of one package, so the catalogue per-unit price = package price ÷ the
 * row's packUnits (e.g. pasta's 700 g pack price ÷ 0.7 = price per kg;
 * mineral water's 1.5 L bottle price ÷ 1.5 = price per litre). */
const PRICE_MAP: Record<string, string> = {
  rice: "rice-fr",
  brownrice: "rice-fr",
  pasta: "pasta",
  vermicelli: "pasta",
  lentil: "lentil",
  redlentil: "lentil",
  pinto: "pinto",
  redbean: "redbean",
  whitebean: "whitebean",
  splitpea: "splitpea",
  chickpea: "chickpea",
  oil: "oil-liq",
  oliveoil: "oil-liq",
  solidoil: "oil-solid",
  tuna_oil: "tuna",
  tuna_water: "tuna",
  beans_can: "beans-can",
  adasi_can: "beans-can",
  stew_can: "stew-can",
  paste_can: "paste",
  sugar: "sugar",
  ghande: "sugar",
  tea: "tea",
  dates: "dates",
  water: "water",
  walnut: "walnut",
  milkpowder: "milkpowder",
  milkpowder_lf: "milkpowder",
  bread: "bread",
};

/* Ready food packs (per one person) — mirrors client FOOD_PACKS. */
const FOOD_PACKS: Record<string, { name: string; items: [string, number][] }> = {
  "pack-eco": {
    name: "پک بقای اقتصادی — ۷ روزه",
    items: [["rice", 1.5], ["lentil", 0.8], ["oil", 0.3], ["dates", 0.5], ["bread", 8], ["water", 21]],
  },
  "pack-std": {
    name: "پک استاندارد — ۱۴ روزه",
    items: [["rice", 3], ["pasta", 1], ["lentil", 1], ["oil", 0.7], ["dates", 0.5], ["tuna_oil", 2], ["beans_can", 2], ["walnut", 0.3], ["water", 42]],
  },
  "pack-full": {
    name: "پک کامل — ۳۰ روزه",
    items: [["rice", 5], ["pasta", 2], ["pinto", 2], ["lentil", 2], ["oil", 1.5], ["milkpowder", 0.5], ["walnut", 0.5], ["dates", 1], ["sugar", 0.5], ["tuna_oil", 3], ["beans_can", 2], ["stew_can", 2], ["water", 90]],
  },
};

/* Medicine packs: priced manually by the owner in admin (settings
 * pack_prices), exactly as in the current version of the app. */
const MED_PACKS: Record<string, { name: string }> = {
  "med-base": { name: "پک دارویی پایه — هر نفر" },
  "med-full": { name: "پک دارویی کامل — هر نفر" },
};

const DEFAULT_AFF_LINK = "https://aflo.ir/5Z74dlOaDR?p={redirect_to}";

/* ------------------------------------------------------------------ */
type Db = ReturnType<Ctx["db"]>;

async function getSetting(db: Db, key: string): Promise<string | null> {
  const rows = await db.select().from(schema.settings).where(eq(schema.settings.key, key)).limit(1);
  return rows[0]?.value ?? null;
}
async function setSetting(db: Db, key: string, value: string) {
  await db
    .insert(schema.settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value } });
}
async function getJson<T>(db: Db, key: string, fallback: T): Promise<T> {
  const raw = await getSetting(db, key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface Margins { base: number; groups: Record<string, number> }
async function loadMargins(db: Db): Promise<Margins> {
  return getJson<Margins>(db, "margins", { base: 0, groups: {} });
}
function marginFor(margins: Margins, group: string): number {
  const g = margins.groups[group];
  return typeof g === "number" && g >= 0 ? g : margins.base;
}
/** Final customer price: base + margin, rounded to the nearest 100 تومان. */
function finalPrice(base: number, marginPct: number): number {
  if (!(base > 0)) return 0;
  return Math.round((base * (1 + marginPct / 100)) / 100) * 100;
}

async function loadBasePrices(db: Db): Promise<Record<string, number>> {
  const rows = await db.select().from(schema.priceItems);
  const out: Record<string, number> = {};
  for (const r of rows) out[r.itemKey] = r.basePrice;
  return out;
}

/** Per-price provenance: which live source the machine took the price
 * from and when it was last written. */
interface PriceMeta { source: string; updatedAt: string | null }
async function loadPriceMeta(db: Db): Promise<Record<string, PriceMeta>> {
  const rows = await db.select().from(schema.priceItems);
  const out: Record<string, PriceMeta> = {};
  for (const r of rows) {
    out[r.itemKey] = {
      source: r.source ?? "",
      updatedAt: r.updatedAt ? r.updatedAt.toISOString() : null,
    };
  }
  return out;
}

/** The last automatic-refresh run's report, stored by ingestPrices in the
 * `refresh_report` setting and shown in admin: what was updated (with its
 * source) and what could not be updated today, with the reason. */
export interface RefreshReport {
  at: string;
  updated: { id: string; label: string; price: number; source: string }[];
  missed: { id: string; label: string; reason: string }[];
}

/** Loads the editable product definitions, merged over the defaults. */
async function loadSpecs(db: Db): Promise<Record<string, ProductSpec>> {
  const stored = await getJson<Record<string, unknown>>(db, "product_specs", {});
  const out = defaultSpecs();
  for (const r of PRICE_ROWS) {
    const row = out[r.id];
    if (!row) continue;
    const s = stored[r.id] as Record<string, unknown> | undefined;
    if (!s || typeof s !== "object") continue;
    /* Legacy single-product shape {label, packUnits} counts as the mid tier. */
    if (typeof s.label === "string" && typeof s.packUnits === "number") {
      if (s.label.trim() && s.packUnits > 0) {
        row.mid = { label: s.label.trim(), packUnits: s.packUnits, minQty: row.mid.minQty };
      }
      continue;
    }
    for (const t of TIERS) {
      const ts = s[t] as TierSpec | undefined;
      if (ts && typeof ts.label === "string" && ts.label.trim() && typeof ts.packUnits === "number" && ts.packUnits > 0) {
        row[t] = {
          label: ts.label.trim(),
          packUnits: ts.packUnits,
          minQty: typeof ts.minQty === "string" && ts.minQty.trim() ? ts.minQty.trim() : row[t].minQty,
        };
      }
    }
  }
  return out;
}

/** Final unit price (تومان) for one catalogue item at exactly one tier,
 * or null when that tier is unpriced. */
function exactTierPrice(
  catalogId: string,
  basePrices: Record<string, number>,
  overrides: Record<string, number>,
  margins: Margins,
  specs: Record<string, ProductSpec>,
  tier: TierKey,
): number | null {
  if (tier === "mid") {
    const override = overrides[catalogId];
    if (typeof override === "number" && override > 0) {
      return finalPrice(override, margins.base);
    }
  }
  const priceId = PRICE_MAP[catalogId];
  if (!priceId) return null;
  /* A tier the row does not offer (e.g. ممتاز عدس) never has a price. */
  if (!tiersForRow(priceId).includes(tier)) return null;
  const base = basePrices[tierPriceKey(priceId, tier)];
  if (!base || base <= 0) return null;
  const meta = PRICE_ROWS.find((r) => r.id === priceId);
  const group = meta?.group ?? "";
  const packUnits = specs[priceId]?.[tier].packUnits ?? meta?.tiers[tier].packUnits ?? 1;
  return finalPrice(base / packUnits, marginFor(margins, group));
}

/** Resolves a usable price for one catalogue item: the requested tier
 * first; when that tier is unpriced but another tier of the same product
 * row is priced, falls back to that tier (متوسط، اقتصادی، ممتاز order) and
 * reports which tier supplied the price, so order labels name the product
 * that was actually priced. Returns null only when no tier is priced. */
function resolveCatalogPrice(
  catalogId: string,
  basePrices: Record<string, number>,
  overrides: Record<string, number>,
  margins: Margins,
  specs: Record<string, ProductSpec>,
  tier: TierKey = "mid",
): { price: number; tier: TierKey } | null {
  const exact = exactTierPrice(catalogId, basePrices, overrides, margins, specs, tier);
  if (exact !== null) return { price: exact, tier };
  for (const t of ["mid", "eco", "prem"] as TierKey[]) {
    if (t === tier) continue;
    const p = exactTierPrice(catalogId, basePrices, overrides, margins, specs, t);
    if (p !== null) return { price: p, tier: t };
  }
  return null;
}

/** Default final unit price (تومان) for one catalogue item (mid tier,
 * falling back to any priced tier of the same product), or null when the
 * product has no priced tier at all. */
function catalogFinalPrice(
  catalogId: string,
  basePrices: Record<string, number>,
  overrides: Record<string, number>,
  margins: Margins,
  specs: Record<string, ProductSpec>,
): number | null {
  return resolveCatalogPrice(catalogId, basePrices, overrides, margins, specs, "mid")?.price ?? null;
}

function packFinalPrice(
  packId: string,
  basePrices: Record<string, number>,
  overrides: Record<string, number>,
  margins: Margins,
  specs: Record<string, ProductSpec>,
): number | null {
  const pack = FOOD_PACKS[packId];
  if (!pack) return null;
  let total = 0;
  for (const [itemId, qty] of pack.items) {
    const p = catalogFinalPrice(itemId, basePrices, overrides, margins, specs);
    if (p === null) return null;
    total += p * qty;
  }
  return Math.round(total / 100) * 100;
}

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function checkAdmin(db: Db, password: string): Promise<boolean> {
  const hash = await getSetting(db, "admin_pass_hash");
  if (!hash) return false;
  return (await sha256Hex(password)) === hash;
}

/* ------------------------------------------------------------------ */
/* User accounts (ورود و ثبت‌نام) — added 2026-11-29 at the owner's
 * request: «میخوام حالت login بزارم برای سایت که اطلاعات هر شخصی برای
 * خودش ثبت بشه — با شماره موبایل و حساب گوگل، حالا هر کدوم که خودشون
 * انتخاب کردن», with a registration step BEFORE sign-in: «اول باید ثبت
 * نام کنن: قبل از ورود، یک مرحلهٔ ثبت‌نام باشد. با شماره موبایل
 * ثبت‌نام با کد پیامکی تایید شود، با گوگل ثبت‌نام با حساب گوگل انجام
 * شود. کسی که حساب ندارد اول ثبت‌نام کند، بعد وارد شود.»
 *
 * Guests keep using the app exactly as before with on-device data. A
 * signed-in user's personal data lives in `user_data`, keyed by their
 * account, and is only ever read/written with their own session token.
 *
 * Provider settings (SMS gateway + Google client) live ONLY in the
 * hidden admin settings (`auth_settings`), never in front of users:
 * - SMS: when `smsApiUrl` + `smsApiKey` are set, the verification code is
 *   sent through that gateway (JSON POST {to, text, sender?} with a
 *   Bearer key). Until the owner connects a gateway, no real SMS can be
 *   sent, so the code is returned to the client and shown on the
 *   sign-in page as a clearly-labelled test code (`smsConfigured:false`)
 *   — the flow stays fully usable and testable, and the moment a real
 *   gateway is saved the code is only ever sent by SMS.
 * - Google: the client uses Google Identity Services with the owner's
 *   `googleClientId` and sends the resulting ID token here; the server
 *   verifies it against Google's tokeninfo endpoint and checks the
 *   audience. Until a client id is saved, Google sign-in is reported as
 *   not configured and the client disables that button honestly. */

export interface AuthSettings {
  smsApiUrl: string;
  smsApiKey: string;
  smsSender: string;
  googleClientId: string;
  googleRedirectUri: string;
}
const DEFAULT_AUTH_SETTINGS: AuthSettings = {
  smsApiUrl: "",
  smsApiKey: "",
  smsSender: "",
  googleClientId: "",
  googleRedirectUri: "",
};
async function loadAuthSettings(db: Db): Promise<AuthSettings> {
  const stored = await getJson<Partial<AuthSettings>>(db, "auth_settings", {});
  return {
    smsApiUrl: typeof stored.smsApiUrl === "string" ? stored.smsApiUrl : "",
    smsApiKey: typeof stored.smsApiKey === "string" ? stored.smsApiKey : "",
    smsSender: typeof stored.smsSender === "string" ? stored.smsSender : "",
    googleClientId: typeof stored.googleClientId === "string" ? stored.googleClientId : "",
    googleRedirectUri: typeof stored.googleRedirectUri === "string" ? stored.googleRedirectUri : "",
  };
}
function smsConfigured(s: AuthSettings): boolean {
  return /^https?:\/\/\S+$/i.test(s.smsApiUrl.trim()) && s.smsApiKey.trim().length > 0;
}

/** Normalises an Iranian mobile number to 09xxxxxxxxx, or null. Accepts
 * Persian/Arabic digits, +98 / 0098 / 98 prefixes and separators. */
function normalizePhone(raw: string): string | null {
  let s = raw
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[\s\-()]/g, "");
  if (s.startsWith("+98")) s = "0" + s.slice(3);
  else if (s.startsWith("0098")) s = "0" + s.slice(4);
  else if (/^98\d{10}$/.test(s)) s = "0" + s.slice(2);
  return /^09\d{9}$/.test(s) ? s : null;
}

const SESSION_TTL_MS = 90 * 24 * 60 * 60 * 1000;
const SMS_CODE_TTL_MS = 5 * 60 * 1000;
const SMS_MAX_ATTEMPTS = 5;

type UserRow = typeof schema.users.$inferSelect;
function publicUser(u: UserRow): { id: number; phone: string; email: string; displayName: string; provider: string } {
  return {
    id: u.id,
    phone: u.phone ?? "",
    email: u.email,
    displayName: u.displayName,
    provider: u.phone ? "phone" : "google",
  };
}
async function createSession(db: Db, userId: number): Promise<string> {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const token = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  const now = new Date();
  await db.insert(schema.sessions).values({
    tokenHash: await sha256Hex(token),
    userId,
    expiresAt: new Date(now.getTime() + SESSION_TTL_MS),
    createdAt: now,
  });
  return token;
}
async function userForToken(db: Db, token: string): Promise<UserRow | null> {
  if (!token || token.length > 200) return null;
  const hash = await sha256Hex(token);
  const rows = await db.select().from(schema.sessions).where(eq(schema.sessions.tokenHash, hash)).limit(1);
  const sess = rows[0];
  if (!sess) return null;
  if (sess.expiresAt.getTime() <= Date.now()) {
    await db.delete(schema.sessions).where(eq(schema.sessions.tokenHash, hash));
    return null;
  }
  const users = await db.select().from(schema.users).where(eq(schema.users.id, sess.userId)).limit(1);
  return users[0] ?? null;
}
async function findUserByPhone(db: Db, phone: string): Promise<UserRow | null> {
  const rows = await db.select().from(schema.users).where(eq(schema.users.phone, phone)).limit(1);
  return rows[0] ?? null;
}
async function findUserByGoogleSub(db: Db, sub: string): Promise<UserRow | null> {
  const rows = await db.select().from(schema.users).where(eq(schema.users.googleSub, sub)).limit(1);
  return rows[0] ?? null;
}

/** Sends the verification code through the owner's SMS gateway. Returns
 * true only when the gateway accepted the message. */
async function sendSmsCode(s: AuthSettings, phone: string, code: string): Promise<boolean> {
  try {
    const res = await fetch(s.smsApiUrl.trim(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + s.smsApiKey.trim(),
      },
      body: JSON.stringify({
        to: phone,
        mobile: phone,
        text: "کد تایید سپر: " + code + "\nاین کد ۵ دقیقه اعتبار دارد.",
        message: "کد تایید سپر: " + code + "\nاین کد ۵ دقیقه اعتبار دارد.",
        ...(s.smsSender.trim() ? { sender: s.smsSender.trim(), from: s.smsSender.trim() } : {}),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

const authUserOut = z.object({
  id: z.number(),
  phone: z.string(),
  email: z.string(),
  displayName: z.string(),
  provider: z.string(),
});
const authSettingsZ = z.object({
  smsApiUrl: z.string().trim().max(400),
  smsApiKey: z.string().trim().max(300),
  smsSender: z.string().trim().max(60),
  googleClientId: z.string().trim().max(200),
  googleRedirectUri: z.string().trim().max(400),
});

/* ------------------------------------------------------------------ */
const priceItemOut = z.object({
  id: z.string(),
  tier: z.enum(["eco", "mid", "prem"]),
  name: z.string(),
  unit: z.string(),
  group: z.string(),
  spec: z.string(),
  finalPrice: z.number(),
  /** Live source this price came from ("" when typed in manually). */
  source: z.string(),
  /** When this exact price was last written (ISO), or null if never. */
  updatedAt: z.string().nullable(),
});
const gearItemOut = z.object({
  id: z.string(),
  name: z.string(),
  label: z.string(),
  unit: z.string(),
  finalPrice: z.number(),
  source: z.string(),
  updatedAt: z.string().nullable(),
});
const tierSpecZ = z.object({ label: z.string(), packUnits: z.number(), minQty: z.string() });
const productSpecZ = z.object({ eco: tierSpecZ, mid: tierSpecZ, prem: tierSpecZ });
const tierPriceMap = z.record(z.enum(["eco", "mid", "prem"]), z.number().nullable());
const tierSpecMap = z.record(z.enum(["eco", "mid", "prem"]), z.string().nullable());
const shopDataResponse = z.object({
  priceItems: z.array(priceItemOut),
  gearItems: z.array(gearItemOut),
  pricesUpdatedAt: z.string().nullable(),
  catalogPrices: z.record(z.string(), z.number().nullable()),
  catalogSpecs: z.record(z.string(), z.string().nullable()),
  catalogTierPrices: z.record(z.string(), tierPriceMap),
  catalogTierSpecs: z.record(z.string(), tierSpecMap),
  packPrices: z.record(z.string(), z.number().nullable()),
  medPackPrices: z.record(z.string(), z.number().nullable()),
  affLink: z.string(),
});

async function buildShopData(ctx: Ctx): Promise<z.infer<typeof shopDataResponse>> {
  const db = ctx.db<typeof schema>();
  const [basePrices, margins, overrides, affLink, updatedAt, medPrices, specs, priceMeta] = await Promise.all([
    loadBasePrices(db),
    loadMargins(db),
    getJson<Record<string, number>>(db, "catalog_overrides", {}),
    getSetting(db, "aff_link"),
    getSetting(db, "prices_updated_at"),
    getJson<Record<string, number>>(db, "pack_prices", {}),
    loadSpecs(db),
    loadPriceMeta(db),
  ]);
  const priceItems = PRICE_ROWS.flatMap((r) =>
    tiersForRow(r.id).map((t) => {
      const key = tierPriceKey(r.id, t);
      return {
        id: r.id,
        tier: t,
        name: r.name,
        unit: r.unit,
        group: r.group,
        spec: specs[r.id]?.[t].label ?? r.tiers[t].label,
        finalPrice: finalPrice(basePrices[key] ?? 0, marginFor(margins, r.group)),
        source: priceMeta[key]?.source ?? "",
        updatedAt: priceMeta[key]?.updatedAt ?? null,
      };
    }),
  );
  const gearItems = GEAR_ROWS.map((g) => ({
    id: g.id,
    name: g.name,
    label: g.label,
    unit: g.unit,
    finalPrice: finalPrice(basePrices[g.id] ?? 0, marginFor(margins, GEAR_GROUP)),
    source: priceMeta[g.id]?.source ?? "",
    updatedAt: priceMeta[g.id]?.updatedAt ?? null,
  }));
  const catalogPrices: Record<string, number | null> = {};
  const catalogSpecs: Record<string, string | null> = {};
  const catalogTierPrices: Record<string, Record<TierKey, number | null>> = {};
  const catalogTierSpecs: Record<string, Record<TierKey, string | null>> = {};
  for (const id of Object.keys(SELLABLE)) {
    const resolved = resolveCatalogPrice(id, basePrices, overrides, margins, specs, "mid");
    catalogPrices[id] = resolved?.price ?? null;
    const priceId = PRICE_MAP[id];
    catalogSpecs[id] = priceId ? (specs[priceId]?.[resolved?.tier ?? "mid"].label ?? null) : null;
    const tp: Record<TierKey, number | null> = { eco: null, mid: null, prem: null };
    const ts: Record<TierKey, string | null> = { eco: null, mid: null, prem: null };
    for (const t of TIERS) {
      tp[t] = exactTierPrice(id, basePrices, overrides, margins, specs, t);
      /* Tiers the row does not offer (ممتاز عدس) expose no product at all,
       * so the shop renders no third option for them. */
      ts[t] = priceId && tiersForRow(priceId).includes(t) ? (specs[priceId]?.[t].label ?? null) : null;
    }
    catalogTierPrices[id] = tp;
    catalogTierSpecs[id] = ts;
  }
  const packPrices: Record<string, number | null> = {};
  for (const id of Object.keys(FOOD_PACKS)) {
    packPrices[id] = packFinalPrice(id, basePrices, overrides, margins, specs);
  }
  const medPackPrices: Record<string, number | null> = {};
  for (const id of Object.keys(MED_PACKS)) {
    const p = medPrices[id];
    medPackPrices[id] = typeof p === "number" && p > 0 ? p : null;
  }
  return {
    priceItems,
    gearItems,
    pricesUpdatedAt: updatedAt,
    catalogPrices,
    catalogSpecs,
    catalogTierPrices,
    catalogTierSpecs,
    packPrices,
    medPackPrices,
    affLink: affLink && affLink.trim() ? affLink : DEFAULT_AFF_LINK,
  };
}

const orderLine = z.object({
  kind: z.enum(["pack", "item", "medpack", "gear"]),
  id: z.string().min(1).max(64),
  qty: z.number().positive().max(10000),
  /* Which of the three specific products (اقتصادی/متوسط/ممتاز) the customer
   * picked; only meaningful for single items. Defaults to متوسط. */
  tier: z.enum(["eco", "mid", "prem"]).default("mid"),
});

export const Actions = {
  getShopData: defineAction({
    description:
      "Returns the in-app shop data: daily food prices with the owner's margin applied, per-item and per-pack final prices, and the hidden affiliate link used by the gear buy button.",
    request: z.object({}),
    response: shopDataResponse,
    async handler(ctx) {
      return buildShopData(ctx);
    },
  }),

  getAuthConfig: defineAction({
    description:
      "Returns the public sign-in configuration: whether a real SMS gateway is connected (otherwise verification codes are shown on-screen as test codes) and the Google client id used by the sign-in page (empty until the owner configures Google sign-in in the hidden admin).",
    request: z.object({}),
    response: z.object({ smsConfigured: z.boolean(), googleClientId: z.string() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const s = await loadAuthSettings(db);
      return { smsConfigured: smsConfigured(s), googleClientId: s.googleClientId.trim() };
    },
  }),

  requestSmsCode: defineAction({
    description:
      "Registration step 1 / sign-in step 1 with a mobile number: validates the number, checks the account state for the requested purpose (register requires a NEW number, login requires an EXISTING account), creates a 5-digit verification code valid for 5 minutes and sends it by SMS when the owner has connected a gateway; until then the code is returned so the page can show it as a labelled test code.",
    request: z.object({
      phone: z.string().trim().min(5).max(30),
      purpose: z.enum(["register", "login"]),
    }),
    response: z.object({
      ok: z.boolean(),
      error: z.string(),
      smsSent: z.boolean(),
      devCode: z.string(),
    }),
    async handler(ctx, args): Promise<{ ok: boolean; error: string; smsSent: boolean; devCode: string }> {
      const db = ctx.db<typeof schema>();
      const fail = (error: string) => ({ ok: false, error, smsSent: false, devCode: "" });
      const phone = normalizePhone(args.phone);
      if (!phone) return fail("شماره موبایل درست نیست؛ شماره را با ۰۹ شروع کن و ۱۱ رقم بنویس.");
      const existing = await findUserByPhone(db, phone);
      if (args.purpose === "register" && existing) {
        return fail("با این شماره قبلاً ثبت‌نام شده است. از بخش «ورود» وارد شو.");
      }
      if (args.purpose === "login" && !existing) {
        return fail("با این شماره هنوز حسابی ثبت نشده است. اول از بخش «ثبت‌نام» ثبت‌نام کن.");
      }
      /* One live code per number; a fresh request replaces the old code,
       * but not more often than once a minute. */
      const prev = await db.select().from(schema.smsCodes).where(eq(schema.smsCodes.phone, phone)).limit(1);
      if (prev[0] && Date.now() - prev[0].createdAt.getTime() < 60_000) {
        return fail("کد تازه‌ای همین حالا فرستاده شده؛ یک دقیقه صبر کن و دوباره بزن.");
      }
      const code = String(10000 + Math.floor(Math.random() * 90000));
      const now = new Date();
      await db
        .insert(schema.smsCodes)
        .values({
          phone,
          codeHash: await sha256Hex(code + ":" + phone),
          purpose: args.purpose,
          attempts: 0,
          expiresAt: new Date(now.getTime() + SMS_CODE_TTL_MS),
          createdAt: now,
        })
        .onConflictDoUpdate({
          target: schema.smsCodes.phone,
          set: {
            codeHash: await sha256Hex(code + ":" + phone),
            purpose: args.purpose,
            attempts: 0,
            expiresAt: new Date(now.getTime() + SMS_CODE_TTL_MS),
            createdAt: now,
          },
        });
      const settings = await loadAuthSettings(db);
      if (smsConfigured(settings)) {
        const sent = await sendSmsCode(settings, phone, code);
        if (!sent) {
          return { ok: false, error: "فرستادن پیامک نشد؛ کمی بعد دوباره تلاش کن.", smsSent: false, devCode: "" };
        }
        return { ok: true, error: "", smsSent: true, devCode: "" };
      }
      /* No gateway connected yet: the code is shown on the page itself as
       * a clearly-labelled test code so registration stays usable. */
      return { ok: true, error: "", smsSent: false, devCode: code };
    },
  }),

  verifySmsCode: defineAction({
    description:
      "Registration step 2 / sign-in step 2 with a mobile number: checks the SMS verification code (5-minute expiry, limited attempts). For registration it creates the account (with the name given at registration); for sign-in it loads the existing account. Returns a session token the client keeps, plus the account's public profile.",
    request: z.object({
      phone: z.string().trim().min(5).max(30),
      code: z.string().trim().min(4).max(8),
      purpose: z.enum(["register", "login"]),
      displayName: z.string().trim().max(60).default(""),
    }),
    response: z.object({
      ok: z.boolean(),
      error: z.string(),
      token: z.string(),
      user: authUserOut.nullable(),
    }),
    async handler(ctx, args): Promise<{ ok: boolean; error: string; token: string; user: z.infer<typeof authUserOut> | null }> {
      const db = ctx.db<typeof schema>();
      const fail = (error: string) => ({ ok: false, error, token: "", user: null });
      const phone = normalizePhone(args.phone);
      if (!phone) return fail("شماره موبایل درست نیست.");
      const rows = await db.select().from(schema.smsCodes).where(eq(schema.smsCodes.phone, phone)).limit(1);
      const rec = rows[0];
      if (!rec || rec.purpose !== args.purpose) {
        return fail("برای این شماره کدی فرستاده نشده است؛ اول کد را بگیر.");
      }
      if (rec.expiresAt.getTime() <= Date.now()) {
        await db.delete(schema.smsCodes).where(eq(schema.smsCodes.phone, phone));
        return fail("کد تمام شده است؛ یک کد تازه بگیر.");
      }
      if (rec.attempts >= SMS_MAX_ATTEMPTS) {
        await db.delete(schema.smsCodes).where(eq(schema.smsCodes.phone, phone));
        return fail("چند بار کد اشتباه زده شد؛ یک کد تازه بگیر.");
      }
      const codeLatin = args.code
        .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
        .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
      if ((await sha256Hex(codeLatin + ":" + phone)) !== rec.codeHash) {
        await db
          .update(schema.smsCodes)
          .set({ attempts: rec.attempts + 1 })
          .where(eq(schema.smsCodes.phone, phone));
        return fail("کد درست نیست؛ دوباره نگاه کن و بزن.");
      }
      await db.delete(schema.smsCodes).where(eq(schema.smsCodes.phone, phone));
      let user = await findUserByPhone(db, phone);
      if (args.purpose === "register") {
        if (user) return fail("با این شماره قبلاً ثبت‌نام شده است. از بخش «ورود» وارد شو.");
        const inserted = await db
          .insert(schema.users)
          .values({ phone, displayName: args.displayName, email: "" })
          .returning();
        user = inserted[0] ?? null;
        if (!user) return fail("ساختن حساب نشد؛ دوباره تلاش کن.");
      } else {
        if (!user) return fail("با این شماره هنوز حسابی ثبت نشده است. اول ثبت‌نام کن.");
        if (args.displayName && !user.displayName) {
          await db.update(schema.users).set({ displayName: args.displayName }).where(eq(schema.users.id, user.id));
          user = { ...user, displayName: args.displayName };
        }
      }
      const token = await createSession(db, user.id);
      ctx.invalidateQueries();
      return { ok: true, error: "", token, user: publicUser(user) };
    },
  }),

  googleAuth: defineAction({
    description:
      "Registration / sign-in with a Google account: verifies the Google ID token the client received from Google Identity Services against Google's tokeninfo endpoint (audience must match the owner's configured client id). Registration creates the account on first use; sign-in requires an existing account. Returns a session token plus the account's public profile.",
    request: z.object({
      idToken: z.string().min(10).max(4096),
      purpose: z.enum(["register", "login"]),
    }),
    response: z.object({
      ok: z.boolean(),
      error: z.string(),
      token: z.string(),
      user: authUserOut.nullable(),
    }),
    async handler(ctx, args): Promise<{ ok: boolean; error: string; token: string; user: z.infer<typeof authUserOut> | null }> {
      const db = ctx.db<typeof schema>();
      const fail = (error: string) => ({ ok: false, error, token: "", user: null });
      const settings = await loadAuthSettings(db);
      const clientId = settings.googleClientId.trim();
      if (!clientId) return fail("ورود با گوگل هنوز توسط مدیر سایت فعال نشده است.");
      let info: { sub?: string; email?: string; name?: string; aud?: string; email_verified?: string | boolean };
      try {
        const res = await fetch(
          "https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(args.idToken),
        );
        if (!res.ok) return fail("گوگل ورود را تایید نکرد؛ دوباره تلاش کن.");
        info = (await res.json()) as typeof info;
      } catch {
        return fail("بررسی ورود گوگل نشد؛ اتصال اینترنت را چک کن و دوباره تلاش کن.");
      }
      if (!info.sub || info.aud !== clientId) {
        return fail("گوگل ورود را تایید نکرد؛ دوباره تلاش کن.");
      }
      if (info.email_verified === false || info.email_verified === "false") {
        return fail("ایمیل حساب گوگلت تایید نشده است.");
      }
      let user = await findUserByGoogleSub(db, info.sub);
      if (args.purpose === "register") {
        if (user) return fail("با این حساب گوگل قبلاً ثبت‌نام شده است. از بخش «ورود» وارد شو.");
        const inserted = await db
          .insert(schema.users)
          .values({
            googleSub: info.sub,
            email: info.email ?? "",
            displayName: info.name ?? "",
          })
          .returning();
        user = inserted[0] ?? null;
        if (!user) return fail("ساختن حساب نشد؛ دوباره تلاش کن.");
      } else if (!user) {
        return fail("با این حساب گوگل هنوز حسابی ثبت نشده است. اول از بخش «ثبت‌نام» ثبت‌نام کن.");
      }
      const token = await createSession(db, user.id);
      ctx.invalidateQueries();
      return { ok: true, error: "", token, user: publicUser(user) };
    },
  }),

  authState: defineAction({
    description:
      "Returns the account signed in with the given session token, or null when the token is missing, unknown or expired.",
    request: z.object({ token: z.string().max(200).default("") }),
    response: z.object({ user: authUserOut.nullable() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const user = await userForToken(db, args.token);
      return { user: user ? publicUser(user) : null };
    },
  }),

  logout: defineAction({
    description: "Signs out: deletes the session for the given token. The account's data stays stored on the server for the next sign-in.",
    request: z.object({ token: z.string().max(200).default("") }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      if (args.token) {
        await db.delete(schema.sessions).where(eq(schema.sessions.tokenHash, await sha256Hex(args.token)));
      }
      return { ok: true };
    },
  }),

  getUserData: defineAction({
    description:
      "Returns the signed-in user's own stored personal data (family, assets, bag, owner card, order history) as the JSON document the client keeps, or null when the account has none yet. Only the session owner's data is ever returned.",
    request: z.object({ token: z.string().min(1).max(200) }),
    response: z.object({ dataJson: z.string().nullable(), updatedAt: z.string().nullable() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const user = await userForToken(db, args.token);
      if (!user) return { dataJson: null, updatedAt: null };
      const rows = await db.select().from(schema.userData).where(eq(schema.userData.userId, user.id)).limit(1);
      const row = rows[0];
      return {
        dataJson: row?.dataJson ?? null,
        updatedAt: row ? row.updatedAt.toISOString() : null,
      };
    },
  }),

  saveUserData: defineAction({
    description:
      "Stores the signed-in user's own personal data document (the same JSON the client keeps on-device for guests) under their account, so it follows them to any device they sign in on. Only the session owner's row is written.",
    request: z.object({
      token: z.string().min(1).max(200),
      dataJson: z.string().min(2).max(2_000_000),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const user = await userForToken(db, args.token);
      if (!user) return { ok: false };
      try {
        const parsed = JSON.parse(args.dataJson) as unknown;
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return { ok: false };
      } catch {
        return { ok: false };
      }
      const now = new Date();
      await db
        .insert(schema.userData)
        .values({ userId: user.id, dataJson: args.dataJson, updatedAt: now })
        .onConflictDoUpdate({
          target: schema.userData.userId,
          set: { dataJson: args.dataJson, updatedAt: now },
        });
      return { ok: true };
    },
  }),

  submitOrder: defineAction({
    description:
      "Places a food order (ready packs and/or single food items) inside the app; the server recomputes the total from today's stored prices plus margin and returns the order code and total.",
    request: z.object({
      customerName: z.string().trim().min(1).max(80),
      phone: z.string().trim().min(5).max(20),
      address: z.string().trim().min(1).max(400),
      note: z.string().trim().max(300).default(""),
      lines: z.array(orderLine).min(1).max(60),
      /* Session token when the customer is signed in: the order is then
       * recorded under their account. Guests omit it. */
      token: z.string().max(200).default(""),
    }),
    response: z.object({ ok: z.literal(true), code: z.string(), total: z.number() }),
    async handler(ctx, args): Promise<{ ok: true; code: string; total: number }> {
      const db = ctx.db<typeof schema>();
      const [basePrices, margins, overrides, medPrices, specs] = await Promise.all([
        loadBasePrices(db),
        loadMargins(db),
        getJson<Record<string, number>>(db, "catalog_overrides", {}),
        getJson<Record<string, number>>(db, "pack_prices", {}),
        loadSpecs(db),
      ]);
      const lines: { label: string; qty: number; unit: string; unitPrice: number; lineTotal: number }[] = [];
      let total = 0;
      for (const line of args.lines) {
        if (line.kind === "gear") {
          const gear = GEAR_ROWS.find((g) => g.id === line.id);
          const base = basePrices[line.id];
          if (!gear || !base || base <= 0) {
            throw new Error("قیمت یکی از وسایل هنوز مشخص نیست؛ سفارش ثبت نشد.");
          }
          const price = finalPrice(base, marginFor(margins, GEAR_GROUP));
          lines.push({ label: gear.label, qty: line.qty, unit: gear.unit, unitPrice: price, lineTotal: price * line.qty });
          total += price * line.qty;
        } else if (line.kind === "medpack") {
          const pack = MED_PACKS[line.id];
          const price = medPrices[line.id];
          if (!pack || typeof price !== "number" || !(price > 0)) {
            throw new Error("قیمت پک دارویی هنوز در مدیریت ثبت نشده است؛ سفارش ثبت نشد.");
          }
          lines.push({ label: pack.name, qty: line.qty, unit: "پک", unitPrice: price, lineTotal: price * line.qty });
          total += price * line.qty;
        } else if (line.kind === "pack") {
          const pack = FOOD_PACKS[line.id];
          const price = packFinalPrice(line.id, basePrices, overrides, margins, specs);
          if (!pack || price === null) {
            throw new Error("قیمت یکی از پک‌ها هنوز مشخص نیست؛ سفارش ثبت نشد.");
          }
          lines.push({ label: pack.name, qty: line.qty, unit: "پک", unitPrice: price, lineTotal: price * line.qty });
          total += price * line.qty;
        } else {
          const meta = SELLABLE[line.id];
          const resolved = meta ? resolveCatalogPrice(line.id, basePrices, overrides, margins, specs, line.tier) : null;
          if (!meta || !resolved) {
            throw new Error("قیمت یکی از اقلام هنوز مشخص نیست؛ سفارش ثبت نشد.");
          }
          const price = resolved.price;
          const priceId = PRICE_MAP[line.id];
          const tierLabel = priceId ? specs[priceId]?.[resolved.tier].label : undefined;
          lines.push({
            label: tierLabel ?? meta.name,
            qty: line.qty,
            unit: meta.unit,
            unitPrice: price,
            lineTotal: price * line.qty,
          });
          total += price * line.qty;
        }
      }
      total = Math.round(total);
      const code = "سپر-" + Math.random().toString(36).slice(2, 6).toUpperCase().replace(/[^A-Z0-9]/g, "0") +
        "-" + String(Date.now() % 100000).padStart(5, "0");
      const buyer = args.token ? await userForToken(db, args.token) : null;
      await db.insert(schema.orders).values({
        code,
        customerName: args.customerName,
        phone: args.phone,
        address: args.address,
        note: args.note,
        itemsJson: JSON.stringify(lines),
        total,
        userId: buyer?.id ?? null,
      });
      ctx.invalidateQueries();
      return { ok: true, code, total };
    },
  }),

  adminStatus: defineAction({
    description: "Tells whether the hidden admin page already has a password set.",
    request: z.object({}),
    response: z.object({ hasPassword: z.boolean() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      return { hasPassword: !!(await getSetting(db, "admin_pass_hash")) };
    },
  }),

  adminSetPassword: defineAction({
    description: "Sets the admin password on first use (only works while no password exists yet).",
    request: z.object({ password: z.string().min(4).max(64) }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      if (await getSetting(db, "admin_pass_hash")) return { ok: false };
      await setSetting(db, "admin_pass_hash", await sha256Hex(args.password));
      return { ok: true };
    },
  }),

  adminGetData: defineAction({
    description:
      "After password check, returns everything the owner manages: orders, margin settings, base prices, per-item price overrides and the affiliate link.",
    request: z.object({ password: z.string().min(1).max(64) }),
    response: z.object({
      ok: z.boolean(),
      orders: z.array(
        z.object({
          id: z.number(),
          code: z.string(),
          customerName: z.string(),
          phone: z.string(),
          address: z.string(),
          note: z.string(),
          itemsJson: z.string(),
          total: z.number(),
          status: z.string(),
          createdAt: z.string(),
        }),
      ),
      baseMargin: z.number(),
      groupMargins: z.record(z.string(), z.number()),
      basePrices: z.record(z.string(), z.number()),
      productSpecs: z.record(z.string(), productSpecZ),
      catalogOverrides: z.record(z.string(), z.number()),
      medPackPrices: z.record(z.string(), z.number()),
      affLink: z.string(),
      pricesUpdatedAt: z.string().nullable(),
      authSettings: authSettingsZ,
      priceMeta: z.record(z.string(), z.object({ source: z.string(), updatedAt: z.string().nullable() })),
      refreshReport: z
        .object({
          at: z.string(),
          updated: z.array(z.object({ id: z.string(), label: z.string(), price: z.number(), source: z.string() })),
          missed: z.array(z.object({ id: z.string(), label: z.string(), reason: z.string() })),
        })
        .nullable(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const empty = {
        ok: false,
        orders: [],
        baseMargin: 0,
        groupMargins: {} as Record<string, number>,
        basePrices: {} as Record<string, number>,
        productSpecs: {} as Record<string, ProductSpec>,
        catalogOverrides: {} as Record<string, number>,
        medPackPrices: {} as Record<string, number>,
        affLink: "",
        pricesUpdatedAt: null as string | null,
        authSettings: { ...DEFAULT_AUTH_SETTINGS },
        priceMeta: {} as Record<string, PriceMeta>,
        refreshReport: null as RefreshReport | null,
      };
      if (!(await checkAdmin(db, args.password))) return empty;
      const [rows, margins, basePrices, overrides, affLink, updatedAt, medPrices, specs, priceMeta, refreshReport, authSettings] = await Promise.all([
        db.select().from(schema.orders).orderBy(desc(schema.orders.id)).limit(200),
        loadMargins(db),
        loadBasePrices(db),
        getJson<Record<string, number>>(db, "catalog_overrides", {}),
        getSetting(db, "aff_link"),
        getSetting(db, "prices_updated_at"),
        getJson<Record<string, number>>(db, "pack_prices", {}),
        loadSpecs(db),
        loadPriceMeta(db),
        getJson<RefreshReport | null>(db, "refresh_report", null),
        loadAuthSettings(db),
      ]);
      return {
        ok: true,
        orders: rows.map((r) => ({
          id: r.id,
          code: r.code,
          customerName: r.customerName,
          phone: r.phone,
          address: r.address,
          note: r.note,
          itemsJson: r.itemsJson,
          total: r.total,
          status: r.status,
          createdAt: r.createdAt.toISOString(),
        })),
        baseMargin: margins.base,
        groupMargins: margins.groups,
        basePrices,
        productSpecs: specs,
        catalogOverrides: overrides,
        medPackPrices: medPrices,
        affLink: affLink ?? DEFAULT_AFF_LINK,
        pricesUpdatedAt: updatedAt,
        priceMeta,
        refreshReport,
        authSettings,
      };
    },
  }),

  adminSaveSettings: defineAction({
    description:
      "Saves owner settings from the hidden admin page: base margin %, per-group margin overrides, exact package prices, per-product brand/package definitions, per-item price overrides and the affiliate link.",
    request: z.object({
      password: z.string().min(1).max(64),
      baseMargin: z.number().min(0).max(500),
      groupMargins: z.record(z.string(), z.number().min(0).max(500)),
      basePrices: z.record(z.string(), z.number().int().min(0).max(100_000_000)),
      productSpecs: z.record(
        z.string(),
        z.object({
          eco: z.object({ label: z.string().trim().min(1).max(120), packUnits: z.number().positive().max(100_000), minQty: z.string().trim().max(60).default("") }),
          mid: z.object({ label: z.string().trim().min(1).max(120), packUnits: z.number().positive().max(100_000), minQty: z.string().trim().max(60).default("") }),
          prem: z.object({ label: z.string().trim().min(1).max(120), packUnits: z.number().positive().max(100_000), minQty: z.string().trim().max(60).default("") }),
        }),
      ),
      catalogOverrides: z.record(z.string(), z.number().int().min(0).max(100_000_000)),
      medPackPrices: z.record(z.string(), z.number().int().min(0).max(100_000_000)),
      affLink: z.string().trim().max(600),
      /* Sign-in provider settings (SMS gateway + Google) — owner-only,
       * edited in the same hidden admin page. Optional so older saves
       * never wipe them. */
      authSettings: authSettingsZ.optional(),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      if (!(await checkAdmin(db, args.password))) return { ok: false };
      await setSetting(db, "margins", JSON.stringify({ base: args.baseMargin, groups: args.groupMargins }));
      const cleanSpecs: Record<string, ProductSpec> = {};
      for (const [key, value] of Object.entries(args.productSpecs)) {
        if (!PRICE_IDS.has(key)) continue;
        cleanSpecs[key] = {
          eco: { label: value.eco.label, packUnits: value.eco.packUnits, minQty: value.eco.minQty },
          mid: { label: value.mid.label, packUnits: value.mid.packUnits, minQty: value.mid.minQty },
          prem: { label: value.prem.label, packUnits: value.prem.packUnits, minQty: value.prem.minQty },
        };
      }
      await setSetting(db, "product_specs", JSON.stringify(cleanSpecs));
      await setSetting(db, "catalog_overrides", JSON.stringify(args.catalogOverrides));
      await setSetting(db, "pack_prices", JSON.stringify(args.medPackPrices));
      if (args.authSettings) {
        const clean: AuthSettings = {
          smsApiUrl: /^https?:\/\/\S+$/i.test(args.authSettings.smsApiUrl) ? args.authSettings.smsApiUrl : "",
          smsApiKey: args.authSettings.smsApiKey,
          smsSender: args.authSettings.smsSender,
          googleClientId: args.authSettings.googleClientId,
          googleRedirectUri: args.authSettings.googleRedirectUri,
        };
        await setSetting(db, "auth_settings", JSON.stringify(clean));
      }
      if (/^https?:\/\/\S+$/i.test(args.affLink)) {
        await setSetting(db, "aff_link", args.affLink);
      }
      const now = new Date();
      const storedPrices = await loadBasePrices(db);
      let touched = false;
      for (const [key, value] of Object.entries(args.basePrices)) {
        if (!ALL_PRICE_IDS.has(key)) continue;
        /* Unchanged values are not rewritten at all: a machine price
         * keeps its source and its real update date. A value the owner
         * actually changed is a manual price, so its source label is
         * cleared (shown as «دستی» in admin). */
        if ((storedPrices[key] ?? 0) === value) continue;
        await db
          .insert(schema.priceItems)
          .values({ itemKey: key, basePrice: value, source: "", updatedAt: now })
          .onConflictDoUpdate({
            target: schema.priceItems.itemKey,
            set: { basePrice: value, source: "", updatedAt: now },
          });
        touched = true;
      }
      if (touched) await setSetting(db, "prices_updated_at", now.toISOString());
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminSetOrderStatus: defineAction({
    description: "Marks an order as done or cancelled (or back to new) from the admin page.",
    request: z.object({
      password: z.string().min(1).max(64),
      orderId: z.number().int().positive(),
      status: z.enum(["new", "done", "cancelled"]),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      if (!(await checkAdmin(db, args.password))) return { ok: false };
      await db
        .update(schema.orders)
        .set({ status: args.status })
        .where(eq(schema.orders.id, args.orderId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  refreshPrices: defineAction({
    description:
      "Starts the automatic price machine: a research agent finds the exact current WHOLESALE (بنکداری) price of every specific branded product — food tiers and emergency-gear products — and saves prices WITH their source through ingestPrices, together with a missed list (product + reason) for everything it could not price. For the six 900 g legume packs it tries سلام‌تامین (salamtamin.basalam.com) and باسلام (basalam.com, کشت‌چین booth) FIRST — سلام‌تامین for لوبیا قرمز کشت‌چین, لوبیا سفید کشت‌چین, لپه کشت‌چین, نخود عالیا and نخود کشت‌چین کرمانشاه, باسلام (کشت‌چین booth, 20-pack box) for لوبیا چیتی کشت‌چین — reading the wholesale per-pack price stated on the product page (carton price ÷ number of packs); for every product it then falls back to عمده‌روز, then بابساطی, then ترب (plus each gear product's known wholesale source). Products it cannot verify keep their previously stored price and date untouched.",
    request: z.object({}),
    response: z.object({ started: z.boolean() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const [existing, specs] = await Promise.all([loadBasePrices(db), loadSpecs(db)]);
      const missing = [
        ...PRICE_ROWS.flatMap((r) =>
          tiersForRow(r.id).filter((t) => !((existing[tierPriceKey(r.id, t)] ?? 0) > 0)).map((t) => tierPriceKey(r.id, t)),
        ),
        ...GEAR_ROWS.filter((g) => !((existing[g.id] ?? 0) > 0)).map((g) => g.id),
      ];
      await ctx.agent.spawnTask(
        "به‌روزرسانی خودکار روزانهٔ قیمت‌های سپر (مواد غذایی + وسایل اضطراری)\n\n" +
          "Find the exact current WHOLESALE price (قیمت عمده / بنکداری) of each SPECIFIC product below and save the results into this artifact by calling its `ingestPrices` action exactly once, at the end, with BOTH the products you verified AND a `missed` entry for every product you could not price.\n\n" +
          "Each food item is one specific product with a brand and a package size; items come in three tiers per food type (اقتصادی / متوسط / ممتاز) — EXCEPT عدس (lentil), which the owner keeps at TWO tiers only (اقتصادی و متوسط): there is no premium lentil product, so never look for one, and never invent a new product, tier or brand — only the exact products listed below exist. The gear items at the end are single specific branded products (no tiers). The price you save must be the single exact WHOLESALE price of that exact product (that brand, that package/model) — the price a shopkeeper pays the wholesaler for one piece/package, NOT the consumer retail price. The app adds the owner's margin on top of this wholesale base, so a retail base would push the final price above the market.\n\n" +
          "FIRST-PRIORITY SOURCES for these six 900 g legume packs — try these BEFORE the general source order below, every morning:\n" +
          "- سلام‌تامین (salamtamin.basalam.com) for: redbean__prem (لوبیا قرمز کشت‌چین), whitebean__prem (لوبیا سفید کشت‌چین), splitpea__prem (لپه کشت‌چین), chickpea__mid (نخود عالیا), chickpea__prem (نخود کشت‌چین کرمانشاه).\n" +
          "- باسلام (basalam.com), the کشت‌چین booth (غرفهٔ کشت‌چین), for: pinto__mid (لوبیا چیتی کشت‌چین) — sold there as a 20-pack box (باکس ۲۰ عددی).\n" +
          "On these two sources, open the product's own page and read the WHOLESALE price stated on that page (قیمت عمدهٔ نوشته‌شده روی صفحه) — never the retail price shown for a single pack. If the page gives a carton/box price, divide it by the number of packs in the carton/box (e.g. the کشت‌چین 20-pack box price ÷ 20, a 10-pack carton price ÷ 10) to get the wholesale price of ONE 900 g pack. Record the source as «سلام‌تامین» or «باسلام — کشت‌چین» respectively. If that day these sources have no wholesale pack price for one of these six products, fall through to the general source order below for that product; if no wholesale pack price is found anywhere, put the product in `missed` and its previously stored price stays untouched.\n\n" +
          "SOURCE ORDER for every product (no login anywhere): 1) عمده‌روز — omderooz.com, the wholesale food marketplace: search the exact product there first. 2) If عمده‌روز has no price for that exact product, try بابساطی (the wholesale marketplace where the Owali powerbank wholesale prices were found). 3) If still nothing, try ترب (torob.com) — but on Torob only a WHOLESALE listing counts: a carton/wholesale seller of that exact packaged product (e.g. بازار ساپلای and عمده‌فروشی تک پخش sell 12-pack cartons of گلستان / همدل legume packs; divide the carton price by 12), never a single-unit retail listing. For the gear products, also try the specific source named in that product's hint (e.g. استوک امین for Small Sun flashlights, پخش عمدهٔ همتانوین for the Earldam powerbank). Consumer retail prices (Digikala, supermarkets, nabzgheymat market tables, single-unit Torob listings) are NOT valid sources.\n\n" +
          "For EVERY price you save, record its source in the item's `source` field with the name the app shows its owner: «سلام‌تامین», «باسلام — کشت‌چین», «عمده‌روز», «بابساطی», «ترب» — or for a seller-specific wholesale source the seller's name, e.g. «ترب — بازار ساپلای», «استوک امین», «پخش عمده همتانوین».\n\n" +
          "EVERY product below is a specific BRANDED, PACKAGED product (a named brand in a named package: a 10 kg bag, a bottle, a can, a 900 g pack) or a specific branded gear model. A bulk / loose (فله‌ای) or per-kilogram listing NEVER counts as a price for these products, even for the same food — skip it and keep looking for the packaged product.\n\n" +
          "Food products (id — exact product whose wholesale price is needed):\n" +
          PRICE_ROWS.flatMap((r) =>
            tiersForRow(r.id).map((t) => `- ${tierPriceKey(r.id, t)} — ${specs[r.id]?.[t].label ?? r.tiers[t].label} (${TIER_LABELS[t]})`),
          ).join("\n") +
          "\n\nEmergency-gear products (id — exact product — where its wholesale price was found before):\n" +
          GEAR_ROWS.map((g) => `- ${g.id} — ${g.label} — منبع قبلی: ${g.hint}`).join("\n") +
          "\n\nRules:\n" +
          "- Prices are in تومان, the wholesale price for ONE package/piece of the named product. If a wholesale source prices by weight or by carton, convert to one package (e.g. a 24-can carton price ÷ 24).\n" +
          "- NEVER use a consumer retail price, a price range, an average, or a midpoint. If you can only find a retail price or a category range for a product, that product goes in `missed`, not in `items`.\n" +
          "- The brand and package size/model must match the product named above. A different brand or a different weight/model does not count.\n" +
          "- Only include products whose exact wholesale price you actually saw today. Never guess or carry over a price you did not see. It is fine to return a subset.\n" +
          "- The walnut, milkpowder and bread products (ids starting with walnut / milkpowder / bread) are priced manually by the owner — still try them, but if you cannot find that exact product's wholesale price, list them in `missed` like everything else.\n" +
          (missing.length
            ? `- These products currently have no stored price, so prioritise them: ${missing.join(", ")}.\n`
            : "") +
          "- REPORTING (required): call ingestPrices exactly once with { items: [{ id, price, source }, ...], missed: [{ id, reason }, ...] }. EVERY listed product must appear either in `items` (priced today) or in `missed`. Each `reason` is one short sentence saying why today's price was not set — e.g. «در سلام‌تامین، باسلام، عمده‌روز، بابساطی و ترب قیمت عمدهٔ این برند و بسته پیدا نشد», «فقط قیمت خرده‌فروشی پیدا شد», «منبع‌ها امروز جواب ندادند». A product in neither list breaks the owner's report, and a product NOT in `items` keeps its previously stored price — never invent a price to fill the gap.",
        { expectsAction: "ingestPrices", dedupeKey: "daily-price-refresh" },
      );
      return { started: true };
    },
  }),

  ingestPrices: defineAction({
    description:
      "Saves researched exact wholesale prices (تومان) WITH the live source each came from, for the specific branded food products and emergency-gear products; called by the price-refresh research task and by one-time owner-approved price ingests. Also stores the run's report (updated items + missed items with reasons) for the admin page. Unknown ids and non-positive prices are ignored; products not listed keep their stored price and date.",
    request: z.object({
      items: z
        .array(
          z.object({
            id: z.string().min(1).max(40),
            price: z.number().positive().max(100_000_000),
            source: z.string().trim().max(80).default(""),
          }),
        )
        .min(1)
        .max(80),
      missed: z
        .array(
          z.object({
            id: z.string().min(1).max(40),
            reason: z.string().trim().min(1).max(200),
          }),
        )
        .max(80)
        .default([]),
    }),
    response: z.object({ saved: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const specs = await loadSpecs(db);
      const now = new Date();
      let saved = 0;
      const updated: RefreshReport["updated"] = [];
      for (const item of args.items) {
        if (!ALL_PRICE_IDS.has(item.id)) continue;
        const price = Math.round(item.price);
        if (!(price > 0)) continue;
        const source = item.source.trim();
        await db
          .insert(schema.priceItems)
          .values({ itemKey: item.id, basePrice: price, source, updatedAt: now })
          .onConflictDoUpdate({
            target: schema.priceItems.itemKey,
            set: { basePrice: price, source, updatedAt: now },
          });
        updated.push({ id: item.id, label: labelForPriceId(item.id, specs), price, source });
        saved++;
      }
      const missed: RefreshReport["missed"] = [];
      for (const m of args.missed) {
        if (!ALL_PRICE_IDS.has(m.id)) continue;
        if (updated.some((u) => u.id === m.id)) continue;
        missed.push({ id: m.id, label: labelForPriceId(m.id, specs), reason: m.reason });
      }
      if (saved > 0) {
        await setSetting(db, "prices_updated_at", now.toISOString());
        ctx.invalidateQueries();
      }
      /* Every ingest call is one run of the machine: keep its report so
       * the owner can see in admin what was updated, from which source,
       * and what was not updated today and why. */
      const report: RefreshReport = { at: now.toISOString(), updated, missed };
      await setSetting(db, "refresh_report", JSON.stringify(report));
      return { saved };
    },
  }),
} satisfies ActionsModule;

// Keep `asc` referenced for future list actions (drizzle tree-shaking guard).
void asc;
