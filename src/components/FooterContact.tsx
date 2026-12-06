"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type KeyboardEvent } from "react";

/* ---------- Ashek's time in Dhaka, and whether he is likely at his desk ---------- */

const ZONE = "Asia/Dhaka";
const OPEN = 10; // working hours in Dhaka, 10am to 10pm
const CLOSE = 22;

function dhakaNow() {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: ZONE, hour: "numeric", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return { h, m, label: `${h % 12 || 12}:${String(m).padStart(2, "0")}${h < 12 ? "am" : "pm"}` };
}

function useDhakaClock() {
  const [now, setNow] = useState<ReturnType<typeof dhakaNow> | null>(null);
  useEffect(() => {
    const tick = () => setNow(dhakaNow());
    tick();
    const t = setInterval(tick, 20000);
    return () => clearInterval(t);
  }, []);
  return now;
}

export function DhakaStatus() {
  const now = useDhakaClock();
  const online = now ? now.h >= OPEN && now.h < CLOSE : true;
  return (
    <span className={online ? "ft-status" : "ft-status is-off"}>
      <i aria-hidden="true" />
      {online ? "Online now · taking new projects" : "After hours in Dhaka · back at 10am"}
    </span>
  );
}

export function DhakaTime() {
  const now = useDhakaClock();
  return <>{now ? now.label : "—"}</>;
}

const noop = () => () => {};

/* ---------- the email address, assembled in the browser, with a copy button ---------- */

export function CopyEmail({ parts }: { parts: string[] }) {
  // only in the browser, so the address never sits in the page's HTML for harvesters
  const inBrowser = useSyncExternalStore(noop, () => true, () => false);
  const email = inBrowser ? parts.join("@") : "";
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      location.href = `mailto:${email}`;
    }
  };
  return (
    <span className="ft-mail">
      <span className="ft-mail__txt">
        <small aria-hidden="true">Write to</small>
        <a href={email ? `mailto:${email}` : undefined}>{email || "—"}</a>
      </span>
      <button type="button" onClick={copy} aria-label="Copy email address" className={copied ? "is-done" : undefined}>
        {copied ? <Check /> : <CopyIcon />}
        <span>{copied ? "Copied" : "Copy"}</span>
      </button>
      <span className="ft-sr" aria-live="polite">{copied ? "Email address copied" : ""}</span>
    </span>
  );
}

/* ---------- the message form ---------- */

