import { useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { TIER_KEYS, TIER_LABELS, type AppCtx, type CartLine, type TierKey } from "./ctx";
import { PageShell, Card, Stepper, Field, BigButton } from "./ui";
import { CATALOG, FOOD_PACKS, MED_PACKS, GEAR_ITEMS, catalogItem } from "./data/catalog";
import { fa, faNum, faMoney, faDate } from "./state";
import { api } from "./api";
import packsBg from "./assets/packs-bg.jpg";
import stockBg from "./assets/stock-bg.jpg";

export function isFoodItem(id: string): boolean {
  const c = catalogItem(id);
  return !!c && (c.cat === "food" || c.cat === "water" || id === "salt" || id === "tea" || id === "coffee");
}
export function lineLabel(line: CartLine): string {
  if (line.kind === "pack") return FOOD_PACKS.find((p) => p.id === line.id)?.name ?? line.id;
  if (line.kind === "medpack") return MED_PACKS.find((p) => p.id === line.id)?.name ?? line.id;
  if (line.kind === "gear") return line.id;
  return catalogItem(line.id)?.name ?? line.id;
}
export function lineUnit(line: CartLine): string {
  if (line.kind === "item") return catalogItem(line.id)?.unit ?? "";
  if (line.kind === "gear") return "عدد";
  return "پک";
}
export function linePrice(x: AppCtx, line: CartLine): number | null {
  if (!x.shop) return null;
  if (line.kind === "pack") return x.shop.packPrices[line.id] ?? null;
  if (line.kind === "medpack") return x.shop.medPackPrices[line.id] ?? null;
  if (line.kind === "gear") {
    const gp = x.shop.gearItems.find((g) => g.id === line.id)?.finalPrice ?? 0;
    return gp > 0 ? gp : null;
  }
  const tierPrice = x.shop.catalogTierPrices[line.id]?.[line.tier ?? "mid"];
  return tierPrice ?? x.shop.catalogPrices[line.id] ?? null;
}
/** Display label for a cart line: for single items, the exact product the
 * customer picked (brand + package size of the chosen tier). */
export function lineDisplayLabel(x: AppCtx, line: CartLine): string {
  if (line.kind === "item") {
    const spec = x.shop?.catalogTierSpecs[line.id]?.[line.tier ?? "mid"];
    if (spec) return spec;
  }
  if (line.kind === "gear") {
    return x.shop?.gearItems.find((g) => g.id === line.id)?.label ?? line.id;
  }
  return lineLabel(line);
}
function packDays(pack: (typeof FOOD_PACKS)[number], per: number): number {
  const kcal = pack.items.reduce((sum, [id, q]) => sum + (catalogItem(id)?.kcal ?? 0) * q, 0);
  return kcal / Math.max(1, per);
}
function affBuyUrl(affLink: string, itemUrl: string): string {
  let enc = "";
  try {
    enc = btoa(itemUrl);
  } catch {
    enc = btoa(unescape(encodeURIComponent(itemUrl)));
  }
  if (/\{[^}]*\}/.test(affLink)) return affLink.replace(/\{[^}]*\}/, enc);
  return affLink + enc;
}

