import { Fragment, useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { TIER_LABELS, type AppCtx } from "./ctx";
import { PageShell, Card, Field, BigButton } from "./ui";
import { GUIDES, BAG, TELS } from "./data/guides";
import { MEDS_HTML } from "./data/meds";
import { PRICE_ITEMS, PRICE_GROUPS, CATALOG } from "./data/catalog";
import { fa, faNum, faMoney, faDate, parseNum, bagStats, fileToDataUrl } from "./state";
import { api, type ApiResponse } from "./api";
import bagBg from "./assets/bag-bg.jpg";
import guideBg from "./assets/guide-bg.jpg";
import medsBg from "./assets/meds-bg.jpg";
import stockBg from "./assets/stock-bg.jpg";
import familyBg from "./assets/family-bg.jpg";

/* ================= Emergency bag ================= */
export function BagPage(x: AppCtx) {
  const s = x.state;
  const { done, total, pct } = bagStats(s);
  return (
    <PageShell bg={bagBg} title="کیف اضطراری" onBack={x.back}>
      <Card>
        <div className="mb-1 flex items-center justify-between">
          <span className="font-black">{fa(pct)}٪ آماده</span>
          <span className="text-sm text-[#52645a]">{fa(done)} از {fa(total)} مورد</span>
        </div>
        <div className="h-4 overflow-hidden rounded-full bg-[#e9ede9]">
          <div
            className={"h-full rounded-full " + (pct < 40 ? "bg-[#bf3527]" : pct < 80 ? "bg-[#e8a33d]" : "bg-[#0b7a55]")}
            style={{ width: pct + "%" }}
          />
        </div>
        <p className="mt-2 text-sm leading-7 text-[#52645a]">
          کیف را کنار در بگذار؛ هرچه آماده شد تیک بزن.
        </p>
      </Card>
      {BAG.map((g) => (
        <div key={g.g}>
          <h3 className="mb-2 mt-3 font-black text-[#075c40]">{g.g}</h3>
          {g.items.map(([name, note]) => {
            const key = g.g + "|" + name;
            const on = !!s.bag[key];
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                onClick={() => x.update((st) => ({ ...st, bag: { ...st.bag, [key]: !on } }))}
                className="mb-2 flex min-h-12 w-full items-center gap-3 rounded-3xl border border-[#e2e7e1] bg-white/85 px-4 py-2 text-right shadow-sm"
              >
                <span
                  className={
                    "flex h-7 w-7 flex-none items-center justify-center rounded-lg border-2 " +
                    (on ? "border-[#0b7a55] bg-[#0b7a55] text-white" : "border-[#c9d4c9] bg-white")
                  }
                >
                  {on && (
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 12.5 9.5 18 20 6.5" />
                    </svg>
                  )}
                </span>
                <span className={"font-bold " + (on ? "text-[#0b7a55]" : "")}>
                  {name}
                  {note && <span className="block text-xs font-normal text-[#52645a]">{note}</span>}
                </span>
              </button>
            );
          })}
        </div>
      ))}
    </PageShell>
  );
}

/* ================= Survival guide ================= */
export function GuidePage(x: AppCtx) {
  return (
    <PageShell bg={guideBg} title="راهنمای بقا" onBack={x.back}>
      <p className="mb-3 leading-8 text-[#52645a]">هر عنوان را بزن تا باز شود. کوتاه و ساده نوشته شده.</p>
      {GUIDES.map((g) => (
        <details
          key={g.t}
          className="mb-2 overflow-hidden rounded-3xl border border-[#e2e7e1] bg-white/85 shadow-sm"
        >
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 py-3 font-black [&::-webkit-details-marker]:hidden">
            {g.t}
            <span aria-hidden="true">▾</span>
          </summary>
          <div className="guide-body px-4 pb-4" dangerouslySetInnerHTML={{ __html: g.b }} />
        </details>
      ))}
    </PageShell>
  );
}

/* ================= Drug guide ================= */
export function MedsPage(x: AppCtx) {
  return (
    <PageShell bg={medsBg} title="راهنمای داروها" onBack={x.back}>
      <div className="meds-body" dangerouslySetInnerHTML={{ __html: MEDS_HTML }} />
    </PageShell>
  );
}

