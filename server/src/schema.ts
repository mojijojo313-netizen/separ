// Server-side shop data for سپر — سروردار.
// The server holds what must be shared and refreshed centrally: daily food
// prices, margin settings, the hidden affiliate link, the admin password
// hash, and customer orders. Since the login feature (2026-11-29) it also
// holds user accounts: a signed-in user's personal data (family, assets,
// bag, owner card, their orders) is stored per account so it follows them
// across devices and is never visible to another user. Guests keep their
// data on-device in localStorage exactly as before; on first sign-in the
// on-device data is uploaded into the account.

import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** One row per priced product (food tiers + emergency-gear products).
 * `source` names the live source the automatic price machine took this
 * row's wholesale price from (عمده‌روز / بابساطی / ترب / …); empty when
 * the price was typed in manually by the owner in admin. */
export const priceItems = sqliteTable("price_items", {
  itemKey: text("item_key").primaryKey(),
  basePrice: integer("base_price").notNull().default(0),
  source: text("source").notNull().default(""),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }),
});

/** Single-row key/value settings: margins, affiliate link, password hash,
 *  manual per-catalogue price overrides, last price-update label. */
export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

/** Customer orders placed inside the app (food packs + single food items).
 * `userId` is set when the order was placed while signed in, so the order
 * belongs to that account; guest orders keep it null. */
export const orders = sqliteTable("orders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  code: text("code").notNull(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  address: text("address").notNull(),
  note: text("note").notNull().default(""),
  itemsJson: text("items_json").notNull(),
  total: integer("total").notNull(),
  status: text("status", { enum: ["new", "done", "cancelled"] })
    .notNull()
    .default("new"),
  userId: integer("user_id"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/** One account per person. Registered either with a mobile number
 * (verified by an SMS code) or with a Google account — whichever the
 * person chose. `phone` and `googleSub` are each unique when present. */
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  phone: text("phone").unique(),
  googleSub: text("google_sub").unique(),
  email: text("email").notNull().default(""),
  displayName: text("display_name").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/** Sign-in sessions: the client keeps the raw token, the server stores
 * only its SHA-256 hash. */
export const sessions = sqliteTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: integer("user_id").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/** A signed-in user's personal app data (family, assets, bag, owner card,
 * household settings and their order history) as one JSON document —
 * exactly the shape the client keeps on-device for guests. One row per
 * user; only ever read or written with that user's own session. */
export const userData = sqliteTable("user_data", {
  userId: integer("user_id").primaryKey(),
  dataJson: text("data_json").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/** Pending SMS verification codes (registration and sign-in). Only the
 * SHA-256 hash of the code is stored; codes expire after a few minutes
 * and allow a limited number of attempts. */
export const smsCodes = sqliteTable("sms_codes", {
  phone: text("phone").primaryKey(),
  codeHash: text("code_hash").notNull(),
  purpose: text("purpose", { enum: ["register", "login"] }).notNull(),
  attempts: integer("attempts").notNull().default(0),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
