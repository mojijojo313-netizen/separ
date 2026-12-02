import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { AppCtx } from "./ctx";
import { PageShell, Card, Field, BigButton } from "./ui";
import { fa, faNum, faMoney, faDate, faDateTime, bagStats, catDays } from "./state";
import { api } from "./api";
import familyBg from "./assets/family-bg.jpg";

/* Google Identity Services, loaded on demand when the owner has saved a
 * Google client id in the hidden admin settings. */
interface GoogleAccountsId {
  initialize: (cfg: {
    client_id: string;
    callback: (resp: { credential?: string }) => void;
    /* "popup": the account chooser opens as a small window on top of this
     * page and the user never leaves the site. Without it GIS may fall
     * back to a full-page redirect to accounts.google.com. */
    ux_mode: "popup";
  }) => void;
  renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
}
declare global {
  interface Window {
    google?: { accounts: { id: GoogleAccountsId } };
  }
}

type Mode = "login" | "register";

/** Persian names of the app's sections, for the visit history. */
const PAGE_LABELS: Record<string, string> = {
  home: "صفحهٔ اصلی",
  family: "وضعیت خانواده",
  member: "مشخصات عضو خانواده",
  stock: "دارایی‌ها",
  add: "افزودن دارایی",
  packs: "پک‌های آماده",
  custom: "پک سفارشی",
  store: "فروشگاه",
  bag: "کیف اضطراری",
  guide: "راهنمای بقا",
  meds: "راهنمای داروها",
  prices: "قیمت روز مواد غذایی",
  tels: "شماره‌های اضطراری",
  admin: "مدیریت",
  checkout: "ثبت سفارش",
  auth: "حساب من",
};

/* ================= Sign-in / Registration (ورود و ثبت‌نام) =================
 * Registration comes FIRST for anyone without an account: register with a
 * mobile number (confirmed by an SMS code) or with a Google account, then
 * sign in the same way. Guests are never forced here — the whole app keeps
 * working on-device without an account. */
