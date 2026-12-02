import { useEffect, useMemo, useState } from "react";
import type { AppCtx } from "./ctx";
import { PageShell, Card, Stepper, Field, BigButton } from "./ui";
import { CATALOG, catalogItem } from "./data/catalog";
import {
fa, faNum, catDays, fileToDataUrl, stockFromCatalog, CATALOG_GROUPS,
type Member, type StockItem,
} from "./state";
import familyBg from "./assets/family-bg.jpg";
import stockBg from "./assets/stock-bg.jpg";

/* ================= Family ================= */
export function FamilyPage(x: AppCtx) {
  const s = x.state;
  const [name, setName] = useState("");
  const [rel, setRel] = useState("");
  const [sos, setSos] = useState("");
  const setField = (k: keyof typeof s.fields) => (v: string) =>
    x.update((st) => ({ ...st, fields: { ...st.fields, [k]: v } }));

  const buildSos = () => {
    const lines = ["کمک! ما در بحران هستیم و به کمک نیاز داریم."];
    if (s.fields.homeCity) lines.push("نشانی ما: " + s.fields.homeCity + (s.fields.homeAddr ? "، " + s.fields.homeAddr : ""));
    const w = catDays(s, "water");
    const f = catDays(s, "food");
    if (w !== null && w !== Infinity) lines.push("آب ما حدود " + faNum(w, 1) + " روز دیگر تمام می‌شود.");
    if (f !== null && f !== Infinity) lines.push("غذای ما حدود " + faNum(f, 1) + " روز دیگر تمام می‌شود (برای " + fa(s.people) + " نفر).");
    lines.push("لطفاً این پیام را به امداد یا نزدیکان ما برسانید.");
    setSos(lines.join("\n"));
  };

  return (
    <PageShell bg={familyBg} title="خانواده" onBack={x.back}>
      <Card>
        <div className="flex items-center justify-between">
          <span className="font-black">چند نفری؟</span>
          <Stepper
            label="تعداد افراد خانواده"
            value={s.people}
            min={1}
            max={30}
            onChange={(v) => x.update((st) => ({ ...st, people: Math.max(1, v) }))}
          />
        </div>
      </Card>

      <Card>
        <h3 className="mb-2 font-black">اعضای خانواده</h3>
        {s.members.length === 0 ? (
          <p className="py-2 text-[#52645a]">هنوز عضوی ثبت نشده.</p>
        ) : (
          <div className="mb-3 grid grid-cols-3 gap-3">
            {s.members.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => x.openMember(m.id)}
                className="flex flex-col items-center gap-1"
                aria-label={"مشخصات " + m.name}
              >
                {m.photo ? (
                  <img src={m.photo} alt={m.name} className="h-20 w-20 rounded-full object-cover" />
                ) : (
                  <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#edf1ec]">
                    <svg viewBox="0 0 24 24" className="h-9 w-9 text-[#0b7a55]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <circle cx="12" cy="8" r="3.6" /><path d="M5 20c.9-3.6 3.6-5.4 7-5.4s6.1 1.8 7 5.4" />
                    </svg>
                  </span>
                )}
                <span className="text-sm font-bold">{m.name}</span>
              </button>
            ))}
          </div>
        )}
        <Field label="نام عضو تازه" value={name} onChange={setName} placeholder="نام کامل" />
        <Field label="نسبت" value={rel} onChange={setRel} placeholder="مثلاً: پدر، مادر، فرزند…" />
        <BigButton
          onClick={() => {
            if (!name.trim()) {
              x.toast("اول نام عضو را بنویس");
              return;
            }
            const m: Member = {
              id: "m" + Date.now().toString(36),
              name: name.trim(),
              rel: rel.trim(),
              age: "",
              phone: "",
              addr: "",
              blood: "",
              photo: "",
            };
            x.update((st) => ({ ...st, members: [...st.members, m] }));
            setName("");
            setRel("");
            x.toast("عضو اضافه شد");
          }}
        >
          + اضافه کردن عضو
        </BigButton>
      </Card>

      <Card>
        <h3 className="mb-2 font-black">نشانی و قرار ملاقات</h3>
        <Field label="شهر و محله" value={s.fields.homeCity} onChange={setField("homeCity")} placeholder="مثلاً: تهران، محله نارمک" />
        <Field label="نشانی خانه" value={s.fields.homeAddr} onChange={setField("homeAddr")} placeholder="خیابان، کوچه، پلاک" />
        <Field label="موقعیت خانه" value={s.fields.homeLoc} onChange={setField("homeLoc")} placeholder="مثلاً: طبقه سوم، روبه‌روی پارک" />
        <Field label="محل قرار اول" value={s.fields.rally} onChange={setField("rally")} placeholder="مثلاً: پارک سر کوچه" />
        <Field label="محل قرار دوم" value={s.fields.rally2} onChange={setField("rally2")} placeholder="مثلاً: مسجد محل، مدرسه…" />
        <Field label="یادداشت پزشکی خانواده" value={s.fields.medNotes} onChange={setField("medNotes")} placeholder="بیماری‌ها، داروهای روزانه، حساسیت‌ها…" />
      </Card>

      <Card>
        <h3 className="mb-2 font-black">پیام کمک (SOS)</h3>
        <p className="mb-2 text-sm leading-7 text-[#52645a]">
          این پیام آماده را بساز تا در بحران با یک دکمه برای هرکس بفرستی.
        </p>
        <BigButton color="bg-[#bf3527]" onClick={buildSos}>
          ساختن پیام کمک
        </BigButton>
        {sos && (
          <div className="mt-3">
            <p className="whitespace-pre-line rounded-2xl bg-[#fbf0d5] p-3 text-sm leading-7">{sos}</p>
            <div className="mt-2 flex gap-2">
              <a
                href={"sms:?&body=" + encodeURIComponent(sos)}
                className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-[#0b7a55] font-black text-white"
              >
                فرستادن با پیامک
              </a>
              <button
                type="button"
                className="min-h-11 flex-1 rounded-full bg-[#edf1ec] font-black"
                onClick={() => {
                  if (navigator.clipboard) {
                    void navigator.clipboard.writeText(sos).then(
                      () => x.toast("پیام کپی شد"),
                      () => x.toast("کپی نشد"),
                    );
                  }
                }}
              >
                کپی پیام
              </button>
            </div>
          </div>
        )}
      </Card>
    </PageShell>
  );
}

