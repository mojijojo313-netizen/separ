import type { LocalState, AuthSession, AuthUser } from "./state";
import type { api, ApiResponse } from "./api";

export type ShopData = ApiResponse<typeof api, "getShopData">;

export type Page =
  | "home" | "family" | "member" | "stock" | "add" | "packs" | "custom"
  | "store" | "bag" | "guide" | "meds" | "prices" | "tels" | "admin" | "checkout" | "auth";

/** The three specific-product tiers per food type: اقتصادی / متوسط / ممتاز. */
export type TierKey = "eco" | "mid" | "prem";
export const TIER_KEYS: TierKey[] = ["eco", "mid", "prem"];
export const TIER_LABELS: Record<TierKey, string> = { eco: "اقتصادی", mid: "متوسط", prem: "ممتاز" };

export interface CartLine {
  kind: "pack" | "item" | "medpack" | "gear";
  id: string;
  qty: number;
  /** For single items: which specific product the customer picked. */
  tier?: TierKey;
}

export interface AppCtx {
  state: LocalState;
  update: (fn: (s: LocalState) => LocalState) => void;
  go: (p: Page) => void;
  back: () => void;
  shop: ShopData | undefined;
  cart: CartLine[];
  setCart: (lines: CartLine[]) => void;
  addToCart: (line: CartLine) => void;
  gearCart: Record<string, number>;
  setGearCart: (g: Record<string, number>) => void;
  toast: (msg: string) => void;
  openMenu: () => void;
  openMe: () => void;
  addGroup: string | null;
  setAddGroup: (g: string | null) => void;
  memberId: string | null;
  openMember: (id: string) => void;
  /** Signed-in session, or null for a guest. */
  auth: AuthSession | null;
  /** Completes a sign-in/registration: stores the session, then moves the
   * guest's on-device data into the account — or loads the account's own
   * data when the account already has some. */
  completeLogin: (session: AuthSession) => Promise<void>;
  /** Signs out on this device: the account's data stays on the server and
   * this device returns to a clean guest state. */
  logout: () => void;
}

export type { AuthUser };
