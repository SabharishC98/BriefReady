"use client";
import { useRecovery } from "./useRecovery";
import { useState, useRef, useEffect, useMemo } from "react";
import {
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Check,
  Clipboard,
  FileText,
  ChevronRight,
  ShieldCheck,
  BookOpen,
  PanelLeft,
  MessageSquare,
  Search,
  PenLine,
  Sparkles,
  X,
  Plus,
  RotateCcw,
  ClipboardList,
  Layers,
  Scale,
  LockKeyhole,
  Undo2,
  MousePointer2,
  Store,
  Palette,
  ArrowUpRight,
} from "lucide-react";
import {
  supported,
  samples,
  topics,
  extract,
  fact,
  verified,
  validate,
  issues,
  accepted,
  dated,
  documentFacts,
  paymentReview,
  acceptance,
  approve,
  reply,
  output,
  change,
  conflicts,
  mask,
  scenariosFor,
  excluded,
  receipts,
  resolveCase,
} from "./engine";
import type { Suggestion, Fact, Review, Topic } from "./engine";
const tabs = ["Evidence", "Done tests", "Questions", "Brief & checklist"];
const filterTabs = [
  "All",
  "Pending",
  "Confirmed",
  "Unclear",
  "Conflicts",
] as const;
type FilterTab = (typeof filterTabs)[number];
const icons = [Search, Scale, MessageSquare, ClipboardList];
const sampleIcons = [Palette, Store, MousePointer2];
const blank: Review = { sources: [], facts: [] };
type Q = {
  key: string;
  label: string;
  text: string;
  weight: number;
  kind: string;
  affects?: string[];
};
function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    const previous = document.activeElement;
    d.showModal();
    return () => {
      d.close();
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="row">
        <h2>{title}</h2>
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export default function Desk({
  offline = false,
  geminiAvailable = false,
  groqAvailable = false,
}: {
  offline?: boolean;
  geminiAvailable?: boolean;
  groqAvailable?: boolean;
}) {
  const [text, setText] = useState(""),
    [r, setR] = useState<Review>(blank),
    [tab, setTab] = useState(0),
    [sel, select] = useState(""),
    [sample, setSample] = useState(-1);
  const [modal, setModal] = useState(""),
    [answer, setAnswer] = useState(""),
    [err, error] = useState(""),
    [note, notify] = useState(""),
    [busy, wait] = useState(false),
    [service, setService] = useState("");
  const [edit, setEdit] = useState(""),
    [manual, setManual] = useState(""),
    [category, setCategory] = useState<Topic>("Deliverable"),
    [source, setSource] = useState(0),
    [custom, setCustom] = useState<Q[]>([]),
    [order, setOrder] = useState<string[]>([]),
    [written, setWritten] = useState<Record<string, string>>({}),
    [hidden, setHidden] = useState<string[]>([]),
    [extra, addExtra] = useState(""),
    [copyText, showCopy] = useState(""),
    [undoStack, setUndoStack] = useState<Review[]>([]),
    [filter, setFilter] = useState<FilterTab>("All"),
    [occurrences, setOccurrences] = useState<
      { start: number; context: string }[]
    >([]);
  const draft = useMemo(
    () => ({
      text,
      r,
      answer,
      tab,
      sample,
      custom,
      hidden,
      order,
      written,
      extra,
    }),
    [text, r, answer, tab, sample, custom, hidden, order, written, extra],
  );
  const recovery = useRecovery(draft);
  const [deleting, setDeleting] = useState(false);
  async function recover(form: HTMLFormElement) {
    const data = new FormData(form);
    const password = String(data.get("passphrase") || "");
    if (
      !recovery.saved &&
      (password.trim().length < 12 || password !== data.get("repeat"))
    ) {
      error("Enter at least 12 characters and repeat the same passphrase.");
      return;
    }
    error("");
    wait(true);
    try {
      if (recovery.saved) {
        const loaded = await recovery.restore(password);
        setText(loaded.text);
        setR(loaded.r);
        setAnswer(loaded.answer);
        setSample(loaded.sample);
        setCustom(loaded.custom);
        setHidden(loaded.hidden);
        setOrder(loaded.order);
        setWritten(loaded.written);
        addExtra(loaded.extra);
        setFilter("All");
        setSource(0);
        select(loaded.r.facts[0]?.id || "");
        setUndoStack([]);
        setService("");
        go(loaded.tab);
        notify("Draft restored. Autosave is on.");
      } else {
        await recovery.start(password);
        notify("Encrypted recovery is on.");
      }
      form.reset();
      setModal("");
    } catch {
      error(
        recovery.saved
          ? "Could not unlock the draft. Check your passphrase. A damaged or expired draft cannot be recovered."
          : "Could not save here. Check browser storage and use one tab.",
      );
    } finally {
      wait(false);
    }
  }
  const editSessionActive = useRef(false);
  const input = useRef<HTMLTextAreaElement>(null),
    desk = useRef<HTMLHeadingElement>(null),
    mark = useRef<HTMLElement>(null);
  const active = r.sources.length > 0,
    approved = accepted(r),
    schedule = paymentReview(r),
    idFact = r.facts.find((f) => f.id === sel),
    allIssues = issues(r),
    disputes = allIssues.filter((q) => q.kind === "Conflict"),
    latest = r.sources.length - 1,
    reopened = r.facts.filter(
      (f) => f.reopenedBy === latest && conflicts(r, f).length,
    ),
    comparisons = scenariosFor(r);
  const questions = [...allIssues, ...custom]
    .filter((q) => !hidden.includes(q.key))
    .map((q) => ({ ...q, text: written[q.key] ?? q.text }))
    .sort(
      (a, b) =>
        (order.includes(a.key) ? order.indexOf(a.key) : 9999) -
        (order.includes(b.key) ? order.indexOf(b.key) : 9999),
    );
  useEffect(() => {
    if (note) {
      const timer = setTimeout(() => notify(""), 3200);
      return () => clearTimeout(timer);
    }
  }, [note]);
  useEffect(() => {
    if (mark.current) {
      const m = mark.current,
        box = m.closest(".scroll")!;
      box.scrollTop +=
        m.getBoundingClientRect().top - box.getBoundingClientRect().top - 65;
    }
  }, [sel, tab, r.sources.length]);
  function go(i: number, section = false) {
    setTab(i);
    setEdit("");
    editSessionActive.current = false;
    error("");
    requestAnimationFrame(() => {
      if (section) {
        const heading = document.querySelector<HTMLElement>(".right .desc h2");
        heading?.focus({ preventScroll: true });
        heading?.scrollIntoView({ block: "nearest" });
        return;
      }
      desk.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }
  function resetQuestions() {
    setOrder([]);
    setWritten({});
    setHidden([]);
    setCustom([]);
    addExtra("");
  }
  function commit(next: Review) {
    setUndoStack((prev) => [...prev.slice(-24), r]);
    setR(next);
  }
  function update(f: Fact, p: Partial<Fact>, snapshot = true) {
    const next = change(r, f.id, p);
    if (snapshot) {
      commit(next);
    } else {
      if (!editSessionActive.current) {
        setUndoStack((prev) => [...prev.slice(-24), r]);
        editSessionActive.current = true;
      }
      setR(next);
    }
  }
  function start(hints: Suggestion[] = [], msg = "") {
    const v = validate(text);
    if (v) {
      error(v);
      return;
    }
    if (text.split(/[\n;]|[.!?]\s/g).length > 120) {
      setModal("");
      error("Split this request into fewer than 120 sentences.");
      return;
    }
    const facts = extract(text, 0, hints);
    if (facts.length > 160) {
      setModal("");
      error("Use a shorter request with fewer clauses.");
      return;
    }
    setR({ sources: [text], facts });
    select(facts[0]?.id || "");
    setUndoStack([]);
    setFilter("All");
    resetQuestions();
    setService(msg);
    setAnswer("");
    setSource(0);
    setModal("");
    go(0);
  }
  async function gemini(backup = false) {
    wait(true);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: mask(text),
          consent: true,
          ...(backup ? { groqConsent: true } : {}),
        }),
        signal: AbortSignal.timeout(16000),
      });
      if (res.status === 429) {
        const seconds = Number(res.headers.get("Retry-After"));
        const retry =
          seconds > 0 && Number.isFinite(seconds)
            ? "Try AI again in " +
              Math.ceil(seconds / 60) +
              (seconds <= 60 ? " minute." : " minutes.")
            : "Try AI again later.";
        start([], "AI request limit reached. Local review is ready. " + retry);
        return;
      }
      if (!res.ok) throw Error();
      const hints = await res.json();
      if (!Array.isArray(hints)) throw Error();
      start(
        hints,
        res.headers.get("X-BriefReady-Provider") === "Groq"
          ? "Gemini quota reached. Groq assisted with classification. Verify each quote."
          : "Gemini assisted with classification. Verify each quote.",
      );
    } catch {
      start(
        [],
        backup
          ? "AI assistance unavailable. Local review is ready."
          : "Gemini unavailable. Local review is ready and all editing tools still work.",
      );
    } finally {
      wait(false);
    }
  }
  function reset(keep: boolean, lock = false) {
    if (lock) recovery.lock();
    if (!lock && recovery.enabled && !recovery.erase()) {
      error("Could not delete this draft. Check browser storage first.");
      return;
    }
    resetQuestions();
    setManual("");
    showCopy("");
    setOccurrences([]);
    setService("");
    select("");
    setR(blank);
    setModal("");
    setUndoStack([]);
    setFilter("All");
    error("");
    setAnswer("");
    if (!keep) {
      setText("");
      setSample(-1);
    }
    go(0);
    requestAnimationFrame(() => input.current?.focus());
  }
  async function copy(value: string) {
    try {
      if (!navigator.clipboard) throw Error();
      await navigator.clipboard.writeText(value);
      notify("Copied to clipboard");
    } catch {
      showCopy(value);
      setModal("copy");
    }
  }
  function addReply() {
    const v = validate(answer);
    if (v) {
      error(v);
      return;
    }
    const norm = (s: string) => s.trim().replace(/\s+/g, " ");
    if (r.sources.some((s) => norm(s) === norm(answer))) {
      error("Already reviewed. Edit the reply to add a new message.");
      return;
    }
    if (
      r.sources.length >= 16 ||
      r.facts.length + extract(answer).length > 180
    ) {
      error(
        "Too many messages or sentences. Copy your work and start a fresh review.",
      );
      return;
    }
    const next = reply(r, answer);
    commit(next);
    setFilter("All");
    const f = next.facts[r.facts.length];
    if (f) select(f.id);
    setAnswer("");
    setModal("");
    go(0);
    notify("Reply added for review. Approve each change.");
  }
  function addOccurrence(startIdx: number) {
    setFilter("All");
    const t = r.sources[source];
    const f = fact(t, source, startIdx, manual, category, true);
    const existing = r.facts.find(
      (a) =>
        a.id === f.id ||
        (a.source === source &&
          (/^(Gemini|AI) flagged/.test(a.risk) ||
            a.risk.startsWith("Conflicting interpretation")) &&
          a.start < startIdx + manual.length &&
          startIdx < a.start + a.quote.length),
    );
    if (existing?.risk.startsWith("Check the meaning")) {
      update(existing, f);
      select(f.id);
      setOccurrences([]);
      setModal("");
      go(0);
      return;
    }
    if (existing) {
      select(f.id);
      setOccurrences([]);
      setModal("");
      go(0);
      notify("Already listed. Use Edit or Restore on this item.");
      return;
    }
    commit(change({ ...r, facts: [...r.facts, f] }, f.id, {}));
    select(f.id);
    setOccurrences([]);
    setModal("");
    go(0);
  }
  function manualFact() {
    const t = r.sources[source];
    if (r.facts.length >= 180) {
      error("Copy your work and start a new review.");
      return;
    }
    if (!manual.trim()) {
      error("Paste an exact excerpt from the selected message.");
      return;
    }
    const matches: { start: number; context: string }[] = [];
    let pos = t.indexOf(manual);
    while (pos >= 0 && matches.length < 20) {
      const ctxStart = Math.max(0, t.lastIndexOf("\n", pos - 1) + 1);
      const nextNl = t.indexOf("\n", pos + manual.length);
      const ctxEnd = nextNl >= 0 ? nextNl : t.length;
      matches.push({ start: pos, context: t.slice(ctxStart, ctxEnd).trim() });
      pos = t.indexOf(manual, pos + 1);
    }
    if (!matches.length) {
      error("Paste an exact excerpt from the selected message.");
      return;
    }
    if (matches.length > 1) {
      setOccurrences(matches);
      error("");
      return;
    }
    addOccurrence(matches[0].start);
  }
  function showEvidence(f: Fact) {
    select(f.id);
    if (window.innerWidth < 800) open("evidence");
  }
  function open(which: string) {
    error("");
    setOccurrences([]);
    setDeleting(false);
    setModal(which);
  }
  function move(i: number, k: number) {
    const a = questions.map((q) => q.key);
    [a[i], a[k]] = [a[k], a[i]];
    setOrder(a);
  }
  function undoLast() {
    if (undoStack.length) {
      const prev = undoStack[undoStack.length - 1];
      setUndoStack((s) => s.slice(0, -1));
      setR(prev);
      setFilter("All");
      select(prev.facts[0]?.id || "");
      setEdit("");
      editSessionActive.current = false;
      go(0);
    }
  }
  const sources = (
    <div
      className="scroll"
      role="region"
      aria-label="Source messages"
      tabIndex={0}
    >
      {r.sources.map((s, i) => {
        const f = idFact?.source === i ? idFact : undefined;
        return (
          <div key={i}>
            <div className="eyebrow">
              {i ? "Reply " + i : "Original request"}
            </div>
            <p className="message">
              {f ? (
                <>
                  {s.slice(0, f.start)}
                  <mark ref={mark}>{f.quote}</mark>
                  {s.slice(f.start + f.quote.length)}
                </>
              ) : (
                s
              )}
            </p>
          </div>
        );
      })}
    </div>
  );
  function renderFact(f: Fact) {
    const conflict = conflicts(r, f),
      blocked = !!conflict.length,
      yes = approved.includes(f),
      status = blocked ? "Conflict" : f.status;
    return (
      <article
        tabIndex={-1}
        onClickCapture={(event) => {
          if (event.detail !== 0) return;
          const card = event.currentTarget;
          const index = Array.from(document.querySelectorAll(".fact")).indexOf(
            card,
          );
          requestAnimationFrame(() => {
            if (document.activeElement !== document.body) return;
            const cards = document.querySelectorAll<HTMLElement>(".fact");
            const next = card.isConnected
              ? card
              : cards[Math.min(index, cards.length - 1)];
            (next ?? document.querySelector<HTMLElement>(".desc h2"))?.focus();
          });
        }}
        aria-label={f.topic + " · " + f.quote}
        className={"fact " + (sel === f.id ? "chosen" : "")}
        key={f.id}
      >
        <div className="row">
          <div className="line">
            <span className={"badge " + status}>{status}</span>
            <strong>{f.topic}</strong>
            {f.source > 0 && <small>Reply {f.source}</small>}
            {f.heading && <small>Section: {f.heading}</small>}
            {f.relatedDeliverable && <small>For: {f.relatedDeliverable}</small>}
          </div>
          <button
            className="mini"
            aria-label={"Source for " + f.quote}
            onClick={() => showEvidence(f)}
          >
            <PanelLeft />
            Source
          </button>
        </div>
        <button className="quote" onClick={() => showEvidence(f)}>
          “{f.quote}”
        </button>
        {f.context && f.context !== f.quote && (
          <p className="hint">Context · {f.context}</p>
        )}
        {f.negative && (
          <p className="hint">
            Contains a restriction. Keep the negative wording.
          </p>
        )}
        {f.risk && <p className="hint">{f.risk}</p>}
        {blocked && schedule.held.has(f) && (
          <p className="notice">
            Payment total exceeds 100%. Confirm the split with the client.
          </p>
        )}
        {blocked && !schedule.held.has(f) && (
          <div className="notice">
            Review both messages. Dismiss the superseded one or keep this
            decision open.
            {conflict.map((c) => (
              <p key={c.id}>“{c.quote}”</p>
            ))}
          </div>
        )}
        {edit === f.id ? (
          <section className="edit">
            <label>
              Category
              <select
                value={f.topic}
                onChange={(e) => {
                  const topic = e.target.value as Topic;
                  if (!f.risk.startsWith("Check the meaning")) {
                    update(f, { topic, risk: f.risk });
                    return;
                  }
                  const next = fact(
                    r.sources[f.source],
                    f.source,
                    f.start,
                    f.quote,
                    topic,
                    true,
                  );
                  update(f, { ...next, brief: f.brief, task: f.task });
                }}
              >
                {topics.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            {!f.risk &&
              (["brief", "task"] as const).map((k) => (
                <label key={k}>
                  {k === "brief" ? "Brief wording" : "Checklist wording"}
                  <textarea
                    maxLength={9000}
                    rows={2}
                    value={f[k]}
                    onChange={(e) =>
                      update(
                        f,
                        {
                          [k]: e.target.value,
                          status: "Pending",
                          done: false,
                        },
                        false,
                      )
                    }
                  />
                </label>
              ))}
            <p className="hint">
              Keep exact excerpts. Restrictions and handover rules need the full
              quote. Changes revoke approval.
            </p>
            {!supported(f) && (
              <p role="alert" className="error">
                Use the original words to approve.{" "}
                <button
                  onClick={() => update(f, { brief: f.quote, task: f.quote })}
                >
                  Restore quote
                </button>
              </p>
            )}
            <button
              onClick={() => {
                setEdit("");
                editSessionActive.current = false;
              }}
            >
              Close editor
            </button>
          </section>
        ) : null}
        {(f.brief !== f.quote || f.task !== f.quote) && edit !== f.id && (
          <div className="notice">
            Brief · {dated(f, f.brief)}
            <br />
            Task · {dated(f, f.task)}
          </div>
        )}
        <div className="actions">
          {!yes && !blocked && !f.risk && f.status === "Pending" && (
            <button
              className="primary compact"
              disabled={!verified(r, f) || !supported(f)}
              onClick={() => {
                commit(approve(r, f.id));
                select(f.id);
                setEdit("");
              }}
            >
              <Check />
              Approve
            </button>
          )}
          {yes && (
            <button
              onClick={() => update(f, { status: "Pending", done: false })}
            >
              Reopen
            </button>
          )}
          {!f.risk && (
            <button
              onClick={() =>
                update(f, {
                  status: f.status === "Unclear" ? "Pending" : "Unclear",
                  done: false,
                })
              }
            >
              {f.status === "Unclear" ? "Reconsider" : "Mark unclear"}
            </button>
          )}
          {!f.risk && f.status !== "Unclear" && (
            <button
              onClick={() => {
                editSessionActive.current = false;
                setEdit(edit === f.id ? "" : f.id);
                select(f.id);
              }}
            >
              <PenLine />
              Edit
            </button>
          )}
          <button
            onClick={() => {
              update(f, { status: "Dismissed", done: false });
              if (filter === "Conflicts") setFilter("All");
            }}
          >
            Dismiss
          </button>
        </div>
      </article>
    );
  }
  const dismissed = r.facts.filter((f) => f.status === "Dismissed");
  const priority = questions.slice(0, 4);
  const copyQuestions = (
    <button
      className="primary"
      disabled={!priority.length || priority.some((q) => !q.text.trim())}
      onClick={() =>
        copy(priority.map((q, i) => i + 1 + ". " + q.text.trim()).join("\n"))
      }
    >
      <Clipboard />
      Copy top {priority.length}
    </button>
  );
  return (
    <>
      <a className="skip" href={active ? "#sections" : "#request"}>
        {active ? "Skip to review sections" : "Skip to client request"}
      </a>
      <header>
        <div className="bar">
          <div className="brand">
            <span className="logo">
              <Layers />
            </span>
            BriefReady
          </div>
          <div className="line">
            <button onClick={() => open("help")}>
              <BookOpen />
              Guide
            </button>
            {active ? (
              <button className="outline" onClick={() => open("reset")}>
                <RotateCcw />
                New review
              </button>
            ) : (
              <button onClick={() => open("privacy")}>
                <LockKeyhole />
                Privacy
              </button>
            )}
          </div>
        </div>
      </header>
      <div className="recovery">
        <button onClick={() => open("draft")}>
          <LockKeyhole />
          {recovery.enabled
            ? "Manage draft"
            : recovery.saved
              ? "Saved draft"
              : "Draft recovery"}
        </button>
        <small role="status">
          {recovery.message ||
            (recovery.enabled
              ? recovery.saving
                ? "Saving…"
                : "Saved · encrypted"
              : recovery.saved
                ? "Locked on this device"
                : "Off · tab only")}
        </small>
      </div>
      {!active ? (
        <main className="entry">
          <div className="intro">
            <div className="eyebrow">
              <span />
              PROJECT BRIEF REVIEW
            </div>
            <h1>
              Start with the <em>client’s words.</em>
            </h1>
            <p>
              Turn a message into a clear scope, a checklist and the questions
              worth asking.
            </p>
          </div>
          <div className="composer">
            <div className="row">
              <label htmlFor="request" className="line">
                <FileText />
                Client request
              </label>
              <small>{text.length.toLocaleString("en-US")} / 8,000</small>
            </div>
            <textarea
              ref={input}
              autoComplete="off"
              id="request"
              aria-invalid={!!err && !modal}
              aria-describedby={err && !modal ? "request-error" : undefined}
              placeholder="Paste an email, chat or rough brief here…"
              value={text}
              maxLength={8000}
              onChange={(e) => {
                setText(e.target.value);
                error("");
                setSample(-1);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) start();
              }}
            />
            {err && !modal && (
              <p id="request-error" className="error" role="alert">
                {err}
              </p>
            )}
            <div className="row composeFoot">
              {text ? (
                <button
                  onClick={() => {
                    if (recovery.enabled && !recovery.erase()) {
                      error("Unable to erase the saved draft.");
                      return;
                    }
                    setText("");
                    error("");
                    setSample(-1);
                    input.current?.focus();
                  }}
                >
                  <X />
                  Clear
                </button>
              ) : (
                <small className="line">
                  <ShieldCheck />
                  Local by default
                </small>
              )}
              <div className="actions">
                {!offline && !geminiAvailable && (
                  <small>Local review only · Gemini is off</small>
                )}
                {!offline && geminiAvailable && (
                  <button
                    onClick={() =>
                      validate(text) ? error(validate(text)) : open("gemini")
                    }
                  >
                    <Sparkles />
                    Use Gemini
                  </button>
                )}
                <button className="primary" onClick={() => start()}>
                  Review request <ArrowRight />
                </button>
              </div>
            </div>
          </div>
          <section className="examples">
            <div className="eyebrow">TRY AN EXAMPLE</div>
            <div className="examplesGrid">
              {samples.map((s, i) => {
                const Icon = sampleIcons[i];
                return (
                  <button
                    key={i}
                    className={"sample s" + i}
                    onClick={() => {
                      setText(s.text);
                      setSample(i);
                      error("");
                    }}
                  >
                    <span>
                      <Icon />
                    </span>
                    <b>{s.title}</b>
                    <ArrowUpRight />
                  </button>
                );
              })}
            </div>
          </section>
          <p className="foot">
            No sign-in required. Turn on draft recovery to resume after a
            refresh.
          </p>
        </main>
      ) : (
        <main className="work">
          <div className="row title">
            <h1 tabIndex={-1} ref={desk}>
              Scope review
            </h1>
            <div className="actions">
              <button disabled={!undoStack.length} onClick={undoLast}>
                <Undo2 />
                Undo
              </button>
              <button className="primary" onClick={() => open("reply")}>
                <Plus />
                Add reply
              </button>
            </div>
          </div>
          {service && (
            <p role="status" className="notice">
              {service}
            </p>
          )}
          {schedule.held.size > 0 && (
            <p role="alert" className="notice">
              Payments total {schedule.total}%. These terms are excluded from
              both copies. Ask for a corrected schedule, then add the reply and
              dismiss outdated terms.
            </p>
          )}
          <div className="gridDesk">
            <aside className="panel">
              <div className="row">
                <h2>Source</h2>
                <button onClick={() => open("editSource")}>
                  <PenLine />
                  Edit request
                </button>
              </div>
              {sources}
              <div className="progress" aria-live="polite" aria-atomic="true">
                <div className="row">
                  <strong>{approved.length} confirmed</strong>
                  <small>
                    {r.facts.length - dismissed.length - approved.length} to
                    review
                  </small>
                </div>
                {disputes.length > 0 && (
                  <small>
                    {disputes.length} open{" "}
                    {disputes.length === 1 ? "conflict" : "conflicts"}
                  </small>
                )}
                <progress
                  aria-label="Confirmed items"
                  value={approved.length}
                  max={Math.max(1, r.facts.length - dismissed.length)}
                />
              </div>
              <button
                className="outline full"
                onClick={() => {
                  setManual("");
                  setSource(0);
                  open("manual");
                }}
              >
                <Plus />
                Add exact excerpt
              </button>
            </aside>
            <div className="right">
              <nav id="sections" tabIndex={-1} aria-label="Review sections">
                {tabs.map((t, i) => {
                  const I = icons[i];
                  return (
                    <button
                      key={t}
                      aria-pressed={tab === i}
                      onClick={() => go(i, true)}
                    >
                      <I />
                      {t}
                    </button>
                  );
                })}
              </nav>
              {tab === 0 ? (
                <>
                  <div className="desc">
                    <h2 tabIndex={-1}>Check the evidence</h2>
                    <p>
                      Approve only what the words support. Select a quote to see
                      it in context. Resolve conflicts by dismissing the
                      outdated version.
                    </p>
                  </div>
                  {r.sources.length > 1 && (
                    <div className="notice">
                      <b>Reply {latest} review</b>
                      <p>
                        {reopened.length} reopened ·{" "}
                        {approved.filter((f) => f.source < latest).length}{" "}
                        earlier approvals kept
                      </p>
                      {reopened.map((f) => (
                        <p key={f.id}>Reopened · “{f.quote}”</p>
                      ))}
                      <p>
                        {
                          r.facts.filter(
                            (f) =>
                              f.source === r.sources.length - 1 &&
                              f.status === "Pending" &&
                              !conflicts(r, f).length,
                          ).length
                        }{" "}
                        new items awaiting approval ·{" "}
                        {
                          r.facts.filter(
                            (f) =>
                              f.source === r.sources.length - 1 &&
                              conflicts(r, f).length,
                          ).length
                        }{" "}
                        conflicting items. Earlier messages remain below.
                        Dismiss open questions only after verifying the answer.
                      </p>
                    </div>
                  )}
                  <div
                    className="actions filters"
                    role="group"
                    aria-label="Filter items"
                  >
                    {filterTabs.map((ft) => {
                      const activeFacts = r.facts.filter(
                        (f) => f.status !== "Dismissed",
                      );
                      const count =
                        ft === "All"
                          ? activeFacts.length
                          : ft === "Conflicts"
                            ? activeFacts.filter(
                                (f) => conflicts(r, f).length > 0,
                              ).length
                            : activeFacts.filter(
                                (f) =>
                                  f.status === ft && !conflicts(r, f).length,
                              ).length;
                      return (
                        <button
                          key={ft}
                          className={filter === ft ? "outline" : ""}
                          aria-pressed={filter === ft}
                          onClick={() => setFilter(ft)}
                        >
                          {ft} ({count})
                        </button>
                      );
                    })}
                  </div>
                  {r.facts
                    .filter((f) => f.status !== "Dismissed")
                    .filter((f) => {
                      if (filter === "All") return true;
                      if (filter === "Conflicts")
                        return conflicts(r, f).length > 0;
                      return f.status === filter && !conflicts(r, f).length;
                    })
                    .sort((a, b) => b.source - a.source)
                    .map(renderFact)}
                  {dismissed.length > 0 && (
                    <details>
                      <summary>Dismissed ({dismissed.length})</summary>
                      {dismissed.map((f) => (
                        <div key={f.id} className="row">
                          <p>{f.quote}</p>
                          <button
                            onClick={() =>
                              update(f, {
                                status: f.risk ? "Unclear" : "Pending",
                              })
                            }
                          >
                            Restore
                          </button>
                        </div>
                      ))}
                    </details>
                  )}
                  <section className="panel">
                    <h2>Missing decisions</h2>
                    {allIssues
                      .filter((i) => i.kind === "Missing")
                      .map((i) => (
                        <p key={i.key}>
                          <strong>{i.label}</strong> · To be confirmed
                        </p>
                      ))}
                    {!allIssues.some((i) => i.kind === "Missing") && (
                      <p>No additional gaps detected. Review pending items.</p>
                    )}
                  </section>
                </>
              ) : tab === 1 ? (
                <>
                  <div className="desc">
                    <h2 tabIndex={-1}>Would this count as done?</h2>
                    <p>
                      Compare these hypothetical outcomes with your client. Only
                      an approved quote can settle a rule.
                    </p>
                  </div>
                  {comparisons.map((s) => {
                    const resolved = resolveCase(r, s);
                    const matchedOption = s.options.find(
                      (o) => o[0] === resolved?.choice,
                    );
                    return (
                      <section key={s.topic} className="panel">
                        <div className="eyebrow">{s.topic}</div>
                        <h2>{s.title}</h2>
                        <div className="pair">
                          {s.options.map(([id, title, result, body]) => (
                            <div
                              className={resolved?.choice === id ? "match" : ""}
                              key={id}
                            >
                              <small>
                                {resolved?.choice === id
                                  ? "Hypothetical · matches approved choice"
                                  : "Hypothetical"}
                              </small>
                              <h3>{title}</h3>
                              <b>{result}</b>
                              <p>{body}</p>
                            </div>
                          ))}
                        </div>
                        {resolved ? (
                          <p>
                            Supported by “{resolved.quote}”
                            {matchedOption ? ` — ${matchedOption[3]}` : ""}
                          </p>
                        ) : (
                          <p>
                            To be confirmed. A different answer can also be
                            reviewed.
                          </p>
                        )}
                        <button
                          className="outline"
                          onClick={() =>
                            copy(
                              s.title +
                                " Would that count as done? " +
                                s.options
                                  .map((o) => o[1] + " — " + o[3])
                                  .join(" / ") +
                                " Or another rule?",
                            )
                          }
                        >
                          <Clipboard />
                          Copy scenario
                        </button>
                      </section>
                    );
                  })}
                </>
              ) : tab === 2 ? (
                <>
                  <div className="desc">
                    <h2 tabIndex={-1}>Questions for the client</h2>
                    <p>
                      Ranked by estimated number of affected deliverables and
                      features. Edit, move or hide questions before copying.
                      Hiding a question leaves the decision open.
                    </p>
                  </div>
                  {copyQuestions}
                  {questions.map((q, i) => (
                    <section className="panel" key={q.key}>
                      {i === 4 && <h3>Reserve questions</h3>}
                      <div className="row">
                        <b>
                          {i + 1}. {q.label}
                        </b>
                        <small>
                          {q.kind} · {q.weight} affected
                        </small>
                      </div>
                      {q.affects && q.affects.length > 0 && (
                        <small className="hint">
                          Affects: {q.affects.slice(0, 3).join(", ")}
                          {q.affects.length > 3
                            ? ` (+${q.affects.length - 3} more)`
                            : ""}
                        </small>
                      )}
                      <textarea
                        aria-label={"Question " + (i + 1)}
                        rows={2}
                        maxLength={1000}
                        value={q.text}
                        onChange={(e) =>
                          setWritten({ ...written, [q.key]: e.target.value })
                        }
                      />
                      <div className="actions">
                        <button
                          aria-label="Move up"
                          disabled={!i}
                          onClick={() => move(i, i - 1)}
                        >
                          <ArrowUp />
                        </button>
                        <button
                          aria-label="Move down"
                          disabled={i === questions.length - 1}
                          onClick={() => move(i, i + 1)}
                        >
                          <ArrowDown />
                        </button>
                        <button onClick={() => setHidden([...hidden, q.key])}>
                          Hide
                        </button>
                      </div>
                    </section>
                  ))}
                  {!questions.length && (
                    <p>No questions left. Add one below or check your brief.</p>
                  )}
                  <div className="panel">
                    <label>
                      Your own question
                      <input
                        maxLength={500}
                        value={extra}
                        onChange={(e) => addExtra(e.target.value)}
                      />
                    </label>
                    <div className="actions">
                      <button
                        disabled={!extra.trim()}
                        onClick={() => {
                          setCustom([
                            ...custom,
                            {
                              key: "custom" + custom.length,
                              text: extra,
                              label: "Custom",
                              weight: 0,
                              kind: "Yours",
                            },
                          ]);
                          addExtra("");
                        }}
                      >
                        Add question
                      </button>
                      <button
                        onClick={() => {
                          setHidden([]);
                          setOrder([]);
                          setWritten({});
                        }}
                      >
                        Restore ranking & wording
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="desc">
                    <h2 tabIndex={-1}>Reviewed scope</h2>
                    {disputes.length > 0 && (
                      <div className="notice">
                        <p>
                          {disputes.length} unresolved{" "}
                          {disputes.length === 1 ? "conflict" : "conflicts"}.
                          Disputed items stay out of both copies.
                        </p>
                        <button
                          className="outline"
                          onClick={() => {
                            setFilter("Conflicts");
                            go(0);
                          }}
                        >
                          Review conflicts
                        </button>
                      </div>
                    )}
                    <p>
                      Only approved items appear here. Edit either wording to
                      send it back for evidence review. Check off work as you
                      deliver it.
                    </p>
                  </div>
                  <div className="actions">
                    {["brief", "checklist"].map((name, i) => (
                      <button
                        key={name}
                        className="primary"
                        onClick={() => copy(output(r, !!i))}
                      >
                        <Clipboard />
                        Copy {name}
                      </button>
                    ))}
                  </div>
                  {approved.length > 0 && (
                    <details className="panel">
                      <summary>Evidence record · private review</summary>
                      <p>
                        Includes original quotes and surrounding text, which may
                        contain contact details or unapproved wording. Check
                        before sharing.
                      </p>
                      <pre
                        className="preserve"
                        style={{
                          whiteSpace: "pre-wrap",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {receipts(r)}
                      </pre>
                      <button
                        className="outline"
                        onClick={() => copy(receipts(r))}
                      >
                        Copy evidence record
                      </button>
                    </details>
                  )}
                  {approved.length === 0 && (
                    <section className="panel">
                      <h3>Scope — To be confirmed</h3>
                      <p>
                        Approve a supported item in Evidence to populate this
                        document.
                      </p>
                      <button className="outline" onClick={() => go(0)}>
                        Review evidence
                      </button>
                    </section>
                  )}
                  {documentFacts(r).map((f) => (
                    <section key={f.id} className="panel">
                      <div className="row">
                        <strong>{f.topic}</strong>
                        <button
                          onClick={() => {
                            select(f.id);
                            go(0);
                            setFilter("All");
                            setEdit(f.id);
                            requestAnimationFrame(() =>
                              document
                                .querySelector<HTMLTextAreaElement>(
                                  ".edit textarea",
                                )
                                ?.focus(),
                            );
                          }}
                        >
                          <PenLine />
                          Edit wording
                        </button>
                      </div>
                      <p>
                        {excluded(f) && <strong>Exclusion · </strong>}
                        {dated(f, f.brief)}
                      </p>
                      <label className="tick">
                        <input
                          type="checkbox"
                          checked={f.done}
                          onChange={() => update(f, { done: !f.done })}
                        />
                        {excluded(f)
                          ? "Verify excluded: " + f.task
                          : dated(f, f.task)}
                      </label>
                      {(f.source > 0 || f.choice || f.negative) && (
                        <p className="notice">
                          Acceptance check ·{" "}
                          {excluded(f)
                            ? `Confirm excluded: “${f.quote}”`
                            : acceptance(f)}
                        </p>
                      )}
                    </section>
                  ))}
                  <section className="panel">
                    <h3>Open decisions</h3>
                    <p className="preserve">
                      {output(r).split("\nOPEN DECISIONS\n").at(1) ||
                        "No unresolved review items. Check Questions for missing details."}
                    </p>
                  </section>
                </>
              )}
              {tab < 3 && (
                <div className="next">
                  <button className="outline" onClick={() => go(tab + 1, true)}>
                    Next · {tabs[tab + 1]}
                    <ChevronRight />
                  </button>
                </div>
              )}
            </div>
          </div>
        </main>
      )}
      {note && (
        <div className="toast" role="status">
          {note}
        </div>
      )}
      {modal && (
        <Dialog
          title={
            (
              {
                draft: "Private draft recovery",
                help: "How to review",
                privacy: "Your data",
                gemini: "Review before sharing",
                manual: "Add a source excerpt",
                reset: "Start over?",
                editSource: "Edit original request?",
                reply: "Review a client reply",
                copy: "Copy manually",
                evidence: "Source context",
              } as Record<string, string>
            )[modal]
          }
          close={() => {
            if (!busy) {
              setModal("");
              error("");
            }
          }}
        >
          {modal === "draft" && (
            <>
              <p>
                Save one encrypted review in this browser. It includes the
                original messages, edits, approvals, checklist, questions and
                reply in progress. Undo history stays in memory.
              </p>
              <p>
                Recovery expires 24 hours after the last save. Expired data is
                removed when BriefReady is next open. Use the same browser and
                address. Avoid shared devices.
              </p>
              {recovery.unavailable ? (
                <p role="alert">
                  Secure storage is unavailable here. You can still review and
                  copy locally.
                </p>
              ) : recovery.enabled ? (
                <>
                  <p>
                    Autosave is on. Wait for “Saved” before leaving. Deleting
                    the saved copy keeps your current review open.
                  </p>
                  <button
                    className="primary"
                    disabled={recovery.saving || !!recovery.message}
                    onClick={() => reset(false, true)}
                  >
                    Lock draft
                  </button>
                </>
              ) : recovery.saved && (active || text) ? (
                <p>
                  Open this address in a fresh tab to unlock the saved draft
                  without replacing your current work.
                </p>
              ) : !recovery.saved && !text.trim() ? (
                <p>Paste a request or select a sample first.</p>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    recover(e.currentTarget);
                  }}
                  autoComplete="off"
                >
                  <p>
                    Your passphrase is never saved by BriefReady. A lost
                    passphrase cannot be reset.
                  </p>
                  <label>
                    Passphrase
                    <input
                      type="password"
                      name="passphrase"
                      autoComplete="off"
                      minLength={12}
                      required
                      disabled={busy}
                    />
                  </label>
                  {!recovery.saved && (
                    <label>
                      Repeat passphrase
                      <input
                        type="password"
                        name="repeat"
                        autoComplete="new-password"
                        required
                        disabled={busy}
                      />
                    </label>
                  )}
                  <p className="hint">
                    Use at least 12 characters. Choose a unique, long
                    passphrase.
                  </p>
                  <button disabled={busy} className="primary">
                    {busy
                      ? "Working…"
                      : recovery.saved
                        ? "Restore draft"
                        : "Enable encrypted autosave"}
                  </button>
                </form>
              )}
              {recovery.saved && (
                <div className="actions">
                  {deleting ? (
                    <>
                      <p>The encrypted copy will be permanently deleted.</p>
                      <button
                        disabled={busy}
                        onClick={() => {
                          if (recovery.erase()) {
                            setModal("");
                            notify("Saved draft deleted. Recovery is off.");
                          } else
                            error(
                              "Could not delete this draft. Check browser storage.",
                            );
                        }}
                      >
                        Confirm deletion
                      </button>
                      <button onClick={() => setDeleting(false)}>Cancel</button>
                    </>
                  ) : (
                    <button disabled={busy} onClick={() => setDeleting(true)}>
                      Delete saved draft
                    </button>
                  )}
                </div>
              )}
            </>
          )}
          {modal === "help" && (
            <>
              <p>
                1. Paste a client request or choose an example. Select Review
                request for local analysis.
              </p>
              <p>
                2. Check each quote and approve supported details. Unclear items
                stay open. Add exact excerpts for anything missed.
              </p>
              <p>
                3. Compare handover examples, copy your questions and add the
                client’s reply. Resolve disagreements before sharing your brief.
              </p>
              <p>
                Edits reset approval. Copy your work or enable encrypted
                recovery before refreshing.
              </p>
            </>
          )}
          {["privacy", "gemini"].includes(modal) && (
            <>
              <p>
                Local review needs no account. Optional recovery stores an
                encrypted copy on this device. Replies stay local. Nothing is
                sent to clients automatically.
              </p>
              {!offline && geminiAvailable && (
                <p>
                  Optional Gemini analysis sends only the preview to the server
                  and Google.{" "}
                  {groqAvailable &&
                    "Groq receives the same preview only if you allow backup and Gemini reaches a quota or credit limit. "}
                  Email and phone masking can miss details. Remove sensitive
                  information first.{" "}
                  <a
                    href="https://ai.google.dev/gemini-api/terms"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Provider terms
                  </a>
                </p>
              )}
            </>
          )}
          {modal === "gemini" && (
            <>
              <p className="notice preserve">{mask(text)}</p>
              <button
                className="primary"
                disabled={busy}
                onClick={() => gemini()}
              >
                {busy ? "Analysing…" : "I agree · Send preview to Gemini"}
              </button>
              {groqAvailable && (
                <>
                  <p>
                    Optional backup. If Gemini reports a quota or credit limit,
                    the server will send the same masked preview to Groq once.
                    If that fails, review continues locally.
                  </p>
                  <button disabled={busy} onClick={() => gemini(true)}>
                    I agree · Use Gemini with Groq backup
                  </button>
                </>
              )}
            </>
          )}
          {modal === "reply" && (
            <>
              <label>
                Paste the new message
                <textarea
                  rows={5}
                  maxLength={8000}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                />
              </label>
              <p>
                Conflicting approvals reopen immediately. New claims require
                your review.
              </p>
              <div className="actions">
                {sample >= 0 && (
                  <button onClick={() => setAnswer(samples[sample].reply)}>
                    Try sample reply
                  </button>
                )}
                <button className="primary" onClick={addReply}>
                  Review reply
                </button>
              </div>
            </>
          )}
          {modal === "manual" && (
            <>
              <label>
                Message
                <select
                  value={source}
                  onChange={(e) => setSource(+e.target.value)}
                >
                  {r.sources.map((_, i) => (
                    <option value={i} key={i}>
                      {i ? "Reply " + i : "Request"}
                    </option>
                  ))}
                </select>
              </label>
              <p className="notice preserve">{r.sources[source]}</p>
              <label>
                Exact excerpt
                <textarea
                  value={manual}
                  onChange={(e) => {
                    setManual(e.target.value);
                    setOccurrences([]);
                  }}
                />
              </label>
              <label>
                Category
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Topic)}
                >
                  {topics.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              {occurrences.length > 1 && (
                <div className="notice">
                  <strong>
                    Multiple matches found. Choose the exact context:
                  </strong>
                  <div className="actions" style={{ marginTop: 8 }}>
                    {occurrences.map((occ, idx) => (
                      <button
                        key={occ.start}
                        className="outline"
                        onClick={() => addOccurrence(occ.start)}
                      >
                        Match {idx + 1}: “{occ.context}”
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <button className="primary" onClick={manualFact}>
                Add for review
              </button>
            </>
          )}
          {modal === "evidence" && sources}
          {modal === "copy" && (
            <textarea
              aria-label="Copy this text"
              readOnly
              rows={10}
              value={copyText}
              onFocus={(e) => e.target.select()}
            />
          )}
          {["reset", "editSource"].includes(modal) && (
            <>
              <p>
                This clears the review, replies, edits and approvals.{" "}
                {recovery.enabled && "It also deletes this saved draft. "}Copy
                any work you want to keep first.
              </p>
              <button
                className="primary"
                onClick={() => reset(modal === "editSource")}
              >
                {modal === "editSource"
                  ? "Clear review and edit"
                  : "Clear and start over"}
              </button>
            </>
          )}
          {err && (
            <p className="error" role="alert">
              {err}
            </p>
          )}
        </Dialog>
      )}
    </>
  );
}