/* ================= Member detail ================= */
export function MemberPage(x: AppCtx) {
  const m = x.state.members.find((mm) => mm.id === x.memberId);
  if (!m) {
    return (
      <PageShell bg={familyBg} title="مشخصات عضو" onBack={x.back}>
        <Card>
          <p>این عضو پیدا نشد.</p>
        </Card>
      </PageShell>
    );
  }
  const set = (patch: Partial<Member>) =>
    x.update((st) => ({
      ...st,
      members: st.members.map((mm) => (mm.id === m.id ? { ...mm, ...patch } : mm)),
    }));
  return (
    <PageShell bg={familyBg} title={m.name || "مشخصات عضو"} onBack={x.back}>
      <Card>
        <div className="mb-3 flex flex-col items-center">
          <label className="cursor-pointer" aria-label="تغییر عکس عضو">
            {m.photo ? (
              <img src={m.photo} alt={m.name} className="h-32 w-32 rounded-full object-cover" />
            ) : (
              <span className="flex h-32 w-32 items-center justify-center rounded-full bg-[#edf1ec]">
                <svg viewBox="0 0 24 24" className="h-14 w-14 text-[#0b7a55]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="8" r="3.6" /><path d="M5 20c.9-3.6 3.6-5.4 7-5.4s6.1 1.8 7 5.4" />
                </svg>
              </span>
            )}
            <span className="mt-1 block text-center text-sm font-bold text-[#0b7a55]">تغییر عکس</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              aria-label="انتخاب عکس عضو"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void fileToDataUrl(f).then((url) => set({ photo: url })).catch(() => x.toast("عکس خوانده نشد"));
              }}
            />
          </label>
        </div>
        <Field label="نام کامل" value={m.name} onChange={(v) => set({ name: v })} />
        <Field label="نسبت" value={m.rel} onChange={(v) => set({ rel: v })} />
        <Field label="سن" value={m.age} onChange={(v) => set({ age: v })} inputMode="numeric" />
        <Field label="شماره تلفن" value={m.phone} onChange={(v) => set({ phone: v })} type="tel" dir="ltr" />
        <Field label="نشانی" value={m.addr} onChange={(v) => set({ addr: v })} />
        <Field label="گروه خونی" value={m.blood} onChange={(v) => set({ blood: v })} placeholder="مثلاً: O+" dir="ltr" />
        <button
          type="button"
          className="mt-2 min-h-11 w-full rounded-full bg-[#fbe9e4] font-black text-[#bf3527]"
          onClick={() => {
            x.update((st) => ({ ...st, members: st.members.filter((mm) => mm.id !== m.id) }));
            x.back();
          }}
        >
          حذف این عضو
        </button>
      </Card>
    </PageShell>
  );
}

