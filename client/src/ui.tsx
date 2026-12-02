import type { ReactNode } from "react";
import { fa, parseNum } from "./state";

/** Inner-page shell: full-bleed background photo under a soft white veil,
 *  one small back button at the top, title beside it. */
export function PageShell(props: {
  bg: string;
  title: string;
  onBack: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="page-anim relative min-h-dvh">
      <img
        src={props.bg}
        alt=""
        className="pointer-events-none fixed inset-0 h-full w-full object-cover"
      />
      <div className="pointer-events-none fixed inset-0 bg-[#f6f8f3]/85" />
      <div className="relative mx-auto w-full max-w-2xl px-4 pb-10 pt-3">
        <div className="mb-3 flex items-center gap-3">
          <button
            type="button"
            onClick={props.onBack}
            aria-label="برگشت"
            className="flex min-h-10 items-center gap-1 rounded-full border border-[#e2e7e1] bg-white/85 px-3 text-sm font-bold shadow-sm"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 12h15" /><path d="m13 5 7 7-7 7" />
            </svg>
            برگشت
          </button>
          <h2 className="text-xl font-black">{props.title}</h2>
        </div>
        {props.children}
      </div>
    </div>
  );
}

export function Card(props: { children: ReactNode; className?: string }) {
  return (
    <div
      className={
        "mb-3 rounded-3xl border border-[#e2e7e1] bg-white/80 p-4 shadow-sm backdrop-blur-[2px] " +
        (props.className ?? "")
      }
    >
      {props.children}
    </div>
  );
}

/** − value + stepper with a directly typable middle number. */
export function Stepper(props: {
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
  label: string;
}) {
  const step = props.step ?? 1;
  const min = props.min ?? 0;
  const max = props.max ?? 99999;
  const clamp = (v: number) => Math.max(min, Math.min(max, Math.round(v * 100) / 100));
  return (
    <div className="flex items-center gap-1" dir="ltr">
      <button
        type="button"
        aria-label={`کم کردن ${props.label}`}
        onClick={() => props.onChange(clamp(props.value - step))}
        className="h-9 w-9 rounded-full bg-[#edf1ec] text-lg font-black leading-none"
      >
        −
      </button>
      <input
        aria-label={props.label}
        inputMode="decimal"
        dir="ltr"
        className="h-9 w-14 rounded-xl border border-[#e2e7e1] bg-white text-center font-bold"
        value={props.value === 0 ? "" : fa(props.value)}
        placeholder="۰"
        onChange={(e) => props.onChange(clamp(parseNum(e.target.value)))}
      />
      <button
        type="button"
        aria-label={`زیاد کردن ${props.label}`}
        onClick={() => props.onChange(clamp(props.value + step))}
        className="h-9 w-9 rounded-full bg-[#0b7a55] text-lg font-black leading-none text-white"
      >
        +
      </button>
    </div>
  );
}

export function Field(props: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  dir?: string;
  inputMode?: "numeric" | "decimal" | "tel" | "text";
}) {
  const id = "f-" + props.label.replace(/\s+/g, "-");
  return (
    <div className="mb-2">
      <label htmlFor={id} className="mb-1 block text-sm font-bold text-[#52645a]">
        {props.label}
      </label>
      <input
        id={id}
        aria-label={props.label}
        type={props.type ?? "text"}
        inputMode={props.inputMode}
        dir={props.dir}
        className="min-h-11 w-full rounded-2xl border border-[#e2e7e1] bg-white px-3"
        value={props.value}
        placeholder={props.placeholder}
        onChange={(e) => props.onChange(e.target.value)}
      />
    </div>
  );
}

export function BigButton(props: {
  children: ReactNode;
  onClick: () => void;
  color?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={props.disabled}
      onClick={props.onClick}
      className={
        "min-h-12 w-full rounded-full px-5 text-base font-black text-white shadow disabled:opacity-40 " +
        (props.color ?? "bg-[#0b7a55]")
      }
    >
      {props.children}
    </button>
  );
}

/** Progress ring like the home statistics (r=36, circumference ≈ 226.2). */
export function Ring(props: { pct: number | null; stroke: string; children: ReactNode }) {
  const C = 226.2;
  const filled = props.pct === null ? 0 : props.pct;
  return (
    <span className="relative inline-block h-[84px] w-[84px]">
      <svg viewBox="0 0 84 84" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="42" cy="42" r="36" fill="none" stroke="#e9ede9" strokeWidth="8" />
        <circle
          cx="42"
          cy="42"
          r="36"
          fill="none"
          stroke={props.stroke}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - filled / 100)}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-lg font-black">
        {props.children}
      </span>
    </span>
  );
}
