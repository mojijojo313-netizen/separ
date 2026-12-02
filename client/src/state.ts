import { useEffect, useState } from "react";
import { CATALOG, catalogItem } from "./data/catalog";
import { BAG } from "./data/guides";

/* ---------- Persian number formatting ---------- */
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
export function fa(v: number | string): string {
  return String(v).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)] ?? d);
}
export function faNum(n: number, dec = 0): string {
  return fa(
    n.toLocaleString("en-US", {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
    }),
  );
}
export function faMoney(n: number): string {
  return faNum(Math.round(n)) + " تومان";
}
export function faDate(iso: string | null): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      timeZone: "Asia/Tehran",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}
/** Date + time in the viewer's locale (fa-IR, Tehran), for visit history. */
export function faDateTime(iso: string | null): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      timeZone: "Asia/Tehran",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}
/** Parse user-typed digits (Persian/Arabic/Latin) into a number. */
export function parseNum(raw: string): number {
  const latin = raw
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[^0-9.]/g, "");
  const n = parseFloat(latin);
  return Number.isFinite(n) ? n : 0;
}

/* ---------- Local (on-device) state ---------- */
export interface StockItem {
  key: string; // catalogue id, or "custom:<n>"
  name: string;
  qty: number;
  unit: string;
  cat: string; // water | food | med | fuel | other
  kcal: number; // per unit, food only (internal only — never displayed)
  daily: number; // per-person daily use for water/fuel (0 = not tracked)
}
export interface Member {
  id: string;
  name: string;
  rel: string;
  age: string;
  phone: string;
  addr: string;
  blood: string;
  photo: string; // data URL, downscaled
}
export interface MeCard {
  name: string;
  blood: string;
  ill: string;
  meds: string;
  allergy: string;
  emerg: string;
  msg: string;
  photo: string;
}
/** A signed-in account (ورود). Guests have `auth: null` and everything
 * works on-device exactly as before. The session token is kept only on
 * this device; the account's data itself lives on the server under the
 * account and is synced while signed in. */
export interface AuthUser {
  id: number;
  phone: string;
  email: string;
  displayName: string;
  provider: string; // "phone" | "google"
}
export interface AuthSession {
  token: string;
  user: AuthUser;
}
export interface LocalState {
  people: number;
  kcalPerPerson: number;
  needsDays: number;
  needsDaysSet: boolean;
  stock: StockItem[];
  members: Member[];
  bag: Record<string, boolean>;
  me: MeCard;
  fields: { homeCity: string; homeAddr: string; homeLoc: string; rally: string; rally2: string; medNotes: string };
  customQty: Record<string, number>;
  musicMuted: boolean;
  myOrders: { code: string; total: number; at: string }[];
  /** Visit history (تاریخچهٔ بازدید): the sections this person opened in
   * the app, newest last, capped. Part of the account document, so a
   * signed-in user sees their own history on the «حساب من» page and
   * nobody else ever sees it. */
  visits: { page: string; at: string }[];
  auth: AuthSession | null;
}

export const DEFAULT_STATE: LocalState = {
  people: 1,
  kcalPerPerson: 2000,
  needsDays: 0,
  needsDaysSet: false,
  stock: [],
  members: [],
  bag: {},
  me: { name: "", blood: "", ill: "", meds: "", allergy: "", emerg: "", msg: "", photo: "" },
  fields: { homeCity: "", homeAddr: "", homeLoc: "", rally: "", rally2: "", medNotes: "" },
  customQty: {},
  musicMuted: false,
  myOrders: [],
  visits: [],
  auth: null,
};

const STORE_KEY = "separServerV1";

export function useLocalState(): [LocalState, (fn: (s: LocalState) => LocalState) => void] {
  const [state, setState] = useState<LocalState>(() => {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return { ...DEFAULT_STATE, ...(JSON.parse(raw) as LocalState) };
    } catch {
      /* private mode etc. — run without persistence */
    }
    return DEFAULT_STATE;
  });
  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state]);
  const update = (fn: (s: LocalState) => LocalState) => setState((s) => fn(s));
  return [state, update];
}

/* ---------- Account sync (signed-in users) ---------- */
/** The personal-data document stored under a signed-in account: the whole
 * local state except the session itself (the token never leaves the
 * device it signed in on) and the device-only music preference. */
export function accountDataJson(s: LocalState): string {
  const { auth: _auth, musicMuted: _musicMuted, ...rest } = s;
  return JSON.stringify(rest);
}
/** Parses an account document downloaded from the server into a full
 * local state, keeping this device's own session and music preference.
 * Returns null when the document is unusable. */