/* ================= Assets (stock) ================= */
const CAT_LABELS: Record<string, string> = {
  water: "آب",
  food: "غذا",
  med: "دارو و درمان",
  fuel: "سوخت و انرژی",
  other: "سایر",
};

export function StockPage(x: AppCtx) {
  const s = x.state;
  const cats = ["water", "food", "fuel", "med", "other"] as const;
  const setQty = (key: string, qty: number) =>
    x.update((st) => ({
      ...st,
      stock:
        qty <= 0
          ? st.stock.filter((i) => i.key !== key)
          : st.stock.map((i) => (i.key === key ? { ...i, qty } : i)),
    }));
  return (
    <PageShell bg={stockBg} title="دارایی‌هام" onBack={x.back}>
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <span className="font-black">چند نفری؟</span>
          <Stepper label="تعداد افراد" value={s.people} min={1} max={30}
            onChange={(v) => x.update((st) => ({ ...st, people: Math.max(1, v) }))} />
        </div>
        <div className="flex items-center justify-between">
          <span className="font-black">هدف چند روزه؟</span>
          <Stepper label="هدف چند روزه" value={s.needsDays} min={0} max={365}
            onChange={(v) => x.update((st) => ({ ...st, needsDays: v, needsDaysSet: v > 0 }))} />
        </div>
        <p className="mt-1 text-sm text-[#52645a]">هدف را خودت انتخاب می‌کنی؛ حلقه‌های صفحهٔ اصلی با همین هدف پر می‌شوند.</p>
      </Card>

      <div className="mb-3">
        <BigButton onClick={() => { x.setAddGroup(null); x.go("add"); }}>
          + دارایی‌ها رو اضافه کن
        </BigButton>
      </div>

      <Card>
        <h3 className="mb-2 font-black">چیزهایی که دارم</h3>
        {s.stock.length === 0 && <p className="py-1 text-[#52645a]">هنوز چیزی ثبت نشده است.</p>}
        {cats.map((cat) => {
          const items = s.stock.filter((i) => i.cat === cat);
          if (!items.length) return null;
          return (
            <div key={cat} className="mb-2">
              <h4 className="mb-1 font-extrabold text-[#075c40]">{CAT_LABELS[cat]}</h4>
              {items.map((i) => (
                <div key={i.key} className="flex items-center justify-between gap-2 border-t border-dashed border-[#c9d4c9] py-2">
                  <span className="text-sm font-bold leading-6">
                    {i.name}
                    <span className="block text-xs font-normal text-[#52645a]">{i.unit}</span>
                  </span>
                  <Stepper label={"مقدار " + i.name} value={i.qty} step={catalogItem(i.key)?.step ?? 1}
                    onChange={(v) => setQty(i.key, v)} />
                </div>
              ))}
            </div>
          );
        })}
      </Card>

      <Card>
        <h3 className="mb-2 font-black">برای چند روز آماده‌ای؟</h3>
        {cats.map((cat) => {
          const d = catDays(s, cat);
          if (d === null) return null;
          return (
            <div key={cat} className="flex justify-between border-t border-dashed border-[#c9d4c9] py-2 first:border-0">
              <span className="font-bold">{CAT_LABELS[cat]}</span>
              <span className="font-black">{d === Infinity ? "∞" : faNum(d, 1) + " روز"}</span>
            </div>
          );
        })}
        {s.stock.length === 0 && <p className="text-[#52645a]">وقتی دارایی اضافه کنی، این‌جا می‌بینی برای چند روز کافی است.</p>}
        {s.stock.some((i) => i.cat === "food" && !(i.kcal > 0)) && (
          <p className="mt-2 rounded-2xl bg-[#fbf0d5] p-3 text-sm leading-7">
            ⚠ بعضی غذاها در فهرست آماده نیستند و روزهای غذایشان حساب نشده است؛ از بخش «اضافه کن» همان قلمِ آماده را انتخاب کن تا دقیق حساب شود.
          </p>
        )}
      </Card>
    </PageShell>
  );
}