/* ================= Packs ================= */
export function PacksPage(x: AppCtx) {
  const [filter, setFilter] = useState("all");
  const per = x.state.kcalPerPerson || 2000;
  const filters = [
    ["all", "همه"],
    ["eco", "اقتصادی"],
    ["std", "استاندارد"],
    ["full", "کامل"],
  ] as const;
  return (
    <PageShell bg={packsBg} title="پک‌ها" onBack={x.back}>
      <div className="mb-3 flex gap-2">
        {filters.map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilter(k)}
            aria-pressed={filter === k}
            className={
              "min-h-10 flex-1 rounded-full font-black " +
              (filter === k ? "bg-[#0b7a55] text-white" : "bg-white/85 border border-[#e2e7e1]")
            }
          >
            {lbl}
          </button>
        ))}
      </div>

      {FOOD_PACKS.filter((p) => filter === "all" || p.budget === filter).map((p) => {
        const price = x.shop?.packPrices[p.id] ?? null;
        return (
          <Card key={p.id}>
            <div className="mb-1 flex items-start justify-between gap-2">
              <h3 className="font-black leading-7">{p.name}</h3>
              <span className="whitespace-nowrap rounded-full bg-[#edf1ec] px-2 py-1 text-xs font-bold">{p.budgetLbl}</span>
            </div>
            <p className="mb-2 text-sm leading-7 text-[#52645a]">{p.desc}</p>
            <ul className="mb-2 text-sm leading-7">
              {p.items.map(([id, q]) => (
                <li key={id} className="flex justify-between border-t border-dashed border-[#c9d4c9] py-1 first:border-0">
                  <span>{catalogItem(id)?.name ?? id}</span>
                  <span className="font-bold">{faNum(q)} {catalogItem(id)?.unit ?? ""}</span>
                </li>
              ))}
            </ul>
            <p className="mb-2 text-sm font-bold text-[#0b7a55]">
              برای یک نفر: حدود {faNum(packDays(p, per), 1)} روز
            </p>
            <div className="flex items-center justify-between gap-2">
              <span className="font-black">{price ? faMoney(price) : "قیمت به‌زودی"}</span>
              <button
                type="button"
                disabled={!price}
                onClick={() => {
                  x.addToCart({ kind: "pack", id: p.id, qty: 1 });
                  x.toast("به سبد سفارش اضافه شد");
                }}
                className="min-h-11 rounded-full bg-[#0b7a55] px-4 font-black text-white disabled:opacity-40"
                aria-label={"افزودن " + p.name + " به سبد سفارش"}
              >
                افزودن به سبد
              </button>
            </div>
          </Card>
        );
      })}

      <h3 className="mb-2 mt-4 text-lg font-black">پک‌های دارویی</h3>
      {MED_PACKS.map((p) => {
        const price = x.shop?.medPackPrices[p.id] ?? null;
        return (
          <Card key={p.id}>
            <div className="mb-1 flex items-start justify-between gap-2">
              <h3 className="font-black leading-7">{p.name}</h3>
              <span className="whitespace-nowrap rounded-full bg-[#edf1ec] px-2 py-1 text-xs font-bold">{p.budgetLbl}</span>
            </div>
            <p className="mb-2 text-sm leading-7 text-[#52645a]">{p.desc}</p>
            <ul className="mb-2 text-sm leading-7">
              {p.items.map(([nm, q, unit]) => (
                <li key={nm} className="flex justify-between border-t border-dashed border-[#c9d4c9] py-1 first:border-0">
                  <span>{nm}</span>
                  <span className="font-bold">{faNum(q)} {unit}</span>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between gap-2">
              <span className="font-black">{price ? faMoney(price) : "قیمت در مدیریت ثبت نشده"}</span>
              <button
                type="button"
                disabled={!price}
                onClick={() => {
                  x.addToCart({ kind: "medpack", id: p.id, qty: 1 });
                  x.toast("به سبد سفارش اضافه شد");
                }}
                className="min-h-11 rounded-full bg-[#0b7a55] px-4 font-black text-white disabled:opacity-40"
                aria-label={"افزودن " + p.name + " به سبد سفارش"}
              >
                افزودن به سبد
              </button>
            </div>
          </Card>
        );
      })}

      <BigButton color="bg-[#075c40]" onClick={() => x.go("custom")}>
        ساختن پک سفارشی خودم
      </BigButton>
      {x.cart.length > 0 && (
        <div className="mt-3">
          <BigButton onClick={() => x.go("checkout")}>
            سبد سفارش ({fa(x.cart.length)} قلم) — ادامه و ثبت سفارش
          </BigButton>
        </div>
      )}
    </PageShell>
  );
}

/* ================= Custom pack ================= */
export function CustomPage(x: AppCtx) {
  const s = x.state;
  const per = Math.max(1, s.kcalPerPerson || 2000);
  const groups = useMemo(
    () => [...new Set(CATALOG.filter((c) => isFoodItem(c.id)).map((c) => c.group))],
    [],
  );
  const chosen = CATALOG.filter((c) => (s.customQty[c.id] ?? 0) > 0);
  const totalKcal = chosen.reduce((sum, c) => sum + c.kcal * (s.customQty[c.id] ?? 0), 0);
  const days = totalKcal / per;
  const allPriced = chosen.length > 0 && chosen.every((c) => (x.shop?.catalogPrices[c.id] ?? null) !== null);
  const totalPrice = allPriced
    ? chosen.reduce((sum, c) => sum + (x.shop?.catalogPrices[c.id] ?? 0) * (s.customQty[c.id] ?? 0), 0)
    : null;

  return (
    <PageShell bg={packsBg} title="پک سفارشی" onBack={x.back}>
      <p className="mb-3 leading-8 text-[#52645a]">
        هرچه لازم داری انتخاب کن؛ مقدار وسط را می‌توانی مستقیم تایپ کنی. قیمت و روزهای پک خودبه‌خود حساب می‌شود.
      </p>
      {groups.map((g) => (
        <Card key={g}>
          <h3 className="mb-1 font-black text-[#075c40]">{g}</h3>
          {CATALOG.filter((c) => c.group === g && isFoodItem(c.id)).map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-2 border-t border-dashed border-[#c9d4c9] py-2 first:border-0">
              <span className="text-sm font-bold leading-6">
                {c.name}
                <span className="block text-xs font-normal text-[#52645a]">
                  {c.unit}
                  {x.shop?.catalogPrices[c.id] ? " · " + faMoney(x.shop.catalogPrices[c.id] ?? 0) : ""}
                </span>
                {x.shop?.catalogSpecs[c.id] && (
                  <span className="block text-xs font-normal text-[#52645a]">
                    مبنای قیمت: {x.shop.catalogSpecs[c.id]}
                  </span>
                )}
              </span>
              <Stepper
                label={"مقدار " + c.name + " در پک سفارشی"}
                value={s.customQty[c.id] ?? 0}
                step={c.step}
                onChange={(v) =>
                  x.update((st) => ({ ...st, customQty: { ...st.customQty, [c.id]: v } }))
                }
              />
            </div>
          ))}
        </Card>
      ))}
      <Card>
        {chosen.length === 0 ? (
          <p className="text-[#52645a]">هنوز چیزی برای پک سفارشی انتخاب نکرده‌ای.</p>
        ) : (
          <>
            <p className="mb-1 font-black">این پک برای یک نفر حدود {faNum(days, 1)} روز کافی است.</p>
            <p className="mb-3 font-black">
              {totalPrice !== null ? "قیمت پک: " + faMoney(totalPrice) : "قیمت بعضی اقلام هنوز مشخص نیست."}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={totalPrice === null}
                onClick={() => {
                  for (const c of chosen) {
                    x.addToCart({ kind: "item", id: c.id, qty: s.customQty[c.id] ?? 0 });
                  }
                  x.toast("پک سفارشی به سبد سفارش اضافه شد");
                  x.go("checkout");
                }}
                className="min-h-12 flex-1 rounded-full bg-[#0b7a55] font-black text-white disabled:opacity-40"
              >
                افزودن پک به سبد سفارش
              </button>
              <button
                type="button"
                onClick={() => x.update((st) => ({ ...st, customQty: {} }))}
                className="min-h-12 rounded-full bg-[#edf1ec] px-4 font-black"
              >
                پاک کردن
              </button>
            </div>
          </>
        )}
      </Card>
    </PageShell>
  );
}