type Props = { first: string; services: string[]; budgets: string[]; emailParts: string[] };
type Status = "idle" | "sending" | "sent" | "error";
const MAX = 1000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function MessageForm({ first, services, budgets, emailParts }: Props) {
  const form = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState("");
  const [count, setCount] = useState(0);
  const [sender, setSender] = useState({ name: "", email: "" });
  const [draft, setDraft] = useState("");

  const read = () => {
    const f = new FormData(form.current!);
    return {
      name: String(f.get("name") ?? "").trim(),
      email: String(f.get("email") ?? "").trim(),
      services: f.getAll("services").map(String),
      budget: String(f.get("budget") ?? ""),
      message: String(f.get("message") ?? "").trim(),
      company: String(f.get("company") ?? ""),
      page: location.pathname,
    };
  };

  const check = (d: ReturnType<typeof read>) => {
    const e: Record<string, string> = {};
    if (!d.name) e.name = "Please add your name.";
    if (!EMAIL.test(d.email)) e.email = "Please check your email address.";
    if (d.message.length < 10) e.message = "A sentence or two about the project, please.";
    return e;
  };

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    if (status === "sending") return;
    const d = read();
    const e = check(d);
    setErrors(e);
    if (Object.keys(e).length) {
      form.current?.querySelector<HTMLElement>(`[name="${Object.keys(e)[0]}"]`)?.focus();
      return;
    }
    setStatus("sending");
    setFailure("");
    try {
      const res = await fetch("/api/message", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
      const j = await res.json().catch(() => ({}));
      if (res.ok && j.ok) {
        setSender({ name: d.name.split(" ")[0], email: d.email });
        setStatus("sent");
        return;
      }
      if (j.errors) {
        setErrors(j.errors);
        setStatus("idle");
        return;
      }
      throw new Error(j.error || "failed");
    } catch (err) {
      const why = err instanceof Error && err.message !== "failed" && err.message !== "Failed to fetch" ? err.message : "";
      setDraft(`mailto:${emailParts.join("@")}?subject=${encodeURIComponent(`Project enquiry from ${d.name}`)}&body=${encodeURIComponent(
        [d.services.length ? `Needs: ${d.services.join(", ")}` : "", d.budget ? `Budget: ${d.budget}` : "", "", d.message].filter((l, i) => l || i > 1).join("\n"),
      )}`);
      setFailure(why || "The message didn't go through.");
      setStatus("error");
    }
  }

  // Ctrl/Cmd + Enter sends from anywhere in the form
  const onKey = (e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") form.current?.requestSubmit();
  };

  const clear = (name: string) => {
    if (!errors[name]) return;
    setErrors((prev) => { const next = { ...prev }; delete next[name]; return next; });
  };

  const reset = () => {
    form.current?.reset();
    setCount(0);
    setErrors({});
    setStatus("idle");
  };

  if (status === "sent") {
    return (
      <div className="ft-done" role="status">
        <span className="ft-done__tick" aria-hidden="true">
          <svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" /><path d="M15 27l7 7 15-16" /></svg>
        </span>
        <h3>Thanks, {sender.name}. Your message is on its way.</h3>
        <p>
          I read every message myself and will reply to <b>{sender.email}</b> within one business day.
        </p>
        <button type="button" className="ft-link" onClick={reset}>Send another message</button>
      </div>
    );
  }

  const err = (name: string) =>
    errors[name] ? { "aria-invalid": true as const, "aria-describedby": `ft-${name}-err` } : {};

  return (
    <form ref={form} className="ft-form" onSubmit={submit} onKeyDown={onKey} noValidate aria-label={`Send ${first} a message`}>
      <div className="ft-row2">
        <div className={errors.name ? "ft-field is-bad" : "ft-field"}>
          <label htmlFor="ft-name">Your name</label>
          <input id="ft-name" name="name" autoComplete="name" placeholder="Jane Smith" maxLength={120} onInput={() => clear("name")} {...err("name")} />
          {errors.name && <p className="ft-err" id="ft-name-err">{errors.name}</p>}
        </div>
        <div className={errors.email ? "ft-field is-bad" : "ft-field"}>
          <label htmlFor="ft-email">Email</label>
          <input id="ft-email" name="email" type="email" inputMode="email" autoComplete="email" placeholder="jane@company.com" maxLength={200} onInput={() => clear("email")} {...err("email")} />
          {errors.email && <p className="ft-err" id="ft-email-err">{errors.email}</p>}
        </div>
      </div>

      <fieldset className="ft-set">
        <legend>What do you need? <small>Pick any</small></legend>
        <div className="ft-chips">
          {services.map((s) => (
            <label key={s} className="ft-chip">
              <input type="checkbox" name="services" value={s} />
              <Check />
              <span>{s}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {budgets.length > 0 && (
      <fieldset className="ft-set">
        <legend>Budget <small>Optional</small></legend>
        <div className="ft-chips">
          {budgets.map((b) => (
            <label key={b} className="ft-chip ft-chip--radio">
              <input type="radio" name="budget" value={b} />
              <span>{b}</span>
            </label>
          ))}
        </div>
      </fieldset>
      )}

      <div className={errors.message ? "ft-field ft-field--area is-bad" : "ft-field ft-field--area"}>
        <label htmlFor="ft-msg">Project details</label>
        <textarea
          id="ft-msg"
          name="message"
          rows={3}
          maxLength={MAX}
          data-lenis-prevent=""
          placeholder="What are you building, who is it for and when do you need it?"
          onInput={(e) => { setCount(e.currentTarget.value.length); clear("message"); }}
          {...err("message")}
        />
        <span className="ft-count" aria-hidden="true">{count}/{MAX}</span>
        {errors.message && <p className="ft-err" id="ft-message-err">{errors.message}</p>}
      </div>

      {/* left empty by people; bots fill it in */}
      <div className="ft-hp" aria-hidden="true">
        <label htmlFor="ft-company">Company</label>
        <input id="ft-company" name="company" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="ft-send">
        <p className="ft-hint"><kbd>Ctrl</kbd><kbd>Enter</kbd> to send</p>
        <button type="submit" className="ft-btn" disabled={status === "sending"} aria-busy={status === "sending"}>
          {status === "sending" ? (<><span className="ft-spin" aria-hidden="true" />Sending…</>) : (<>Send message<b aria-hidden="true"><Arrow /></b></>)}
        </button>
      </div>

      <div className="ft-fail" role="alert">
        {status === "error" && (
          <p>
            {failure} <a href={draft}>Send it by email instead</a>, your words are already filled in.
          </p>
        )}
      </div>
    </form>
  );
}

const Check = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
const CopyIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="11" height="11" rx="2.5" /><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15" /></svg>
);
const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

/* ---------- a small analogue clock showing the time in Dhaka ---------- */

export function DhakaClockFace() {
  const [t, setT] = useState<{ h: number; m: number; s: number } | null>(null);
  useEffect(() => {
    const read = () => {
      const p = new Intl.DateTimeFormat("en-US", { timeZone: ZONE, hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" }).formatToParts(new Date());
      const n = (k: string) => Number(p.find((x) => x.type === k)?.value ?? 0);
      setT({ h: n("hour"), m: n("minute"), s: n("second") });
    };
    read();
    const id = setInterval(read, 15000);
    return () => clearInterval(id);
  }, []);
  const hr = t ? ((t.h % 12) + t.m / 60) * 30 : 0;
  const mn = t ? (t.m + t.s / 60) * 6 : 0;
  return (
    <svg className="fx-clock" viewBox="0 0 40 40" aria-hidden="true" style={{ opacity: t ? 1 : 0 }}>
      <circle cx="20" cy="20" r="18.5" className="fx-clock__face" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="20" y1="3.6" x2="20" y2={i % 3 ? 5.2 : 6.4} transform={`rotate(${i * 30} 20 20)`} className="fx-clock__tick" />
      ))}
      <line x1="20" y1="20" x2="20" y2="11" className="fx-clock__h" style={{ transform: `rotate(${hr}deg)` }} />
      <line x1="20" y1="20" x2="20" y2="7.5" className="fx-clock__m" style={{ transform: `rotate(${mn}deg)` }} />
      <g className="fx-clock__s" style={{ animationDelay: t ? `-${t.s}s` : undefined }}>
        <line x1="20" y1="23" x2="20" y2="6" />
      </g>
      <circle cx="20" cy="20" r="1.4" className="fx-clock__pin" />
    </svg>
  );
}

/* ---------- the footer's motion: reveals, the cursor light, and the name sized to the full width ---------- */

export function FooterFx() {
  useEffect(() => {
    const ft = document.getElementById("contact-footer");
    if (!ft) return;
    ft.classList.add("is-js");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // reveal each part once it scrolls into view
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 },
    );
    ft.querySelectorAll("[data-r]").forEach((el) => (still ? el.classList.add("is-in") : io.observe(el)));

    // a soft light follows the pointer across the footer
    let raf = 0, x = 0, y = 0;
    const paint = () => {
      raf = 0;
      const r = ft.getBoundingClientRect();
      ft.style.setProperty("--mx", `${x - r.left}px`);
      ft.style.setProperty("--my", `${y - r.top}px`);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX; y = e.clientY;
      ft.classList.add("is-lit");
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const leave = () => ft.classList.remove("is-lit");
    if (!still) { ft.addEventListener("pointermove", move); ft.addEventListener("pointerleave", leave); }

    // the send button leans a little toward the pointer (found on each move, since the form re-renders)
    let leaned: HTMLElement | null = null;
    const pull = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const btn = (e.target as Element).closest<HTMLElement>(".ft-btn");
      if (leaned && leaned !== btn) { leaned.style.setProperty("--tx", "0px"); leaned.style.setProperty("--ty", "0px"); }
      leaned = btn;
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      btn.style.setProperty("--tx", `${((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1)}px`);
      btn.style.setProperty("--ty", `${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px`);
    };
    if (!still) ft.addEventListener("pointermove", pull);

    return () => {
      io.disconnect();
      ft.removeEventListener("pointermove", move);
      ft.removeEventListener("pointerleave", leave);
      ft.removeEventListener("pointermove", pull);
    };
  }, []);
  return null;
}
