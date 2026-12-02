import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { api } from "./api";
import type { AppCtx, CartLine, Page } from "./ctx";
import {
useLocalState, fa, faNum, catDays, bagStats, ringPct, levelStroke,
DEFAULT_STATE, accountDataJson, stateFromAccountJson, hasPersonalData,
type AuthSession,
} from "./state";
import { Ring } from "./ui";
import { FamilyPage, MemberPage, StockPage, AddPage } from "./pages1";
import { PacksPage, CustomPage, StorePage, CheckoutPage } from "./pages2";
import { BagPage, GuidePage, MedsPage, PricesPage, TelsPage, AdminPage, MeSheet } from "./pages3";
import { AuthPage } from "./pages4";
import hopeBg from "./assets/hope-bg.jpg";
import moonlight from "./assets/moonlight.mp3";

export function App() {
  const [state, update] = useLocalState();
  const [stack, setStack] = useState<Page[]>(["home"]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [meOpen, setMeOpen] = useState(false);
  const [cart, setCartState] = useState<CartLine[]>([]);
  const [gearCart, setGearCart] = useState<Record<string, number>>({});
  const [addGroup, setAddGroup] = useState<string | null>(null);
  const [memberId, setMemberId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState("");
  const toastTimer = useRef<number | undefined>(undefined);
  const page = stack[stack.length - 1] ?? "home";

  /* Visit history (تاریخچهٔ بازدید): every section opened is recorded in
   * the personal state (capped at the last 60, no repeat of the section
   * already on top). For a signed-in user it is part of the account
   * document, so it shows only on their own «حساب من» page. */
  useEffect(() => {
    update((st) => {
      const last = st.visits[st.visits.length - 1];
      if (last && last.page === page) return st;
      const visits = [...st.visits, { page, at: new Date().toISOString() }].slice(-60);
      return { ...st, visits };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const shop = useQuery({ queryKey: ["shop-data"], queryFn: () => api.getShopData({}) });

  /* Background music: Moonlight Sonata, volume 0.10, stays muted across
   * pages once muted (persisted in local state). Starts on first touch
   * because browsers block autoplay with sound. */
  const audioRef = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    const a = new Audio(moonlight);
    a.loop = true;
    a.volume = 0.1;
    a.muted = state.musicMuted;
    audioRef.current = a;
    const start = () => {
      if (audioRef.current && audioRef.current.paused) {
        void audioRef.current.play().catch(() => undefined);
      }
    };
    window.addEventListener("pointerdown", start);
    return () => {
      window.removeEventListener("pointerdown", start);
      a.pause();
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = state.musicMuted;
  }, [state.musicMuted]);

  /* Ask for notification permission once, when the app is first opened. */
  useEffect(() => {
    try {
      if ("Notification" in window && Notification.permission === "default") {
        void Notification.requestPermission().catch(() => undefined);
      }
    } catch {
      /* not available in this webview */
    }
  }, []);

  const toast = (msg: string) => {
    setToastMsg(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(""), 2600);
  };

  /* ---------------- Accounts (ورود و ثبت‌نام) ----------------
   * Guests: everything stays on this device, exactly as before.
   * Signed in: the personal data document is stored under the account on
   * the server; edits sync up (debounced) and signing in on another
   * device downloads the account's own data. Nobody else can see it. */
  const stateRef = useRef(state);
  stateRef.current = state;
  const accountJsonRef = useRef<string | null>(null);
  const hydratingRef = useRef(false);
  const token = state.auth?.token ?? null;

  const completeLogin = async (session: AuthSession) => {
    const local = stateRef.current;
    const guestHasData = hasPersonalData(local);
    update((st) => ({ ...st, auth: session }));
    let downloaded: string | null = null;
    try {
      const r = await api.getUserData({ token: session.token });
      downloaded = r.dataJson;
    } catch {
      downloaded = null;
    }
    if (downloaded) {
      /* The account already has data: it wins on this device (the guest
       * data on this device is replaced by the account's own data). */
      accountJsonRef.current = downloaded;
      hydratingRef.current = true;
      update((st) => stateFromAccountJson(downloaded as string, { ...st, auth: session }) ?? { ...st, auth: session });
      window.setTimeout(() => (hydratingRef.current = false), 300);
      toast("خوش آمدی؛ اطلاعات حسابت بارگذاری شد");
    } else {
      /* First sign-in for this account: the guest data on this device
       * moves into the account. */
      const doc = accountDataJson({ ...local, auth: session });
      accountJsonRef.current = doc;
      try {
        await api.saveUserData({ token: session.token, dataJson: doc });
      } catch {
        /* stays queued for the next sync */
      }
      toast(guestHasData ? "خوش آمدی؛ اطلاعات این گوشی به حسابت منتقل شد" : "خوش آمدی؛ حسابت آماده است");
    }
    setStack(["home"]);
  };

  const logout = () => {
    const t = stateRef.current.auth?.token;
    if (t) void api.logout({ token: t }).catch(() => undefined);
    accountJsonRef.current = null;
    update((st) => ({ ...DEFAULT_STATE, musicMuted: st.musicMuted }));
    setStack(["home"]);
    toast("از حسابت خارج شدی؛ اطلاعاتت در حسابت محفوظ است");
  };

  /* Keep the account's stored data in step with this device while
   * signed in (debounced; skips the document we just downloaded). */
  useEffect(() => {
    if (!token) return;
    if (hydratingRef.current) return;
    const doc = accountDataJson(state);
    if (doc === accountJsonRef.current) return;
    const t = window.setTimeout(() => {
      accountJsonRef.current = doc;
      void api.saveUserData({ token, dataJson: doc }).catch(() => {
        if (accountJsonRef.current === doc) accountJsonRef.current = null;
      });
    }, 1200);
    return () => window.clearTimeout(t);
  }, [state, token]);

  /* On open, confirm the saved session is still valid; refresh the
   * account profile, and sign out locally if it has expired. */
  useEffect(() => {
    const t = stateRef.current.auth?.token;
    if (!t) return;
    let cancelled = false;
    void api
      .authState({ token: t })
      .then((r) => {
        if (cancelled) return;
        if (!r.user) {
          accountJsonRef.current = null;
          update((st) => (st.auth?.token === t ? { ...st, auth: null } : st));
        } else if (stateRef.current.auth?.token === t) {
          update((st) => ({ ...st, auth: { token: t, user: r.user as AuthSession["user"] } }));
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const go = (p: Page) =>
    setStack((s) => (s[s.length - 1] === p ? s : [...s, p]));
  const back = () =>
    setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));

  const x: AppCtx = {
    state,
    update,
    go,
    back,
    shop: shop.data,
    cart,
    setCart: setCartState,
    addToCart: (line) =>
      setCartState((c) => {
        const i = c.findIndex(
          (l) => l.kind === line.kind && l.id === line.id && (l.tier ?? "mid") === (line.tier ?? "mid"),
        );
        if (i < 0) return [...c, line];
        return c.map((l, j) => (j === i ? { ...l, qty: l.qty + line.qty } : l));
      }),
    gearCart,
    setGearCart,
    toast,
    openMenu: () => setMenuOpen(true),
    openMe: () => setMeOpen(true),
    addGroup,
    setAddGroup,
    memberId,
    openMember: (id) => {
      setMemberId(id);
      go("member");
    },
    auth: state.auth,
    completeLogin,
    logout,
  };

  return (
    <div className="min-h-dvh bg-[#f5f6f4] text-[#17251e]">
      <SafeAreaTopScrim backgroundColor="#f5f6f4" />
      {page === "home" && <HomePage x={x} />}
      {page === "family" && <FamilyPage {...x} />}
      {page === "member" && <MemberPage {...x} />}
      {page === "stock" && <StockPage {...x} />}
      {page === "add" && <AddPage {...x} />}
      {page === "packs" && <PacksPage {...x} />}
      {page === "custom" && <CustomPage {...x} />}
      {page === "store" && <StorePage {...x} />}
      {page === "bag" && <BagPage {...x} />}
      {page === "guide" && <GuidePage {...x} />}
      {page === "meds" && <MedsPage {...x} />}
      {page === "prices" && <PricesPage {...x} />}
      {page === "tels" && <TelsPage {...x} />}
      {page === "admin" && <AdminPage {...x} />}
      {page === "checkout" && <CheckoutPage {...x} />}
      {page === "auth" && <AuthPage {...x} />}

      {menuOpen && <MenuDrawer x={x} close={() => setMenuOpen(false)} />}
      {meOpen && <MeSheet {...x} close={() => setMeOpen(false)} />}
      {toastMsg && (
        <div className="fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4" role="status">
          <span className="rounded-full bg-[#17251e] px-5 py-2.5 font-bold text-white shadow-lg">{toastMsg}</span>
        </div>
      )}
    </div>
  );
}

/* ================= Home (layout kept exactly as the current version) ================= */
function HomePage({ x }: { x: AppCtx }) {
  const s = x.state;
  const w = catDays(s, "water");
  const f = catDays(s, "food");
  const fu = catDays(s, "fuel");
  const bag = bagStats(s);
  const targetNote = s.needsDaysSet && s.needsDays ? "هدف: " + fa(s.needsDays) + " روز" : "هدفی انتخاب نشده";

  const tile = (
    label: string,
    days: number | null,
    onClick: () => void,
    aria: string,
  ) => {
    const pct = ringPct(s, days);
    return (
      <button type="button" onClick={onClick} aria-label={aria} className="flex flex-col items-center gap-0.5">
        <Ring pct={pct} stroke={levelStroke(pct)}>
          <span>{days === null ? "—" : days === Infinity ? "∞" : faNum(days, 1)}</span>
        </Ring>
        <span className="text-sm font-black">{label}</span>
        <span className="text-xs text-[#52645a]">
          {pct === null ? targetNote : fa(Math.round(pct)) + "٪ از " + targetNote}
        </span>
      </button>
    );
  };

  return (
    <div className="page-anim relative flex h-dvh flex-col overflow-hidden px-5 pb-5 pt-3">
      <img src={hopeBg} alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(168deg,rgba(238,246,238,0.8),rgba(243,248,242,0.64)_46%,rgba(245,246,244,0.82))]" />
      <div className="relative flex items-center justify-between">
        <button
          type="button"
          onClick={x.openMenu}
          aria-label="باز کردن منو"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/80 shadow"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => x.update((st) => ({ ...st, musicMuted: !st.musicMuted }))}
          aria-label={s.musicMuted ? "پخش موسیقی پس‌زمینه" : "بی‌صدا کردن موسیقی پس‌زمینه"}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/80 shadow"
        >
          {s.musicMuted ? (
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 5 6 9H3v6h3l5 4z" /><path d="m16 9 5 6M21 9l-5 6" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.4 5.6a9 9 0 0 1 0 12.8" />
            </svg>
          )}
        </button>
      </div>

      {/* ورود / ثبت‌نام — روی خود صفحهٔ اصلی، بالای صفحه و دیدنی، بدون نیاز به باز کردن منو.
          وقتی وارد شده: نام حساب (با زدن روش می‌رود به صفحهٔ حساب) و دکمهٔ خروج از حساب، همان‌جا. */}
      {x.auth ? (
        <div className="relative mt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => x.go("auth")}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-white/85 px-4 font-black text-[#075c40] shadow"
            aria-label="حساب من"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 flex-none" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="8" r="3.6" /><path d="M5 20c.9-3.6 3.6-5.4 7-5.4s6.1 1.8 7 5.4" />
            </svg>
            <span className="truncate">{x.auth.user.displayName || "حساب من"}</span>
          </button>
          <button
            type="button"
            onClick={x.logout}
            className="min-h-12 flex-none rounded-full bg-[#fbe9e4]/90 px-4 font-black text-[#8c2b1e] shadow"
          >
            خروج از حساب
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => x.go("auth")}
          className="relative mt-2 min-h-12 w-full rounded-full bg-[#0b7a55] font-black text-white shadow-lg"
        >
          ورود / ثبت‌نام
        </button>
      )}

      {/* کارت من — بالای صفحه، وسط، بالای آمار */}
      <div className="relative mt-1 flex justify-center">
        <button
          type="button"
          onClick={x.openMe}
          aria-haspopup="dialog"
          aria-label="کارت من"
          className="flex flex-col items-center gap-1"
        >
          {s.me.photo ? (
            <img src={s.me.photo} alt={s.me.name || "کارت من"} className="h-20 w-20 rounded-full object-cover shadow" />
          ) : (
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#dff2e7] shadow">
              <svg viewBox="0 0 24 24" className="h-9 w-9 text-[#0b7a55]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="8" r="3.6" /><path d="M5 20c.9-3.6 3.6-5.4 7-5.4s6.1 1.8 7 5.4" />
              </svg>
            </span>
          )}
          <span className="text-base font-black drop-shadow-sm">{s.me.name || "کارت من"}</span>
        </button>
      </div>

      {/* آمار */}
      <div className="relative mt-3 p-4">
        <div className="mb-2 flex items-center justify-between text-[15px]">
          <span className="font-black text-[#075c40]">خانواده</span>
          <span>
            <b>{fa(s.people)} نفر</b> · <b>{fa(s.members.length)} عضو</b> ثبت‌شده
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1">
          {tile("آب · روز", w, () => { x.setAddGroup("مایعات"); x.go("add"); }, "آمار آب — رفتن به بخش آب")}
          {tile("غذا · روز", f, () => { x.setAddGroup("__food__"); x.go("add"); }, "آمار غذا — رفتن به بخش غذا")}
          {tile("سوخت · روز", fu, () => { x.setAddGroup("سوخت"); x.go("add"); }, "آمار سوخت — رفتن به بخش سوخت")}
          <button type="button" onClick={() => x.go("bag")} aria-label="آمار کیف اضطراری — رفتن به کیف اضطراری" className="flex flex-col items-center gap-0.5">
            <Ring pct={bag.pct} stroke={levelStroke(bag.pct)}>
              <span>{fa(bag.pct)}٪</span>
            </Ring>
            <span className="text-sm font-black">کیف اضطراری</span>
            <span className="text-xs text-[#52645a]">{fa(bag.done)} از {fa(bag.total)} قلم آماده</span>
          </button>
        </div>
        <div className="mt-2 flex items-center justify-between text-[15px]">
          <span className="font-black text-[#075c40]">دارایی‌ها</span>
          <span><b>{fa(s.stock.length)} قلم</b> ثبت‌شده</span>
        </div>
      </div>

      <div className="flex-1" />

      {/* دو دکمهٔ پایین صفحه */}
      <div className="relative flex flex-col gap-3">
        <button
          type="button"
          onClick={() => x.go("family")}
          className="flex min-h-[104px] items-center gap-3 rounded-[28px] bg-[linear-gradient(150deg,rgba(226,243,233,0.92),rgba(213,236,221,0.86))] p-5 text-right text-[#17251e] shadow-lg"
        >
          <span className="flex h-14 w-14 flex-none items-center justify-center rounded-full bg-[#0b7a55] text-white">
            <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5" /><circle cx="17.5" cy="9" r="2.6" /><path d="M16 15.2c2.9.2 4.9 1.8 5.5 4.8" />
            </svg>
          </span>
          <span>
            <span className="block text-xl font-black">وضعیت خانواده</span>
            <span className="block text-sm text-[#52645a]">اعضا، شماره‌ها، نشانی و گروه خونی</span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => x.go("stock")}
          className="flex min-h-[104px] items-center gap-3 rounded-[28px] bg-[linear-gradient(150deg,rgba(253,240,211,0.92),rgba(251,231,186,0.86))] p-5 text-right text-[#17251e] shadow-lg"
        >
          <span className="flex h-14 w-14 flex-none items-center justify-center rounded-full bg-[#e8a33d] text-[#5c3d00]">
            <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 8 12 3 3 8v8l9 5 9-5z" /><path d="M3 8l9 5 9-5" /><path d="M12 13v8" />
            </svg>
          </span>
          <span>
            <span className="block text-xl font-black">دارایی‌ها</span>
            <span className="block text-sm text-[#52645a]">آب، غذا، دارو و سوختِ خانه</span>
          </span>
        </button>
      </div>
    </div>
  );
}

/* ================= Drawer menu (opens from the left) ================= */
function MenuDrawer({ x, close }: { x: AppCtx; close: () => void }) {
  const taps = useRef(0);
  const tapTimer = useRef<number | undefined>(undefined);
  const items: { label: string; desc: string; page: Page }[] = useMemo(
    () => [
      { label: "راهنمای بقا", desc: "راهنمای کوتاه بحران و دفترچهٔ بقا در بحران تهران", page: "guide" },
      { label: "راهنمای داروها", desc: "داروهای مشخص با کاربرد و هشدار", page: "meds" },
      { label: "شماره‌های اضطراری", desc: "اورژانس، آتش‌نشانی، پلیس و هلال احمر", page: "tels" },
      { label: "قیمت روز مواد غذایی", desc: "قیمت امروز اقلام پک، همین‌جا در برنامه", page: "prices" },
      { label: "فروشگاه", desc: "سفارش خوراکی و وسایل اضطراری", page: "store" },
      { label: "پک‌ها", desc: "پک‌های آمادهٔ ۷، ۱۴ و ۳۰ روزه و پک سفارشی", page: "packs" },
      { label: "کیف اضطراری", desc: "چک‌لیست کیف کنار در", page: "bag" },
    ],
    [],
  );
  const onHeaderTap = () => {
    taps.current += 1;
    window.clearTimeout(tapTimer.current);
    tapTimer.current = window.setTimeout(() => (taps.current = 0), 2000);
    if (taps.current >= 5) {
      taps.current = 0;
      close();
      x.go("admin");
    }
  };
  return (
    <div className="fixed inset-0 z-50" role="navigation" aria-label="منوی برنامه">
      <button type="button" aria-label="بستن منو" className="absolute inset-0 bg-black/40" onClick={close} />
      <div className="drawer-anim absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e2e7e1] px-4 py-3">
          <button
            type="button"
            onClick={onHeaderTap}
            className="flex items-center gap-2 text-lg font-black"
            aria-label="سربرگ منو"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ffc95e]">
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-[#6b4a00]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8" />
              </svg>
            </span>
            منو
          </button>
          <button type="button" onClick={close} aria-label="بستن منو" className="flex h-10 w-10 items-center justify-center rounded-full bg-[#edf1ec]">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          {items.map((it) => (
            <button
              key={it.page}
              type="button"
              onClick={() => {
                close();
                x.go(it.page);
              }}
              className="mb-2 block min-h-14 w-full rounded-3xl border border-[#e2e7e1] bg-white/80 px-4 py-3 text-right shadow-sm"
            >
              <span className="block font-black">{it.label}</span>
              <span className="block text-sm text-[#52645a]">{it.desc}</span>
            </button>
          ))}
        </div>
        <div className="border-t border-[#e2e7e1] p-3">
          <button
            type="button"
            onClick={() => x.update((st) => ({ ...st, musicMuted: !st.musicMuted }))}
            className="min-h-12 w-full rounded-full bg-[#edf1ec] font-black"
            aria-label={x.state.musicMuted ? "روشن کردن موسیقی پس‌زمینه" : "خاموش کردن موسیقی پس‌زمینه"}
          >
            {x.state.musicMuted ? "روشن کردن موسیقی پس‌زمینه" : "خاموش کردن موسیقی پس‌زمینه"}
          </button>
        </div>
      </div>
    </div>
  );
}