export function AuthPage(x: AppCtx) {
  const cfg = useQuery({ queryKey: ["auth-config"], queryFn: () => api.getAuthConfig({}) });
  const [mode, setMode] = useState<Mode>("login");
  const [method, setMethod] = useState<"none" | "phone" | "google">("none");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState("");
  const [smsSent, setSmsSent] = useState(false);
  const [msg, setMsg] = useState("");
  const [finishing, setFinishing] = useState(false);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  const finish = async (token: string, user: { id: number; phone: string; email: string; displayName: string; provider: string }) => {
    setFinishing(true);
    try {
      await x.completeLogin({ token, user });
    } finally {
      setFinishing(false);
    }
  };

  const requestCode = useMutation({
    mutationFn: async () => await api.requestSmsCode({ phone, purpose: mode }),
    onSuccess: (r) => {
      if (!r.ok) {
        setMsg(r.error);
        return;
      }
      setMsg("");
      setCode("");
      setDevCode(r.devCode);
      setSmsSent(r.smsSent);
      setStep("code");
    },
    onError: () => setMsg("فرستادن کد نشد؛ اتصال اینترنت را چک کن و دوباره تلاش کن."),
  });

  const verifyCode = useMutation({
    mutationFn: async () =>
      await api.verifySmsCode({ phone, code, purpose: mode, displayName: mode === "register" ? name : "" }),
    onSuccess: (r) => {
      if (!r.ok || !r.user) {
        setMsg(r.error || "ورود نشد؛ دوباره تلاش کن.");
        return;
      }
      setMsg("");
      void finish(r.token, r.user);
    },
    onError: () => setMsg("بررسی کد نشد؛ اتصال اینترنت را چک کن و دوباره تلاش کن."),
  });

  const googleAuth = useMutation({
    mutationFn: async (idToken: string) => await api.googleAuth({ idToken, purpose: modeRef.current }),
    onSuccess: (r) => {
      if (!r.ok || !r.user) {
        setMsg(r.error || "ورود با گوگل نشد؛ دوباره تلاش کن.");
        return;
      }
      setMsg("");
      void finish(r.token, r.user);
    },
    onError: () => setMsg("ورود با گوگل نشد؛ اتصال اینترنت را چک کن و دوباره تلاش کن."),
  });

  /* Render the official Google button once GIS is available. */
  useEffect(() => {
    if (method !== "google") return;
    const clientId = cfg.data?.googleClientId;
    if (!clientId) return;
    let cancelled = false;
    const init = () => {
      if (cancelled || !window.google || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        ux_mode: "popup",
        callback: (resp) => {
          if (resp.credential) googleAuth.mutate(resp.credential);
        },
      });
      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        width: 280,
        locale: "fa",
        text: modeRef.current === "register" ? "signup_with" : "signin_with",
      });
    };
    if (window.google) {
      init();
      return;
    }
    const sc = document.createElement("script");
    sc.src = "https://accounts.google.com/gsi/client";
    sc.async = true;
    sc.defer = true;
    sc.onload = init;
    sc.onerror = () => setMsg("بارگذاری دکمهٔ گوگل نشد؛ اتصال اینترنت را چک کن.");
    document.head.appendChild(sc);
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [method, cfg.data?.googleClientId, mode]);

  const switchMode = (m: Mode) => {
    setMode(m);
    setMethod("none");
    setStep("phone");
    setCode("");
    setDevCode("");
    setMsg("");
  };

  /* Already signed in on this device: the «حساب من» page — the account's
   * registration info, the person's own recorded data and stock
   * (اطلاعات و موجودی من), and the sections they have visited
   * (تاریخچهٔ بازدید). Everything shown here comes from this account's
   * own data only; nobody else can see it. */
  if (x.auth) {
    const u = x.auth.user;
    const s = x.state;
    const bag = bagStats(s);
    const dayLine = (label: string, days: number | null) => (
      <div className="flex items-center justify-between py-1">
        <span className="text-[#52645a]">{label}</span>
        <b>{days === null ? "ثبت نشده" : days === Infinity ? "نامحدود" : faNum(days, 1) + " روز"}</b>
      </div>
    );
    return (
      <PageShell bg={familyBg} title="حساب من" onBack={x.back}>
        <Card>
          <p className="mb-1 text-lg font-black">{u.displayName || "حساب من"}</p>
          <p className="leading-8 text-[#52645a]">
            {u.provider === "phone" ? (
              <>با شمارهٔ موبایل <span dir="ltr" className="font-bold text-[#17251e]">{fa(u.phone)}</span> وارد شده‌ای.</>
            ) : (
              <>با حساب گوگل <span dir="ltr" className="font-bold text-[#17251e]">{u.email}</span> وارد شده‌ای.</>
            )}
          </p>
          <p className="leading-8 text-[#52645a]">
            اطلاعات این صفحه فقط مال حساب خودت است و کس دیگری آن را نمی‌بیند.
          </p>
        </Card>

        <h3 className="mb-2 mt-4 px-1 text-lg font-black text-[#075c40]">اطلاعات و موجودی من</h3>

        <Card>
          <p className="mb-1 font-black">خانواده</p>
          <p className="leading-8 text-[#52645a]">
            خانوار: <b className="text-[#17251e]">{fa(s.people)} نفر</b> ·{" "}
            <b className="text-[#17251e]">{fa(s.members.length)} عضو</b> ثبت‌شده
          </p>
          {s.members.length > 0 ? (
            <ul className="mt-1">
              {s.members.map((m) => (
                <li key={m.id} className="flex items-center justify-between border-t border-dashed border-[#c9d4c9] py-1.5">
                  <span className="font-bold">{m.name || "بدون نام"}</span>
                  <span className="text-sm text-[#52645a]">
                    {m.rel}
                    {m.blood ? " · گروه خونی " + m.blood : ""}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="leading-8 text-[#52645a]">هنوز عضوی از خانواده ثبت نشده است.</p>
          )}
          <button
            type="button"
            onClick={() => x.go("family")}
            className="mt-2 min-h-11 w-full rounded-full bg-[#edf1ec] font-black"
          >
            دیدن خانواده
          </button>
        </Card>

        <Card>
          <p className="mb-1 font-black">دارایی‌ها</p>
          <p className="leading-8 text-[#52645a]">
            <b className="text-[#17251e]">{fa(s.stock.length)} قلم</b> ثبت‌شده
            {s.needsDaysSet && s.needsDays ? <> · هدف: <b className="text-[#17251e]">{fa(s.needsDays)} روز</b></> : null}
          </p>
          <div className="mt-1 divide-y divide-dashed divide-[#c9d4c9]">
            {dayLine("آب", catDays(s, "water"))}
            {dayLine("غذا", catDays(s, "food"))}
            {dayLine("سوخت", catDays(s, "fuel"))}
          </div>
          {s.stock.length > 0 ? (
            <ul className="mt-1">
              {s.stock.map((i) => (
                <li key={i.key} className="flex items-center justify-between border-t border-dashed border-[#c9d4c9] py-1.5">
                  <span className="font-bold">{i.name}</span>
                  <span className="text-sm text-[#52645a]">{faNum(i.qty)} {i.unit}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="leading-8 text-[#52645a]">هنوز دارایی‌ای ثبت نشده است.</p>
          )}
          <button
            type="button"
            onClick={() => x.go("stock")}
            className="mt-2 min-h-11 w-full rounded-full bg-[#edf1ec] font-black"
          >
            دیدن دارایی‌ها
          </button>
        </Card>

        <Card>
          <p className="mb-1 font-black">کیف اضطراری</p>
          <p className="leading-8 text-[#52645a]">
            <b className="text-[#17251e]">{fa(bag.done)} از {fa(bag.total)} قلم</b> آماده است ({fa(bag.pct)}٪)
          </p>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-[#e9ede9]" role="img" aria-label={"کیف اضطراری " + fa(bag.pct) + " درصد آماده است"}>
            <div className="h-full rounded-full bg-[#0b7a55]" style={{ width: bag.pct + "%" }} />
          </div>
          <button
            type="button"
            onClick={() => x.go("bag")}
            className="mt-2 min-h-11 w-full rounded-full bg-[#edf1ec] font-black"
          >
            دیدن کیف اضطراری
          </button>
        </Card>

        <Card>
          <p className="mb-1 font-black">سفارش‌های من</p>
          {s.myOrders.length > 0 ? (
            <ul>
              {s.myOrders.slice().reverse().map((o) => (
                <li key={o.code} className="flex items-center justify-between border-t border-dashed border-[#c9d4c9] py-1.5 first:border-t-0">
                  <span>
                    <span className="block font-bold">کد سفارش {fa(o.code)}</span>
                    <span className="block text-sm text-[#52645a]">{faDate(o.at)}</span>
                  </span>
                  <b>{faMoney(o.total)}</b>
                </li>
              ))}
            </ul>
          ) : (
            <p className="leading-8 text-[#52645a]">هنوز سفارشی ثبت نکرده‌ای.</p>
          )}
        </Card>

        <h3 className="mb-2 mt-4 px-1 text-lg font-black text-[#075c40]">تاریخچهٔ بازدید</h3>
        <Card>
          {s.visits.length > 0 ? (
            <ul>
              {s.visits.slice().reverse().map((v, i) => (
                <li key={v.at + "-" + i} className="flex items-center justify-between gap-3 border-t border-dashed border-[#c9d4c9] py-1.5 first:border-t-0">
                  <span className="font-bold">{PAGE_LABELS[v.page] ?? v.page}</span>
                  <span className="text-sm text-[#52645a]">{faDateTime(v.at)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="leading-8 text-[#52645a]">هنوز بازدیدی ثبت نشده است.</p>
          )}
        </Card>

        <Card>
          <BigButton color="bg-[#bf3527]" onClick={() => x.logout()}>
            خروج از حساب
          </BigButton>
        </Card>
      </PageShell>
    );
  }

  const verb = mode === "login" ? "ورود" : "ثبت‌نام";

  return (
    <PageShell bg={familyBg} title={verb} onBack={x.back}>
      {/* ورود / ثبت‌نام switch — registration is its own first step */}
      <div className="mb-3 grid grid-cols-2 gap-2 rounded-full border border-[#e2e7e1] bg-white/80 p-1 shadow-sm" role="tablist" aria-label="ورود یا ثبت‌نام">
        {(["login", "register"] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => switchMode(m)}
            className={
              "min-h-11 rounded-full font-black " +
              (mode === m ? "bg-[#0b7a55] text-white" : "text-[#52645a]")
            }
          >
            {m === "login" ? "ورود" : "ثبت‌نام"}
          </button>
        ))}
      </div>

      <Card>
        <p className="mb-3 leading-8 text-[#52645a]">
          {mode === "login"
            ? "با حسابت وارد شو تا اطلاعاتت (خانواده، دارایی‌ها، کیف اضطراری و سفارش‌ها) را روی هر گوشی‌ای که با همین حساب وارد شوی ببینی. اطلاعات هر کس فقط برای خودش است."
            : "اول یک حساب بساز تا اطلاعاتت برای خودت ثبت شود و روی گوشی‌های دیگرت هم با همین حساب دیده شود. اگر از قبل حساب داری، از بخش «ورود» وارد شو."}
        </p>
        {msg && <p className="mb-3 rounded-2xl bg-[#fbe9e4] p-3 font-bold leading-7 text-[#8c2b1e]">{msg}</p>}

        {method === "none" && (
          <div className="flex flex-col gap-2">
            <BigButton onClick={() => { setMethod("phone"); setMsg(""); }}>
              {verb} با شماره موبایل
            </BigButton>
            <BigButton color="bg-[#075c40]" onClick={() => { setMethod("google"); setMsg(""); }}>
              {verb} با گوگل
            </BigButton>
            <p className="mt-1 text-center text-sm leading-7 text-[#52645a]">
              بدون حساب هم می‌توانی از برنامه استفاده کنی؛ آن وقت اطلاعاتت فقط روی همین گوشی می‌ماند.
            </p>
          </div>
        )}

        {method === "phone" && step === "phone" && (
          <div>
            {mode === "register" && (
              <Field label="نام و نام خانوادگی" value={name} onChange={setName} placeholder="مثلاً: علی رضایی" />
            )}
            <Field
              label="شماره موبایل"
              value={phone}
              onChange={setPhone}
              type="tel"
              inputMode="tel"
              dir="ltr"
              placeholder="09123456789"
            />
            <BigButton
              disabled={requestCode.isPending}
              onClick={() => {
                if (phone.replace(/[^0-9۰-۹٠-٩]/g, "").length < 10) {
                  setMsg("شماره موبایل را کامل بنویس.");
                  return;
                }
                setMsg("");
                requestCode.mutate();
              }}
            >
              {requestCode.isPending ? "در حال فرستادن کد…" : "فرستادن کد تایید با پیامک"}
            </BigButton>
            <button
              type="button"
              className="mt-2 min-h-11 w-full rounded-full bg-[#edf1ec] font-black"
              onClick={() => { setMethod("none"); setMsg(""); }}
            >
              راه دیگری را انتخاب می‌کنم
            </button>
          </div>
        )}

        {method === "phone" && step === "code" && (
          <div>
            <p className="mb-2 leading-8">
              {smsSent ? (
                <>کد تایید با پیامک به شمارهٔ <span dir="ltr" className="font-bold">{fa(phone)}</span> فرستاده شد. کد ۵ رقم را بنویس:</>
              ) : (
                <>کد تایید ۵ رقم را بنویس:</>
              )}
            </p>
            {devCode && (
              <p className="mb-3 rounded-2xl bg-[#fbf0d5] p-3 leading-8">
                پیامک هنوز به سایت وصل نشده است؛ برای همین کدت را همین‌جا می‌بینی:{" "}
                <b dir="ltr" className="text-lg">{fa(devCode)}</b>
                <span className="block text-sm text-[#52645a]">بعد از وصل شدن سرویس پیامک، کد فقط با پیامک می‌آید.</span>
              </p>
            )}
            <Field label="کد تایید" value={code} onChange={setCode} inputMode="numeric" dir="ltr" placeholder="12345" />
            <BigButton
              disabled={verifyCode.isPending || finishing}
              onClick={() => {
                if (code.trim().length < 4) {
                  setMsg("کد تایید را کامل بنویس.");
                  return;
                }
                setMsg("");
                verifyCode.mutate();
              }}
            >
              {verifyCode.isPending || finishing
                ? "در حال بررسی…"
                : mode === "register"
                  ? "تایید و ساخت حساب"
                  : "تایید و ورود"}
            </BigButton>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                disabled={requestCode.isPending}
                className="min-h-11 flex-1 rounded-full bg-[#edf1ec] font-black disabled:opacity-40"
                onClick={() => { setMsg(""); requestCode.mutate(); }}
              >
                فرستادن دوبارهٔ کد
              </button>
              <button
                type="button"
                className="min-h-11 flex-1 rounded-full bg-[#edf1ec] font-black"
                onClick={() => { setStep("phone"); setCode(""); setDevCode(""); setMsg(""); }}
              >
                عوض کردن شماره
              </button>
            </div>
          </div>
        )}

        {method === "google" && (
          <div>
            {cfg.isPending ? (
              <p className="py-2 text-[#52645a]">در حال بررسی…</p>
            ) : !cfg.data?.googleClientId ? (
              <p className="leading-8 text-[#52645a]">
                {verb} با گوگل هنوز فعال نشده است؛ مدیر سایت باید اول آن را وصل کند. فعلاً می‌توانی با شماره موبایل {mode === "login" ? "وارد شوی" : "ثبت‌نام کنی"}.
              </p>
            ) : (
              <>
                <p className="mb-3 leading-8 text-[#52645a]">
                  دکمهٔ گوگل را بزن؛ یک پنجرهٔ کوچک روی همین صفحه باز می‌شود و همان‌جا حساب گوگلت را انتخاب می‌کنی، بدون اینکه از سایت بیرون بروی؛ {mode === "register" ? "حسابت ساخته می‌شود" : "وارد حسابت می‌شوی"}.
                </p>
                <div className="flex justify-center py-1" dir="ltr">
                  <div ref={googleBtnRef} aria-label={verb + " با گوگل"} />
                </div>
                {googleAuth.isPending || finishing ? (
                  <p className="mt-2 text-center font-bold text-[#52645a]">در حال بررسی ورود گوگل…</p>
                ) : null}
              </>
            )}
            <button
              type="button"
              className="mt-3 min-h-11 w-full rounded-full bg-[#edf1ec] font-black"
              onClick={() => { setMethod("none"); setMsg(""); }}
            >
              راه دیگری را انتخاب می‌کنم
            </button>
          </div>
        )}
      </Card>
    </PageShell>
  );
}
