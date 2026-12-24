/* The application, without any UI: questions, answers, storage, delivery.
   Labels are column names in Swastik's sheet and sl_app / sl_queue already sit in
   visitors' browsers, so labels, option strings and shapes here must not change. */
import { BACKEND_ON, SL_CFG } from "@/config";
import type { Kg } from "@/lib/plates";

export const SECTIONS = ["Basics", "Training", "Schedule", "Plan", "Contact"] as const;
/** The pair of plates each finished section adds: 20 -> 70 -> 120 -> 170 -> 210 -> 230. */
export const SECTION_KG: Kg[] = [25, 25, 25, 20, 10];

interface Base { s: number; label: string; req: boolean; hint?: string }
export type SliderStep = Base & { type: "slider"; min: number; max: number; def: number; unit: string };
export type ChoiceStep = Base & { type: "choice"; opts: string[] };
export type TilesStep = Base & { type: "tiles"; opts: string[]; unit: string };
export type MultiStep = Base & { type: "multi"; opts: string[]; excl: string };
export type TextStep = Base & { type: "text"; ph: string; auto: string };
export type TelStep = Base & { type: "tel" };
export type Step = SliderStep | ChoiceStep | TilesStep | MultiStep | TextStep | TelStep;

export const STEPS: Step[] = [
  { s: 0, label: "Full name", type: "text", ph: "Type your name", req: true, auto: "name" },
  { s: 0, label: "Age", type: "slider", min: 15, max: 45, def: 20, unit: "yrs", req: true },
  { s: 1, label: "Current weight (kg)", type: "slider", min: 35, max: 150, def: 68, unit: "kg", hint: "I started at 68. No judgement.", req: true },
  { s: 1, label: "Training experience", type: "choice", opts: ["Never trained", "Under 6 months", "6 months to 2 years", "2+ years"], req: true },
  { s: 1, label: "Main goal", type: "choice", opts: ["Build muscle", "Get stronger", "Both", "Lose fat, keep strength"], req: true },
  { s: 2, label: "Days per week you can train", type: "tiles", opts: ["2-3", "4", "5", "6"], unit: "days", req: true },
  { s: 2, label: "Any injuries or pain?", type: "multi", opts: ["None", "Lower back", "Knees", "Shoulders", "Other"], excl: "None", hint: "Tap all that apply.", req: true },
  { s: 3, label: "Plan", type: "choice", opts: ["Foundation \u00b7 \u20b9699/month", "Momentum \u00b7 \u20b91,499/month", "Apex \u00b7 \u20b92,499/month", "Not sure yet"], req: true },
  { s: 4, label: "WhatsApp number", type: "tel", hint: "This is how I'll reach you. Nobody else sees it.", req: true },
];
export const LAST = STEPS.length - 1;

export interface Multi { sel: string[]; other: string }
export type Value = string | number | Multi;
/** Keyed by label. Old visits may hold labels that no longer exist; they are kept, never sent. */
export type Answers = Record<string, unknown>;

/* ---------- answers ---------- */
export const defState = (st: Step): Value =>
  st.type === "slider" ? st.def : st.type === "multi" ? { sel: [], other: "" } : "";

export function get(a: Answers, st: Step): Value {
  const v = a[st.label];
  if (v === undefined || v === null) return defState(st);
  if (st.type === "multi") {
    const m = v as Partial<Multi>;
    return Array.isArray(m.sel) ? { sel: m.sel, other: String(m.other ?? "") } : { sel: [], other: "" };
  }
  return v as Value;
}

export function ser(a: Answers, st: Step): string {
  const v = get(a, st);
  switch (st.type) {
    case "slider":
      return String(v);
    case "multi": {
      const m = v as Multi;
      return m.sel.map((x) => (x === "Other" && m.other.trim() ? "Other: " + m.other.trim() : x)).join(", ");
    }
    case "tel":
      return v ? "+91 " + v : "";
    default:
      return String(v || "").trim();
  }
}
export const shown = (a: Answers, st: Step) => {
  const s = ser(a, st);
  return s && st.type === "slider" ? s + " " + st.unit : s;
};

export function toggleMulti(st: MultiStep, v: Multi, x: string): Multi {
  let sel = v.sel.includes(x) ? v.sel.filter((y) => y !== x) : [...v.sel, x];
  if (x === st.excl && sel.includes(x)) sel = [x];
  else if (x !== st.excl) sel = sel.filter((y) => y !== st.excl);
  return { sel, other: v.other };
}

export const fmtTel = (d: string) => (d.length > 5 ? d.slice(0, 5) + " " + d.slice(5) : d);
export function normTel(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.length > 10 && d.startsWith("91")) d = d.slice(2);
  if (d.length > 10 && d.startsWith("0")) d = d.slice(1); // contacts autofilled as 0 98765 43210
  return d.slice(0, 10);
}

/** The error to show, or "" when the answer is good to go. */
export function validate(a: Answers, st: Step): string {
  const v = get(a, st);
  if (st.req) {
    if (st.type === "text" && !ser(a, st)) return "Need a name so I know who I'm talking to.";
    if ((st.type === "choice" || st.type === "tiles") && !v) return "Tap one to continue.";
    if (st.type === "multi" && !(v as Multi).sel.length) return "Tap at least one.";
  }
  if (st.type === "tel" && !/^[6-9]\d{9}$/.test(String(v))) return "Enter your 10-digit mobile number.";
  return "";
}