/* ================= Store ================= */
export function StorePage(x: AppCtx) {
  const [search, setSearch] = useState("");
  const [qty, setQty] = useState<Record<string, number>>({});
  const [gqty, setGqty] = useState<Record<string, number>>({});
  const [tierSel, setTierSel] = useState<Record<string, TierKey>>({});
  const items = CATALOG.filter((c) => isFoodItem(c.id) && (!search || c.name.includes(search)));
  const gearChosen = GEAR_ITEMS.filter((g) => (x.gearCart[g.id] ?? 0) > 0);
  return (
    <PageShell bg={stockBg} title="فروشگاه" onBack={x.back}>
      <p className="mb-3 leading-8 text-[#52645a]">
        خوراکی‌ها را از همین‌جا سفارش بده؛ برای هر قلم چند محصول مشخص هست — اقتصادی و متوسط، و برای بیشتر قلم‌ها ممتاز هم — هرکدام با قیمت دقیق خودش. یکی را انتخاب کن و سفارشت مستقیم ثبت می‌شود.
      </p>
      <div className="mb-3">
        <Field label="جست‌وجوی خوراکی" value={search} onChange={setSearch} placeholder="مثلاً: برنج، عدس، کنسرو…" />
      </div>
      <Card>
        {items.length === 0 && <p className="text-[#52645a]">چیزی پیدا نشد.</p>}
        {items.map((c) => {
          const tierPrices = x.shop?.catalogTierPrices[c.id];
          const tierSpecs = x.shop?.catalogTierSpecs[c.id];
          const hasTiers = !!tierSpecs && TIER_KEYS.some((t) => tierSpecs[t]);
          const sel: TierKey = tierSel[c.id] ?? "mid";
          const price = hasTiers
            ? (tierPrices?.[sel] ?? null)
            : (x.shop?.catalogPrices[c.id] ?? null);
          return (
            <div key={c.id} className="border-t border-dashed border-[#c9d4c9] py-2 first:border-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold leading-6">
                  {c.name}
                  <span className="block text-xs font-normal text-[#52645a]">
                    هر {c.unit} · {price ? faMoney(price) : "قیمت به‌زودی"}
                  </span>
                </span>
                <span className="flex items-center gap-2">
                  <Stepper
                    label={"تعداد سفارش " + c.name}
                    value={qty[c.id] ?? 0}
                    step={c.step}
                    onChange={(v) => setQty((q) => ({ ...q, [c.id]: v }))}
                  />
                  <button
                    type="button"
                    disabled={!price || !((qty[c.id] ?? 0) > 0)}
                    onClick={() => {
                      x.addToCart({ kind: "item", id: c.id, qty: qty[c.id] ?? 0, tier: hasTiers ? sel : undefined });
                      setQty((q) => ({ ...q, [c.id]: 0 }));
                      x.toast("به سبد سفارش اضافه شد");
                    }}
                    className="min-h-10 rounded-full bg-[#0b7a55] px-3 text-sm font-black text-white disabled:opacity-40"
                    aria-label={"افزودن " + c.name + " به سبد سفارش"}
                  >
                    افزودن
                  </button>
                </span>
              </div>
              {hasTiers && (
                <div className="mt-1 flex flex-col gap-1" role="group" aria-label={"انتخاب محصول " + c.name}>
                  {TIER_KEYS.map((t) => {
                    const sp = tierSpecs[t];
                    if (!sp) return null;
                    const tp = tierPrices?.[t] ?? null;
                    const active = sel === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setTierSel((s) => ({ ...s, [c.id]: t }))}
                        className={
                          "flex min-h-10 items-center justify-between gap-2 rounded-2xl border px-3 py-1.5 text-right text-xs " +
                          (active
                            ? "border-[#0b7a55] bg-[#dff2e7] font-black"
                            : "border-[#e2e7e1] bg-white/70")
                        }
                      >
                        <span>
                          <span className="font-black text-[#075c40]">{TIER_LABELS[t]}:</span> {sp}
                        </span>
                        <span className="whitespace-nowrap font-black">
                          {tp ? faMoney(tp) : "قیمت به‌زودی"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </Card>

      <h3 className="mb-2 mt-4 text-lg font-black">وسایل اضطراری — فروش مستقیم</h3>
      <p className="mb-2 text-sm leading-7 text-[#52645a]">
        این وسایل مشخص را خودمان می‌فروشیم؛ قیمتشان هر روز خودکار از قیمت عمده به‌روز می‌شود و سفارششان مثل خوراکی‌ها همین‌جا ثبت می‌شود.
      </p>
      <Card>
        {(x.shop?.gearItems ?? []).map((g) => (
          <div key={g.id} className="border-t border-dashed border-[#c9d4c9] py-2 first:border-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold leading-6">
                {g.label}
                <span className="block text-xs font-normal text-[#52645a]">
                  {g.finalPrice > 0 ? faMoney(g.finalPrice) : "قیمت به‌زودی"}
                  {g.finalPrice > 0 && g.updatedAt
                    ? " · به‌روزرسانی: " + faDate(g.updatedAt) + (g.source ? " · منبع: " + g.source : "")
                    : ""}
                </span>
              </span>
              <span className="flex items-center gap-2">
                <Stepper
                  label={"تعداد سفارش " + g.label}
                  value={gqty[g.id] ?? 0}
                  onChange={(v) => setGqty((q) => ({ ...q, [g.id]: v }))}
                />
                <button
                  type="button"
                  disabled={!(g.finalPrice > 0) || !((gqty[g.id] ?? 0) > 0)}
                  onClick={() => {
                    x.addToCart({ kind: "gear", id: g.id, qty: gqty[g.id] ?? 0 });
                    setGqty((q) => ({ ...q, [g.id]: 0 }));
                    x.toast("به سبد سفارش اضافه شد");
                  }}
                  className="min-h-10 rounded-full bg-[#0b7a55] px-3 text-sm font-black text-white disabled:opacity-40"
                  aria-label={"افزودن " + g.label + " به سبد سفارش"}
                >
                  افزودن
                </button>
              </span>
            </div>
          </div>
        ))}
      </Card>

      <h3 className="mb-2 mt-4 text-lg font-black">وسایل دیگر کیف اضطراری</h3>
      <Card>
        {GEAR_ITEMS.map((g) => (
          <div key={g.id} className="flex items-center justify-between gap-2 border-t border-dashed border-[#c9d4c9] py-2 first:border-0">
            <span className="text-sm font-bold leading-6">
              {g.name}
              <span className="block text-xs font-normal text-[#52645a]">{g.desc}</span>
            </span>
            <Stepper
              label={"تعداد " + g.name}
              value={x.gearCart[g.id] ?? 0}
              onChange={(v) => x.setGearCart({ ...x.gearCart, [g.id]: v })}
            />
          </div>
        ))}
        <div className="mt-3">
          <BigButton
            disabled={gearChosen.length === 0}
            onClick={() => {
              const link = x.shop?.affLink ?? "";
              for (const g of gearChosen) {
                window.open(affBuyUrl(link, g.url), "_blank", "noopener");
              }
            }}
          >
            خرید وسایل انتخاب‌شده
          </BigButton>
        </div>
      </Card>

      {x.cart.length > 0 && (
        <BigButton onClick={() => x.go("checkout")}>
          سبد سفارش خوراکی ({fa(x.cart.length)} قلم) — ادامه و ثبت سفارش
        </BigButton>
      )}

      {x.state.myOrders.length > 0 && (
        <Card className="mt-3">
          <h3 className="mb-1 font-black">سفارش‌های من</h3>
          {x.state.myOrders.slice().reverse().map((o) => (
            <div key={o.code} className="flex justify-between border-t border-dashed border-[#c9d4c9] py-2 text-sm first:border-0">
              <span className="font-bold">کد سفارش: {o.code}</span>
              <span>{faMoney(o.total)}</span>
            </div>
          ))}
        </Card>
      )}
      <p className="mt-2 text-center text-xs text-[#52645a]">
        {x.shop?.pricesUpdatedAt ? "قیمت‌ها به‌روز تا: " + faDate(x.shop.pricesUpdatedAt) + " · منبع قیمت عمده: عمده‌روز، بابساطی و ترب" : ""}
      </p>
    </PageShell>
  );
}

/* ================= Checkout ================= */
export function CheckoutPage(x: AppCtx) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ code: string; total: number } | null>(null);

  const total = x.cart.reduce((sum, l) => sum + (linePrice(x, l) ?? 0) * l.qty, 0);
  const submit = useMutation({
    mutationFn: async () =>
      await api.submitOrder({
        customerName: name,
        phone,
        address,
        note,
        lines: x.cart.map((l) => ({ kind: l.kind, id: l.id, qty: l.qty, tier: l.tier ?? "mid" })),
        token: x.auth?.token ?? "",
      }),
    onSuccess: (r) => {
      setDone({ code: r.code, total: r.total });
      x.update((st) => ({
        ...st,
        myOrders: [...st.myOrders, { code: r.code, total: r.total, at: new Date().toISOString() }],
      }));
      x.setCart([]);
    },
    onError: (e) => setError(e instanceof Error ? e.message : "سفارش ثبت نشد؛ دوباره تلاش کن."),
  });

  if (done) {
    return (
      <PageShell bg={stockBg} title="سفارش ثبت شد" onBack={() => x.go("home")}>
        <Card>
          <p className="mb-2 text-lg font-black text-[#0b7a55]">سفارشت ثبت شد ✓</p>
          <p className="mb-1 leading-8">
            کد سفارش: <b>{done.code}</b>
          </p>
          <p className="mb-3 leading-8">
            مبلغ سفارش: <b>{faMoney(done.total)}</b>
          </p>
          <p className="leading-8 text-[#52645a]">
            سفارشت با همین کد در برنامه ثبت شده و آماده‌سازی و ارسالش را خودمان انجام می‌دهیم؛ لازم نیست جای دیگری بروی.
          </p>
        </Card>
        <BigButton onClick={() => x.go("home")}>رفتن به خانه</BigButton>
      </PageShell>
    );
  }

  return (
    <PageShell bg={stockBg} title="سبد سفارش" onBack={x.back}>
      <Card>
        {x.cart.length === 0 && <p className="text-[#52645a]">سبد سفارشت خالی است.</p>}
        {x.cart.map((l, idx) => {
          const p = linePrice(x, l);
          const label = lineDisplayLabel(x, l);
          return (
            <div key={l.kind + l.id + (l.tier ?? "")} className="flex items-center justify-between gap-2 border-t border-dashed border-[#c9d4c9] py-2 first:border-0">
              <span className="text-sm font-bold leading-6">
                {label}
                <span className="block text-xs font-normal text-[#52645a]">
                  {p ? faMoney(p) + " × " + faNum(l.qty) + " " + lineUnit(l) : "قیمت نامشخص"}
                </span>
              </span>
              <span className="flex items-center gap-2">
                <Stepper
                  label={"تعداد " + label}
                  value={l.qty}
                  step={l.kind === "item" ? (catalogItem(l.id)?.step ?? 1) : 1}
                  onChange={(v) => {
                    if (v <= 0) x.setCart(x.cart.filter((_, i) => i !== idx));
                    else x.setCart(x.cart.map((cc, i) => (i === idx ? { ...cc, qty: v } : cc)));
                  }}
                />
              </span>
            </div>
          );
        })}
        {x.cart.length > 0 && (
          <p className="mt-2 border-t border-[#c9d4c9] pt-2 text-lg font-black">
            جمع سفارش: {faMoney(total)}
          </p>
        )}
      </Card>

      {x.cart.length > 0 && (
        <Card>
          <h3 className="mb-2 font-black">مشخصات تحویل</h3>
          <Field label="نام و نام خانوادگی" value={name} onChange={setName} />
          <Field label="شماره تماس" value={phone} onChange={setPhone} type="tel" dir="ltr" />
          <Field label="نشانی کامل" value={address} onChange={setAddress} />
          <Field label="توضیح (اختیاری)" value={note} onChange={setNote} />
          {error && <p className="mb-2 rounded-2xl bg-[#fbe9e4] p-3 text-sm font-bold text-[#bf3527]">{error}</p>}
          <BigButton
            disabled={submit.isPending}
            onClick={() => {
              setError("");
              if (!name.trim()) return setError("نام را کامل کن.");
              if (phone.trim().length < 5) return setError("شماره تماس درست نیست.");
              if (!address.trim()) return setError("نشانی را کامل کن.");
              submit.mutate();
            }}
          >
            {submit.isPending ? "در حال ثبت…" : "ثبت سفارش — " + faMoney(total)}
          </BigButton>
        </Card>
      )}
    </PageShell>
  );
}