/* ================= Daily prices ================= */
export function PricesPage(x: AppCtx) {
  const items = x.shop?.priceItems ?? [];
  const gear = x.shop?.gearItems ?? [];
  const any = items.some((i) => i.finalPrice > 0) || gear.some((g) => g.finalPrice > 0);
  const metaLine = (source: string, updatedAt: string | null) =>
    updatedAt ? (
      <span className="block text-xs font-normal text-[#52645a]">
        {faDate(updatedAt)}
        {source ? " · منبع: " + source : ""}
      </span>
    ) : null;
  return (
    <PageShell bg={stockBg} title="قیمت روز مواد غذایی" onBack={x.back}>
      <p className="mb-3 leading-8 text-[#52645a]">
        برای هر قلم محصول‌های مشخص هست — اقتصادی و متوسط، و برای بیشتر قلم‌ها ممتاز هم — هرکدام با برند و وزن معلوم و یک قیمت دقیق. (عدس فقط دو ردهٔ اقتصادی و متوسط دارد.)
        قیمت‌ها هر روز خودکار به‌روز می‌شوند و تاریخ و منبع هر قیمت کنار خودش نوشته شده؛ قلمی که امروز قیمت تازه‌اش پیدا نشود، قیمت قبلی‌اش با همان تاریخ قبلی می‌ماند.
      </p>
      {!any ? (
        <Card>
          <p className="py-2 text-[#52645a]">هنوز قیمتی ثبت نشده است.</p>
        </Card>
      ) : (
        <Card className="p-0 overflow-hidden">
          <table className="w-full">
            <tbody>
              {PRICE_GROUPS.map((g) => (
                <Fragment key={g}>
                  <tr>
                    <td colSpan={2} className="bg-[#eff2ee] px-4 py-2 font-black text-[#075c40]">
                      {g}
                    </td>
                  </tr>
                  {items
                    .filter((i) => i.group === g)
                    .map((i) => (
                      <tr key={i.id + i.tier} className="border-t border-dashed border-[#c9d4c9]">
                        <td className="px-4 py-2">
                          <span className="font-bold">{i.spec}</span>
                          <span className="mt-0.5 inline-block rounded-full bg-[#edf1ec] px-2 py-0.5 text-xs font-bold text-[#075c40]">
                            {TIER_LABELS[i.tier]}
                          </span>
                          <span className="block text-xs text-[#52645a]">قیمت یک {i.unit}</span>
                        </td>
                        <td className="px-4 py-2 text-left font-black">
                          {i.finalPrice > 0 ? faMoney(i.finalPrice) : "قیمت به‌زودی"}
                          {i.finalPrice > 0 && metaLine(i.source, i.updatedAt)}
                        </td>
                      </tr>
                    ))}
                </Fragment>
              ))}
              <tr>
                <td colSpan={2} className="bg-[#eff2ee] px-4 py-2 font-black text-[#075c40]">
                  وسایل اضطراری
                </td>
              </tr>
              {gear.map((g) => (
                <tr key={g.id} className="border-t border-dashed border-[#c9d4c9]">
                  <td className="px-4 py-2">
                    <span className="font-bold">{g.label}</span>
                    <span className="block text-xs text-[#52645a]">قیمت یک {g.unit}</span>
                  </td>
                  <td className="px-4 py-2 text-left font-black">
                    {g.finalPrice > 0 ? faMoney(g.finalPrice) : "قیمت به‌زودی"}
                    {g.finalPrice > 0 && metaLine(g.source, g.updatedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      <p className="text-center text-sm text-[#52645a]">
        منبع قیمت‌های عمده: اول عمده‌روز، بعد بابساطی و ترب؛ حبوبات بسته‌بندی از عمده‌فروشان کارتنی
        {x.shop?.pricesUpdatedAt ? " · آخرین به‌روزرسانی: " + faDate(x.shop.pricesUpdatedAt) : ""}
      </p>
    </PageShell>
  );
}

/* ================= Emergency numbers ================= */
export function TelsPage(x: AppCtx) {
  return (
    <PageShell bg={guideBg} title="شماره‌های اضطراری" onBack={x.back}>
      {TELS.map(([num, name, desc, href]) => (
        <a
          key={num}
          href={href}
          className="mb-2 flex min-h-16 items-center gap-3 rounded-3xl border border-[#e2e7e1] bg-white/85 px-4 py-3 shadow-sm"
          aria-label={"تماس با " + name + " " + fa(num)}
        >
          <span className="rounded-2xl bg-[#bf3527] px-3 py-2 text-lg font-black text-white">{fa(num)}</span>
          <span>
            <span className="block font-black">{name}</span>
            <span className="block text-sm text-[#52645a]">{desc}</span>
          </span>
        </a>
      ))}
    </PageShell>
  );
}

/* ================= My card (کارت من) ================= */
export function MeSheet(x: AppCtx & { close: () => void }) {
  const me = x.state.me;
  const set = (patch: Partial<typeof me>) => x.update((st) => ({ ...st, me: { ...st.me, ...patch } }));
  const smsBody = me.msg || "کمک! من در شرایط اضطراری هستم و به کمک نیاز دارم.";
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 sm:items-center" role="dialog" aria-modal="true" aria-label="کارت من">
      <div className="page-anim max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-[#f6f8f3] p-5 sm:rounded-3xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-black">کارت من</h3>
          <button type="button" onClick={x.close} aria-label="بستن کارت من" className="flex h-10 w-10 items-center justify-center rounded-full bg-[#edf1ec]">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="mb-3 flex flex-col items-center">
          <label className="cursor-pointer" aria-label="تغییر عکس کارت من">
            {me.photo ? (
              <img src={me.photo} alt={me.name || "کارت من"} className="h-28 w-28 rounded-full object-cover" />
            ) : (
              <span className="flex h-28 w-28 items-center justify-center rounded-full bg-[#edf1ec]">
                <svg viewBox="0 0 24 24" className="h-12 w-12 text-[#0b7a55]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="8" r="3.6" /><path d="M5 20c.9-3.6 3.6-5.4 7-5.4s6.1 1.8 7 5.4" />
                </svg>
              </span>
            )}
            <span className="mt-1 block text-center text-sm font-bold text-[#0b7a55]">تغییر عکس</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              aria-label="انتخاب عکس کارت من"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void fileToDataUrl(f).then((url) => set({ photo: url })).catch(() => x.toast("عکس خوانده نشد"));
              }}
            />
          </label>
        </div>
        <Field label="نام و نام خانوادگی" value={me.name} onChange={(v) => set({ name: v })} />
        <Field label="گروه خونی" value={me.blood} onChange={(v) => set({ blood: v })} placeholder="مثلاً: O+" dir="ltr" />
        <Field label="بیماری مهم" value={me.ill} onChange={(v) => set({ ill: v })} placeholder="مثلاً: دیابت، آسم…" />
        <Field label="داروی روزانه" value={me.meds} onChange={(v) => set({ meds: v })} />
        <Field label="حساسیت" value={me.allergy} onChange={(v) => set({ allergy: v })} placeholder="مثلاً: پنی‌سیلین" />
        <Field label="شماره تماس اضطراری" value={me.emerg} onChange={(v) => set({ emerg: v })} type="tel" dir="ltr" />
        <Field label="پیام آمادهٔ اضطراری" value={me.msg} onChange={(v) => set({ msg: v })} placeholder="پیامی که در بحران فرستاده می‌شود" />
        <a
          href={"sms:" + (me.emerg || "") + "?&body=" + encodeURIComponent(smsBody)}
          className="mb-3 flex min-h-13 items-center justify-center rounded-full bg-[#bf3527] py-3 text-lg font-black text-white"
        >
          دکمهٔ اضطراری — فرستادن پیام
        </a>
        <details className="rounded-3xl border border-[#e2e7e1] bg-white/70 p-4">
          <summary className="cursor-pointer list-none font-black [&::-webkit-details-marker]:hidden">
            راهنمای خبر کردن بدون باز کردن قفل گوشی ▾
          </summary>
          <div className="pt-2 text-sm leading-8 text-[#52645a]">
            <p>۱. در تنظیمات گوشی، بخش «ایمنی و اضطراری» (Safety &amp; emergency) را باز کن و شمارهٔ تماس اضطراری‌ات را همان‌جا ثبت کن.</p>
            <p>۲. اطلاعات پزشکی مهمت (گروه خونی، بیماری و حساسیت) را هم در همان بخش بنویس تا امدادگر بدون باز کردن قفل ببیند.</p>
            <p>۳. در بحران، دکمهٔ پاور گوشی را ۵ بار پشت سر هم بزن؛ گوشی خودش با شمارهٔ اضطراری تماس می‌گیرد و پیام آماده را می‌فرستد، بدون اینکه قفل باز شود.</p>
            <p>۴. دکمهٔ اضطراریِ داخل همین کارت هم وقتی گوشی باز است، پیام آماده‌ات را با یک لمس می‌فرستد.</p>
          </div>
        </details>
      </div>
    </div>
  );
}

/* ================= Admin (hidden) ================= */
type AdminData = ApiResponse<typeof api, "adminGetData">;
const ADMIN_PRICE_ROWS = [
  ...PRICE_ITEMS,
  { id: "walnut", name: "گردو", unit: "بستهٔ ۵۰۰ گرمی", group: "اقلام پک", spec: "مغز گردو آفتاب — بستهٔ ۵۰۰ گرمی" },
  { id: "milkpowder", name: "شیر خشک کامل", unit: "قوطی ۴۰۰ گرمی", group: "اقلام پک", spec: "شیر خشک کامل رامک — قوطی ۴۰۰ گرمی" },
  { id: "bread", name: "نان لواش", unit: "بستهٔ ۵ عددی", group: "اقلام پک", spec: "نان لواش نان سحر — بستهٔ ۵ عددی" },
];
/* Catalogue unit each price row's package size is counted in (for the admin
 * «package size» field): kg for most, litre for liquids, piece for cans. */
const PACK_UNIT_LABEL: Record<string, string> = {
  "oil-liq": "لیتر",
  water: "لیتر",
  tuna: "قوطی",
  "beans-can": "قوطی",
  "stew-can": "قوطی",
  paste: "قوطی",
  bread: "عدد",
};
/* Fallback package sizes (catalogue units per package) used only before
 * the server's product definitions load. */
const DEFAULT_PACK_UNITS: Record<string, number> = {
  "rice-ir": 10, "rice-fr": 10, "oil-liq": 0.88, "oil-solid": 5,
  lentil: 0.9, pinto: 0.9, redbean: 0.9, whitebean: 0.9, splitpea: 0.9, chickpea: 0.9,
  tuna: 1, "beans-can": 1, "stew-can": 1, paste: 1, pasta: 0.7,
  sugar: 1, tea: 0.45, dates: 0.9, water: 1.5, walnut: 0.5,
  milkpowder: 0.4, bread: 5,
};
const ORDER_STATUS: Record<string, string> = { new: "تازه", done: "انجام شد", cancelled: "لغو شده" };

export function AdminPage(x: AppCtx) {
  const status = useQuery({ queryKey: ["admin-status"], queryFn: () => api.adminStatus({}) });
  const [password, setPassword] = useState("");
  const [pass2, setPass2] = useState("");
  const [data, setData] = useState<AdminData | null>(null);
  const [msg, setMsg] = useState("");
  const [baseMargin, setBaseMargin] = useState(0);
  const [groupMargins, setGroupMargins] = useState<Record<string, number>>({});
  const [basePrices, setBasePrices] = useState<Record<string, number>>({});
  const [specs, setSpecs] = useState<AdminData["productSpecs"]>({});
  const [medPackPrices, setMedPackPrices] = useState<Record<string, number>>({});
  const [overrides, setOverrides] = useState<Record<string, number>>({});
  const [affLink, setAffLink] = useState("");
  const [authSettings, setAuthSettings] = useState({ smsApiUrl: "", smsApiKey: "", smsSender: "", googleClientId: "", googleRedirectUri: "" });
  const [ovItem, setOvItem] = useState(CATALOG[1]?.id ?? "rice");
  const [ovPrice, setOvPrice] = useState(0);

  const load = useMutation({
    mutationFn: async (pw: string) => await api.adminGetData({ password: pw }),
    onSuccess: (r) => {
      if (!r.ok) {
        setMsg("رمز درست نیست.");
        return;
      }
      setData(r);
      setMsg("");
    },
    onError: () => setMsg("خطا در ورود؛ دوباره تلاش کن."),
  });
  const setup = useMutation({
    mutationFn: async () => await api.adminSetPassword({ password }),
    onSuccess: (r) => {
      if (r.ok) {
        setMsg("");
        load.mutate(password);
      } else setMsg("رمز قبلاً ثبت شده است.");
    },
    onError: () => setMsg("ثبت رمز نشد؛ دوباره تلاش کن."),
  });
  const save = useMutation({
    mutationFn: async () =>
      await api.adminSaveSettings({
        password,
        baseMargin,
        groupMargins,
        basePrices,
        productSpecs: specs,
        catalogOverrides: overrides,
        medPackPrices,
        affLink,
        authSettings,
      }),
    onSuccess: (r) => {
      setMsg(r.ok ? "تنظیمات ذخیره شد ✓" : "رمز درست نیست.");
      if (r.ok) load.mutate(password);
    },
    onError: () => setMsg("ذخیره نشد؛ دوباره تلاش کن."),
  });
  const setStatus = useMutation({
    mutationFn: async (a: { id: number; status: "new" | "done" | "cancelled" }) =>
      await api.adminSetOrderStatus({ password, orderId: a.id, status: a.status }),
    onSuccess: () => load.mutate(password),
  });
  const refresh = useMutation({
    mutationFn: async () => await api.refreshPrices({}),
    onSuccess: () => setMsg("به‌روزرسانی قیمت‌ها شروع شد؛ چند دقیقهٔ دیگر قیمت‌های تازه می‌نشینند."),
    onError: () => setMsg("شروع به‌روزرسانی نشد."),
  });

  useEffect(() => {
    if (data?.ok) {
      setBaseMargin(data.baseMargin);
      setGroupMargins(data.groupMargins);
      setBasePrices(data.basePrices);
      setSpecs(data.productSpecs);
      setMedPackPrices(data.medPackPrices);
      setOverrides(data.catalogOverrides);
      setAffLink(data.affLink);
      setAuthSettings(data.authSettings);
    }
  }, [data]);

  if (status.isPending) {
    return (
      <PageShell bg={familyBg} title="مدیریت" onBack={x.back}>
        <p>در حال بررسی…</p>
      </PageShell>
    );
  }

  if (!data?.ok) {
    const has = status.data?.hasPassword;
    return (
      <PageShell bg={familyBg} title="مدیریت" onBack={x.back}>
        <Card>
          {has ? (
            <>
              <p className="mb-3 leading-8">این بخش فقط برای صاحب برنامه است. رمز مدیریت را بزن.</p>
              <Field label="رمز مدیریت" value={password} onChange={setPassword} type="password" dir="ltr" />
              {msg && <p className="mb-2 font-bold text-[#bf3527]">{msg}</p>}
              <BigButton disabled={load.isPending} onClick={() => load.mutate(password)}>
                ورود به مدیریت
              </BigButton>
            </>
          ) : (
            <>
              <p className="mb-3 leading-8">
                برای مدیریت هنوز رمزی ثبت نشده است. همین حالا یک رمز برای خودت بساز؛ از این به بعد ورود فقط با همین رمز است.
              </p>
              <Field label="رمز تازه (دست‌کم ۴ نویسه)" value={password} onChange={setPassword} type="password" dir="ltr" />
              <Field label="تکرار رمز" value={pass2} onChange={setPass2} type="password" dir="ltr" />
              {msg && <p className="mb-2 font-bold text-[#bf3527]">{msg}</p>}
              <BigButton
                disabled={setup.isPending}
                onClick={() => {
                  if (password.length < 4) return setMsg("رمز باید دست‌کم ۴ نویسه باشد.");
                  if (password !== pass2) return setMsg("دو رمز با هم یکی نیستند.");
                  setMsg("");
                  setup.mutate();
                }}
              >
                ساختن رمز و ورود
              </BigButton>
            </>
          )}
        </Card>
      </PageShell>
    );
  }

  const numField = (
    label: string,
    value: number,
    onChange: (v: number) => void,
    suffix: string,
  ) => (
    <div className="mb-2 flex items-center justify-between gap-2">
      <label className="text-sm font-bold">{label}</label>
      <span className="flex items-center gap-1">
        <input
          aria-label={label}
          inputMode="numeric"
          dir="ltr"
          className="min-h-10 w-32 rounded-xl border border-[#e2e7e1] bg-white px-2 text-center font-bold"
          value={value === 0 ? "" : fa(value)}
          placeholder="۰"
          onChange={(e) => onChange(Math.max(0, Math.round(parseNum(e.target.value))))}
        />
        <span className="text-xs text-[#52645a]">{suffix}</span>
      </span>
    </div>
  );

  return (
    <PageShell bg={familyBg} title="مدیریت" onBack={x.back}>
      {msg && <p className="mb-2 rounded-2xl bg-[#dff2e7] p-3 font-bold text-[#0b7a55]">{msg}</p>}

      <Card>
        <h3 className="mb-2 font-black">سفارش‌ها ({fa(data.orders.length)})</h3>
        {data.orders.length === 0 && <p className="text-[#52645a]">هنوز سفارشی ثبت نشده است.</p>}
        {data.orders.map((o) => {
          let lines: { label: string; qty: number; unit: string; lineTotal: number }[] = [];
          try {
            lines = JSON.parse(o.itemsJson) as typeof lines;
          } catch {
            lines = [];
          }
          return (
            <div key={o.id} className="border-t border-dashed border-[#c9d4c9] py-3 first:border-0">
              <div className="mb-1 flex items-center justify-between">
                <span className="font-black">{o.code}</span>
                <span className="rounded-full bg-[#edf1ec] px-2 py-1 text-xs font-bold">
                  {ORDER_STATUS[o.status] ?? o.status} · {faDate(o.createdAt)}
                </span>
              </div>
              <p className="text-sm leading-7">
                {o.customerName} · <span dir="ltr">{o.phone}</span>
                <br />
                {o.address}
                {o.note ? <><br />توضیح: {o.note}</> : null}
              </p>
              <ul className="my-1 text-sm leading-7">
                {lines.map((l, i) => (
                  <li key={i} className="flex justify-between">
                    <span>{l.label} × {faNum(l.qty)} {l.unit}</span>
                    <span>{faMoney(l.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              <p className="mb-2 font-black">جمع: {faMoney(o.total)}</p>
              <div className="flex gap-2">
                {(["new", "done", "cancelled"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    disabled={o.status === st || setStatus.isPending}
                    onClick={() => setStatus.mutate({ id: o.id, status: st })}
                    className={
                      "min-h-9 flex-1 rounded-full px-2 text-sm font-black " +
                      (o.status === st ? "bg-[#0b7a55] text-white" : "bg-[#edf1ec]")
                    }
                    aria-label={"تغییر وضعیت سفارش " + o.code + " به " + ORDER_STATUS[st]}
                  >
                    {ORDER_STATUS[st]}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </Card>

      <Card>
        <h3 className="mb-1 font-black">درصد سود</h3>
        <p className="mb-2 text-sm leading-7 text-[#52645a]">
          قیمت نهایی = قیمت روز + سود. یک درصد پایه برای همه و اگر خواستی برای هر دسته درصد جدا.
        </p>
        {numField("درصد پایهٔ سود", baseMargin, setBaseMargin, "٪")}
        {PRICE_GROUPS.map((g) =>
          numField("سود دستهٔ " + g, groupMargins[g] ?? 0, (v) => setGroupMargins((m) => ({ ...m, [g]: v })), "٪ (۰ = پایه)"),
        )}
        {numField("سود دستهٔ وسایل اضطراری", groupMargins["وسایل اضطراری"] ?? 0, (v) => setGroupMargins((m) => ({ ...m, "وسایل اضطراری": v })), "٪ (۰ = پایه)")}
      </Card>

      <Card>
        <h3 className="mb-1 font-black">گزارش به‌روزرسانی خودکار قیمت‌ها</h3>
        {!data.refreshReport ? (
          <p className="text-sm leading-7 text-[#52645a]">هنوز گزارشی از به‌روزرسانی خودکار ثبت نشده است.</p>
        ) : (
          <>
            <p className="mb-2 text-sm leading-7 text-[#52645a]">
              آخرین اجرا: {faDate(data.refreshReport.at)} — {fa(data.refreshReport.updated.length)} قلم به‌روز شد و {fa(data.refreshReport.missed.length)} قلم امروز به‌روز نشد.
              قلمی که به‌روز نشده، قیمت قبلی‌اش با تاریخ خودش سر جایش مانده است.
            </p>
            {data.refreshReport.updated.length > 0 && (
              <>
                <p className="mb-1 font-black text-[#0b7a55]">به‌روزشده‌ها</p>
                <ul className="mb-2 text-sm leading-7">
                  {data.refreshReport.updated.map((u) => (
                    <li key={u.id} className="flex justify-between gap-2 border-t border-dashed border-[#c9d4c9] py-1 first:border-0">
                      <span>{u.label}{u.source ? <span className="text-[#52645a]"> · منبع: {u.source}</span> : null}</span>
                      <span className="whitespace-nowrap font-bold">{faMoney(u.price)}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {data.refreshReport.missed.length > 0 && (
              <>
                <p className="mb-1 font-black text-[#bf3527]">امروز به‌روز نشدند</p>
                <ul className="text-sm leading-7">
                  {data.refreshReport.missed.map((m) => (
                    <li key={m.id} className="border-t border-dashed border-[#c9d4c9] py-1 first:border-0">
                      <span className="font-bold">{m.label}</span>
                      <span className="block text-[#52645a]">{m.reason}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </Card>

      <Card>
        <h3 className="mb-1 font-black">قیمت عمدهٔ دقیق هر محصول (تومان)</h3>
        <p className="mb-2 text-sm leading-7 text-[#52645a]">
          برای هر قلم محصول‌های مشخص هست: اقتصادی و متوسط، و برای بیشتر قلم‌ها ممتاز هم (عدس فقط دو ردهٔ اقتصادی و متوسط دارد). برند و وزن هرکدام را همین‌جا می‌توانی عوض کنی.
          قیمت پایه باید قیمت عمده (بنکداری) همان یک بسته باشد، نه قیمت مصرف‌کننده؛ قیمت نهایی = قیمت عمده + سود تو، و باید زیر قیمت مصرف‌کنندهٔ بازار بماند.
          حداقل خرید عمدهٔ هر محصول هم این‌جا نوشته شده تا بدانی هر قلم را دست‌کم چقدر باید عمده بخری.
          این قیمت‌ها هر روز صبح خودکار گرفته می‌شوند: اول از عمده‌روز، اگر نبود از بابساطی و بعد ترب؛ تاریخ و منبع هر قیمت زیر خودش نوشته شده و قلمی که قیمت تازه‌اش پیدا نشود، قیمت قبلی‌اش می‌ماند. ویرایش دستی فقط راه اضطراری است و منبع آن قیمت را «دستی» می‌کند.
          {data.pricesUpdatedAt ? " آخرین به‌روزرسانی: " + faDate(data.pricesUpdatedAt) : " هنوز قیمتی ثبت نشده است."}
        </p>
        {ADMIN_PRICE_ROWS.map((r) => {
          const rowSpecs = specs[r.id] ?? {
            eco: { label: r.spec, packUnits: DEFAULT_PACK_UNITS[r.id] ?? 1, minQty: "" },
            mid: { label: r.spec, packUnits: DEFAULT_PACK_UNITS[r.id] ?? 1, minQty: "" },
            prem: { label: r.spec, packUnits: DEFAULT_PACK_UNITS[r.id] ?? 1, minQty: "" },
          };
          const packUnit = PACK_UNIT_LABEL[r.id] ?? "کیلوگرم";
          /* عدس فقط دو رده دارد (اقتصادی و متوسط) — تصمیم صاحب برنامه. */
          const rowTiers = r.id === "lentil" ? (["eco", "mid"] as const) : (["eco", "mid", "prem"] as const);
          return (
            <div key={r.id} className="border-t border-dashed border-[#c9d4c9] py-2 first:border-0">
              <p className="mb-1 text-sm font-black text-[#075c40]">{r.name}</p>
              {rowTiers.map((t) => {
                const spec = rowSpecs[t];
                const priceKey = r.id + "__" + t;
                const setSpec = (patch: Partial<typeof spec>) =>
                  setSpecs((s) => ({ ...s, [r.id]: { ...rowSpecs, [t]: { ...spec, ...patch } } }));
                return (
                  <div key={t} className="mb-2 rounded-2xl bg-[#f5f6f4] p-2">
                    <p className="mb-1 text-xs font-black text-[#075c40]">{TIER_LABELS[t]}</p>
                    <label className="mb-1 block text-xs font-bold text-[#52645a]" htmlFor={"spec-" + priceKey}>
                      برند و وزن محصول
                    </label>
                    <input
                      id={"spec-" + priceKey}
                      className="mb-2 min-h-10 w-full rounded-xl border border-[#e2e7e1] bg-white px-2 font-bold"
                      value={spec.label}
                      onChange={(e) => setSpec({ label: e.target.value })}
                    />
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <label className="text-sm font-bold" htmlFor={"pack-" + priceKey}>
                        مقدار هر بسته ({packUnit})
                      </label>
                      <input
                        id={"pack-" + priceKey}
                        inputMode="decimal"
                        dir="ltr"
                        className="min-h-10 w-32 rounded-xl border border-[#e2e7e1] bg-white px-2 text-center font-bold"
                        value={spec.packUnits === 0 ? "" : faNum(spec.packUnits)}
                        placeholder="۰"
                        onChange={(e) => {
                          const v = parseNum(e.target.value);
                          setSpec({ packUnits: v > 0 ? v : 0 });
                        }}
                      />
                    </div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <label className="text-sm font-bold" htmlFor={"minq-" + priceKey}>
                        حداقل خرید عمده
                      </label>
                      <input
                        id={"minq-" + priceKey}
                        className="min-h-10 w-32 rounded-xl border border-[#e2e7e1] bg-white px-2 text-center font-bold"
                        value={spec.minQty}
                        placeholder="مثلاً: ۵۰۰ کیلو"
                        onChange={(e) => setSpec({ minQty: e.target.value })}
                      />
                    </div>
                    {numField("قیمت عمدهٔ یک بستهٔ " + r.name + " (" + TIER_LABELS[t] + ")", basePrices[priceKey] ?? 0, (v) => setBasePrices((p) => ({ ...p, [priceKey]: v })), "تومان")}
                    {(() => {
                      const meta = data.priceMeta[priceKey];
                      if (!meta?.updatedAt) return <p className="text-xs text-[#52645a]">هنوز قیمتی برای این محصول ثبت نشده است.</p>;
                      return (
                        <p className="text-xs leading-6 text-[#52645a]">
                          آخرین به‌روزرسانی: {faDate(meta.updatedAt)} · {meta.source ? "منبع: " + meta.source : "دستی (در مدیریت ثبت شده)"}
                        </p>
                      );
                    })()}
                  </div>
                );
              })}
            </div>
          );
        })}
        <div className="border-t border-dashed border-[#c9d4c9] py-2">
          <p className="mb-1 text-sm font-black text-[#075c40]">وسایل اضطراری — فروش مستقیم</p>
          <p className="mb-2 text-xs leading-6 text-[#52645a]">
            قیمت عمدهٔ این وسایل هم هر روز خودکار گرفته می‌شود (پاوربانک‌ها از بابساطی و همتانوین، چراغ‌قوه‌های اسمال سان از استوک امین، کیف رویال از ترب)؛ ویرایش دستی فقط راه اضطراری است.
          </p>
          {(x.shop?.gearItems ?? []).map((g) => {
            const meta = data.priceMeta[g.id];
            return (
              <div key={g.id} className="mb-2 rounded-2xl bg-[#f5f6f4] p-2">
                {numField(g.label, basePrices[g.id] ?? 0, (v) => setBasePrices((p) => ({ ...p, [g.id]: v })), "تومان")}
                {meta?.updatedAt ? (
                  <p className="text-xs leading-6 text-[#52645a]">
                    آخرین به‌روزرسانی: {faDate(meta.updatedAt)} · {meta.source ? "منبع: " + meta.source : "دستی (در مدیریت ثبت شده)"}
                  </p>
                ) : (
                  <p className="text-xs text-[#52645a]">هنوز قیمتی برای این وسیله ثبت نشده است.</p>
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-2">
          <BigButton color="bg-[#075c40]" disabled={refresh.isPending} onClick={() => refresh.mutate()}>
            به‌روزرسانی خودکار قیمت‌ها از منبع زنده
          </BigButton>
        </div>
      </Card>

      <Card>
        <h3 className="mb-2 font-black">قیمت پک‌های دارویی (تومان)</h3>
        {numField("پک دارویی پایه", medPackPrices["med-base"] ?? 0, (v) => setMedPackPrices((p) => ({ ...p, "med-base": v })), "تومان")}
        {numField("پک دارویی کامل", medPackPrices["med-full"] ?? 0, (v) => setMedPackPrices((p) => ({ ...p, "med-full": v })), "تومان")}
      </Card>

      <Card>
        <h3 className="mb-1 font-black">قیمت دستی برای قلم خاص</h3>
        <p className="mb-2 text-sm leading-7 text-[#52645a]">
          اگر برای قلمی قیمت روز نداریم یا قیمت خودت فرق دارد، این‌جا قیمت پایه‌اش (به ازای هر واحد) را بگذار؛ سود پایه رویش می‌نشیند.
        </p>
        <label className="mb-1 block text-sm font-bold text-[#52645a]" htmlFor="ov-item">قلم</label>
        <select
          id="ov-item"
          className="mb-2 min-h-11 w-full rounded-2xl border border-[#e2e7e1] bg-white px-3"
          value={ovItem}
          onChange={(e) => setOvItem(e.target.value)}
        >
          {CATALOG.filter((c) => c.cat === "food" || c.cat === "water" || c.id === "salt" || c.id === "tea" || c.id === "coffee").map((c) => (
            <option key={c.id} value={c.id}>{c.name} — هر {c.unit}</option>
          ))}
        </select>
        {numField("قیمت پایهٔ این قلم", ovPrice, setOvPrice, "تومان")}
        <button
          type="button"
          className="mb-2 min-h-11 w-full rounded-full bg-[#edf1ec] font-black"
          onClick={() => {
            if (ovPrice > 0) setOverrides((o) => ({ ...o, [ovItem]: ovPrice }));
          }}
        >
          ثبت قیمت دستی این قلم
        </button>
        {Object.entries(overrides).map(([id, v]) => (
          <div key={id} className="flex items-center justify-between border-t border-dashed border-[#c9d4c9] py-2 text-sm">
            <span className="font-bold">{CATALOG.find((c) => c.id === id)?.name ?? id}: {faMoney(v)}</span>
            <button
              type="button"
              className="min-h-9 rounded-full bg-[#fbe9e4] px-3 font-black text-[#bf3527]"
              onClick={() => setOverrides((o) => { const n = { ...o }; delete n[id]; return n; })}
              aria-label={"حذف قیمت دستی " + id}
            >
              حذف
            </button>
          </div>
        ))}
      </Card>

      <Card>
        <h3 className="mb-1 font-black">پیوند خرید وسایل اضطراری</h3>
        <p className="mb-2 text-sm leading-7 text-[#52645a]">
          این پیوند فقط پشت صحنه برای دکمهٔ خرید وسایل استفاده می‌شود و مخاطب آن را نمی‌بیند.
        </p>
        <Field label="پیوند افیلیت" value={affLink} onChange={setAffLink} dir="ltr" />
      </Card>

      <Card>
        <h3 className="mb-1 font-black">تنظیمات ورود و ثبت‌نام کاربران</h3>
        <p className="mb-2 text-sm leading-7 text-[#52645a]">
          این تنظیمات فقط همین‌جا، در مدیریت مخفی توست و کاربرها هیچ‌وقت آن را نمی‌بینند.
          هر کاربر با شماره موبایل (کد پیامکی) یا با حساب گوگل ثبت‌نام می‌کند و وارد می‌شود و اطلاعاتش فقط برای خودش روی سرور ثبت می‌شود.
        </p>
        <p className="mb-1 text-sm font-black text-[#075c40]">پیامک (کد تایید موبایل)</p>
        <p className="mb-2 text-sm leading-7 text-[#52645a]">
          نشانی و کلید سرویس پیامکت را که بگذاری، کد تایید فقط با پیامک فرستاده می‌شود. تا وقتی این دو خالی‌اند، پیامکی فرستاده نمی‌شود و کد برای آزمایش روی همان صفحهٔ ورود به کاربر نشان داده می‌شود.
          درگاه باید یک POST با JSON بگیرد: {"{ to, text }"} و کلید با هدر Authorization: Bearer فرستاده می‌شود.
        </p>
        <Field label="نشانی API پیامک" value={authSettings.smsApiUrl} onChange={(v) => setAuthSettings((s) => ({ ...s, smsApiUrl: v }))} dir="ltr" placeholder="https://…" />
        <Field label="کلید API پیامک" value={authSettings.smsApiKey} onChange={(v) => setAuthSettings((s) => ({ ...s, smsApiKey: v }))} dir="ltr" />
        <Field label="شماره یا نام فرستندهٔ پیامک (اختیاری)" value={authSettings.smsSender} onChange={(v) => setAuthSettings((s) => ({ ...s, smsSender: v }))} dir="ltr" />
        <p className="mb-1 mt-3 text-sm font-black text-[#075c40]">ورود با گوگل</p>
        <p className="mb-2 text-sm leading-7 text-[#52645a]">
          شناسهٔ کلاینت گوگل (از Google Cloud Console) را که بگذاری، دکمهٔ «ورود با گوگل» برای کاربرها فعال می‌شود؛ تا وقتی خالی است، آن راه غیرفعال است و صفحهٔ ورود صادقانه همین را به کاربر می‌گوید.
          نشانی بازگشت را هم همان‌جا در کنسول گوگل برای دامنهٔ سایتت ثبت کن و این‌جا بنویس تا دم دستت باشد.
        </p>
        <Field label="شناسهٔ کلاینت گوگل (Client ID)" value={authSettings.googleClientId} onChange={(v) => setAuthSettings((s) => ({ ...s, googleClientId: v }))} dir="ltr" placeholder="….apps.googleusercontent.com" />
        <Field label="نشانی بازگشت گوگل (Redirect URI)" value={authSettings.googleRedirectUri} onChange={(v) => setAuthSettings((s) => ({ ...s, googleRedirectUri: v }))} dir="ltr" placeholder="https://…" />
      </Card>

      <BigButton disabled={save.isPending} onClick={() => save.mutate()}>
        ذخیرهٔ همهٔ تنظیمات
      </BigButton>
    </PageShell>
  );
}