/* ---------- progress ---------- */
const lastOf = (i: number) => STEPS.reduce((n, s, k) => (s.s === i ? k : n), -1);
export const sectionDone = (i: number, cur: number, all: boolean) => all || cur > lastOf(i);
export const minutesLeft = (cur: number) => Math.max(1, Math.round(((STEPS.length - cur) * 6) / 60));
export function nextLabel(a: Answers, cur: number, edit: boolean) {
  if (edit) return "Save";
  const st = STEPS[cur];
  const canSkip = !st.req && !ser(a, st);
  if (cur === LAST) return canSkip ? "Skip and review" : "Review";
  return canSkip ? "Skip" : "Next";
}

/* ---------- saved progress ---------- */
const APP = "sl_app";
const QUEUE = "sl_queue";
export function loadSaved(): { ST: Answers; cur: number } | null {
  try {
    const s = JSON.parse(localStorage.getItem(APP) || "null");
    if (s && s.ST) return { ST: s.ST, cur: Math.max(0, Math.min(+s.cur || 0, LAST)) };
  } catch { /* private mode or junk: start fresh */ }
  return null;
}
export function saveProgress(ST: Answers, cur: number) {
  try { localStorage.setItem(APP, JSON.stringify({ ST, cur })); } catch { /* private mode */ }
}
export function clearProgress() {
  try { localStorage.removeItem(APP); } catch { /* private mode */ }
}

/* ---------- delivery ----------
   1. POST to the Apps Script endpoint (a row in his sheet)
   2. if that fails, park it in localStorage and retry on the next visit
   3. either way, offer a pre-filled WhatsApp handoff so the lead lands today */
export type Vals = Record<string, string>;
export const valsOf = (a: Answers): Vals => Object.fromEntries(STEPS.map((s) => [s.label, ser(a, s)]));

export function buildPayload(vals: Vals, submittedAt: string) {
  return {
    key: SL_CFG.SECRET_KEY,
    type: "application",
    submittedAt,
    /* a leading + would be read as a formula by the sheet */
    answers: STEPS.map((s) => ({ label: s.label, value: s.type === "tel" ? String(vals[s.label] || "").replace(/^[\s=+@-]+/, "") : vals[s.label] })),
    ...vals,
  };
}
export type Payload = ReturnType<typeof buildPayload>;

export function leadSummary(vals: Vals) {
  const pick = ["Full name", "Age", "Plan", "Current weight (kg)", "Training experience",
    "Current best lifts (squat / bench / deadlift)", "Main goal", "Days per week you can train", "Gym access",
    "Any injuries or pain?", "WhatsApp number", "Instagram handle"];
  const lines = pick.filter((k) => vals[k] !== undefined && vals[k] !== "").map((k) => k + ": " + vals[k]);
  return "swastikk.m application\n\n" + lines.join("\n") + "\n\n(Sent from the website form.)";
}
export const leadWhatsApp = (vals: Vals) => `https://wa.me/${SL_CFG.WHATSAPP}?text=${encodeURIComponent(leadSummary(vals))}`;
export const leadMail = (vals: Vals) =>
  `mailto:${SL_CFG.EMAIL}?subject=${encodeURIComponent("swastikk.m application")}&body=${encodeURIComponent(leadSummary(vals))}`;

type Queued = Record<string, unknown>;
const readQueue = (): Queued[] => {
  try {
    const q = JSON.parse(localStorage.getItem(QUEUE) || "[]");
    return Array.isArray(q) ? q : [];
  } catch { return []; }
};
const writeQueue = (q: Queued[]) => {
  try {
    if (q.length) localStorage.setItem(QUEUE, JSON.stringify(q));
    else localStorage.removeItem(QUEUE);
  } catch { /* private mode */ }
};
/* "Try again" must not stack copies of one application, so the newest from a number wins. */
const others = (p: Queued) => readQueue().filter((x) => !(x.type === p.type && x["WhatsApp number"] === p["WhatsApp number"]));
export const queueLead = (p: Payload) => writeQueue([...others(p), p].slice(-5));
export const unqueueLead = (p: Payload) => { if (readQueue().length) writeQueue(others(p)); };

export type PostResult = { ok: true } | { ok: false; reason: string };
export async function postLead(payload: Queued): Promise<PostResult> {
  if (!BACKEND_ON) return { ok: false, reason: "unconfigured" };
  try {
    const r = await fetch(SL_CFG.SCRIPT_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) });
    const t = await r.text();
    let d: { ok?: boolean; status?: string; error?: string; message?: string } = {};
    try { d = JSON.parse(t) || {}; } catch { /* not json: judge by the status */ }
    if (!r.ok || d.ok === false || d.status === "error") return { ok: false, reason: d.error || d.message || "server " + r.status };
    return { ok: true };
  } catch {
    return { ok: false, reason: "network" };
  }
}

let flushed = false;
/** Anything queued on an earlier visit gets another go, quietly. */
export async function flushQueue() {
  if (flushed || !BACKEND_ON) return;
  flushed = true;
  const q = readQueue();
  if (!q.length) return;
  const left: Queued[] = [];
  for (const p of q) if (!(await postLead(p)).ok) left.push(p);
  writeQueue(left);
}