export function stateFromAccountJson(json: string, keep: LocalState): LocalState | null {
  try {
    const parsed = JSON.parse(json) as Partial<LocalState>;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return { ...DEFAULT_STATE, ...parsed, auth: keep.auth, musicMuted: keep.musicMuted };
  } catch {
    return null;
  }
}
/** True when the state holds anything worth keeping (used at sign-in to
 * decide whether on-device guest data should move into the account). */
export function hasPersonalData(s: LocalState): boolean {
  return (
    s.members.length > 0 ||
    s.stock.length > 0 ||
    Object.keys(s.bag).length > 0 ||
    s.myOrders.length > 0 ||
    s.me.name.trim() !== "" ||
    Object.keys(s.customQty).length > 0
  );
}

/* ---------- Survival computations (calories stay internal) ---------- */
export function dailyFamilyKcal(s: LocalState): number {
  return Math.max(1, s.people) * Math.max(1, s.kcalPerPerson || 2000);
}
export function foodDays(s: LocalState): number | null {
  const foods = s.stock.filter((i) => i.cat === "food");
  if (!foods.length) return null;
  const tot = foods.reduce((sum, i) => sum + i.qty * (i.kcal || 0), 0);
  if (tot <= 0) return null;
  return tot / dailyFamilyKcal(s);
}
function itemDaysLeft(s: LocalState, item: StockItem): number {
  if (item.cat === "food") {
    const k = item.qty * (item.kcal || 0);
    return k > 0 ? k / dailyFamilyKcal(s) : Infinity;
  }
  if (!item.daily || item.daily <= 0) return Infinity;
  return item.qty / (item.daily * Math.max(1, s.people));
}
export function catDays(s: LocalState, cat: string): number | null {
  if (cat === "food") return foodDays(s);
  const items = s.stock.filter((i) => i.cat === cat);
  if (!items.length) return null;
  const finite = items.map((i) => itemDaysLeft(s, i)).filter((d) => d !== Infinity);
  if (!finite.length) return Infinity;
  const unit = items[0]?.unit;
  if (items.every((i) => i.unit === unit)) {
    let totQ = 0;
    let totD = 0;
    for (const i of items) {
      totQ += i.qty;
      if ((i.daily || 0) > totD) totD = i.daily || 0;
    }
    if (totD > 0) return totQ / (totD * Math.max(1, s.people));
  }
  return Math.min(...finite);
}
export function bagStats(s: LocalState): { done: number; total: number; pct: number } {
  let done = 0;
  let total = 0;
  for (const g of BAG) {
    for (const it of g.items) {
      total++;
      if (s.bag[g.g + "|" + it[0]]) done++;
    }
  }
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}
/** Ring fill % against the user's target days; null when no target set. */
export function ringPct(s: LocalState, days: number | null): number | null {
  if (!s.needsDaysSet || !s.needsDays) return null;
  if (days === Infinity) return 100;
  if (days === null || Number.isNaN(days)) return null;
  return Math.max(0, Math.min(100, (days / Math.max(1, s.needsDays)) * 100));
}
export function levelClass(pct: number | null): string {
  if (pct === null) return "text-[#8b9a90]";
  if (pct < 35) return "text-[#bf3527]";
  if (pct < 75) return "text-[#e8a33d]";
  return "text-[#0b7a55]";
}
export function levelStroke(pct: number | null): string {
  if (pct === null) return "#8b9a90";
  if (pct < 35) return "#bf3527";
  if (pct < 75) return "#e8a33d";
  return "#0b7a55";
}

/** Stock row for a catalogue item (merging — e.g. mineral water stays one row). */
export function stockFromCatalog(id: string, qty: number): StockItem | null {
  const c = catalogItem(id);
  if (!c) return null;
  return {
    key: c.id,
    name: c.name,
    qty,
    unit: c.unit,
    cat: c.cat,
    kcal: c.kcal,
    daily: c.id === "water" ? 3 : 0,
  };
}
export const CATALOG_GROUPS: string[] = [...new Set(CATALOG.map((c) => c.group))];

/** Downscale a picked photo to a small data URL for localStorage. */
export function fileToDataUrl(file: File, max = 420): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const cx = canvas.getContext("2d");
      if (!cx) {
        URL.revokeObjectURL(url);
        reject(new Error("canvas"));
        return;
      }
      cx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image"));
    };
    img.src = url;
  });
}