/* ================= Add assets ================= */
export function AddPage(x: AppCtx) {
  const s = x.state;
  const group = x.addGroup;
  const [draft, setDraft] = useState<Record<string, number>>({});
  const [savedTick, setSavedTick] = useState(false);
  const [cName, setCName] = useState("");
  const [cQty, setCQty] = useState(1);
  const [cUnit, setCUnit] = useState("عدد");
  const [cCat, setCCat] = useState("other");

  useEffect(() => {
    const d: Record<string, number> = {};
    for (const i of s.stock) d[i.key] = i.qty;
    setDraft(d);
    setSavedTick(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [group]);

  const groups = useMemo(() => {
    if (group === "__food__") return CATALOG_GROUPS.filter((g) => CATALOG.some((c) => c.group === g && c.cat === "food"));
    if (group) return [group];
    return CATALOG_GROUPS;
  }, [group]);

  const commit = (backToCats: boolean) => {
    x.update((st) => {
      let stock = [...st.stock];
      for (const g of groups) {
        for (const c of CATALOG.filter((cc) => cc.group === g)) {
          if (group === "__food__" && c.cat !== "food") continue;
          const q = draft[c.id] ?? 0;
          stock = stock.filter((i) => i.key !== c.id);
          if (q > 0) {
            const row = stockFromCatalog(c.id, q);
            if (row) stock.push(row);
          }
        }
      }
      return { ...st, stock };
    });
    if (backToCats) {
      setSavedTick(true);
      x.toast("ثبت شد ✓");
      x.setAddGroup(null);
    }
  };

  if (!group) {
    return (
      <PageShell bg={stockBg} title="دارایی‌ها رو اضافه کن" onBack={x.back}>
        <div className="grid grid-cols-2 gap-3">
          {CATALOG_GROUPS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => x.setAddGroup(g)}
              className="min-h-20 rounded-3xl border border-[#e2e7e1] bg-white/85 p-4 text-right shadow-sm"
              aria-label={"دسته " + g}
            >
              <span className="block text-lg font-black">{g}</span>
              <span className="text-sm text-[#52645a]">
                {fa(CATALOG.filter((c) => c.group === g).length)} قلم
              </span>
            </button>
          ))}
        </div>

        <Card className="mt-3">
          <h3 className="mb-2 font-black">قلم دلخواه</h3>
          <Field label="نام قلم" value={cName} onChange={setCName} placeholder="مثلاً: کنسرو ذرت خانگی" />
          <div className="mb-2 flex items-end justify-between gap-2">
            <div className="flex-1">
              <Field label="واحد" value={cUnit} onChange={setCUnit} placeholder="عدد، کیلوگرم، لیتر…" />
            </div>
            <Stepper label="مقدار قلم دلخواه" value={cQty} min={0} onChange={setCQty} />
          </div>
          <label className="mb-1 block text-sm font-bold text-[#52645a]" htmlFor="ccat">دسته</label>
          <select
            id="ccat"
            className="mb-3 min-h-11 w-full rounded-2xl border border-[#e2e7e1] bg-white px-3"
            value={cCat}
            onChange={(e) => setCCat(e.target.value)}
          >
            {Object.entries(CAT_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <BigButton
            onClick={() => {
              if (!cName.trim() || cQty <= 0) {
                x.toast("نام و مقدار قلم را کامل کن");
                return;
              }
              const row: StockItem = {
                key: "custom:" + Date.now().toString(36),
                name: cName.trim(),
                qty: cQty,
                unit: cUnit.trim() || "عدد",
                cat: cCat,
                kcal: 0,
                daily: 0,
              };
              x.update((st) => ({ ...st, stock: [...st.stock, row] }));
              setCName("");
              setCQty(1);
              x.toast("ثبت شد ✓");
            }}
          >
            افزودن قلم دلخواه
          </BigButton>
        </Card>

        <BigButton color="bg-[#075c40]" onClick={() => x.go("home")}>
          ثبت کلی — رفتن به خانه
        </BigButton>
        {savedTick && <p className="mt-2 text-center font-bold text-[#0b7a55]">ثبت شد ✓</p>}
      </PageShell>
    );
  }

  return (
    <PageShell bg={stockBg} title={group === "__food__" ? "غذاها" : group} onBack={() => x.setAddGroup(null)}>
      {groups.map((g) => (
        <Card key={g}>
          {group === "__food__" && <h3 className="mb-1 font-black text-[#075c40]">{g}</h3>}
          {CATALOG.filter((c) => c.group === g && (group !== "__food__" || c.cat === "food")).map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-2 border-t border-dashed border-[#c9d4c9] py-2 first:border-0">
              <span className="text-sm font-bold leading-6">
                {c.name}
                <span className="block text-xs font-normal text-[#52645a]">{c.basis}</span>
              </span>
              <Stepper
                label={"مقدار " + c.name}
                value={draft[c.id] ?? 0}
                step={c.step}
                onChange={(v) => setDraft((d) => ({ ...d, [c.id]: v }))}
              />
            </div>
          ))}
        </Card>
      ))}
      <BigButton onClick={() => commit(true)}>ثبت</BigButton>
    </PageShell>
  );
}
