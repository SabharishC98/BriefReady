import { useEffect, useRef, useState } from "react";
import {
  draftKey,
  draftSlot,
  readDraft,
  seal,
  unlock,
  type Draft,
  type Key,
} from "./draft";

type Session = { secret: Key; raw: string };
export function useRecovery(draft: Draft) {
  const [saved, setSaved] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [message, setMessage] = useState("");
  const [unavailable, setUnavailable] = useState(false);
  const current = useRef<Session | null>(null);
  const last = useRef<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  function stop() {
    current.current = null;
    last.current = null;
    setSession(null);
    setSaving(false);
  }
  function refresh() {
    try {
      const raw = readDraft();
      setSaved(!!raw);
      if (current.current && raw !== current.current.raw) {
        stop();
        setMessage(
          "Recovery stopped. The saved draft expired or changed in another tab.",
        );
      }
      setUnavailable(!window.crypto?.subtle);
    } catch {
      stop();
      setUnavailable(true);
    }
  }
  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 60000);
    window.addEventListener("storage", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  useEffect(() => {
    if (!session || last.current === draft) return;
    if (
      last.current &&
      Object.keys(draft).every(
        (k) => draft[k as keyof Draft] === last.current?.[k as keyof Draft],
      )
    ) {
      last.current = draft;
      setSaving(false);
      return;
    }
    let stale = false;
    setSaving(true);
    const timer = setTimeout(async () => {
      try {
        const raw = await seal(draft, session.secret);
        if (stale || current.current !== session) return;
        if (readDraft() !== session.raw) {
          refresh();
          return;
        }
        localStorage.setItem(draftSlot, raw);
        session.raw = raw;
        last.current = draft;
        setMessage("");
      } catch {
        if (!stale)
          setMessage(
            "Latest changes were not saved. Copy your work before leaving.",
          );
      } finally {
        if (!stale) setSaving(false);
      }
    }, 250);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [session, draft]);
  useEffect(() => {
    if (!saving && !message.startsWith("Latest")) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [saving, message]);
  async function start(password: string) {
    const secret = await draftKey(password);
    const raw = await seal(draft, secret);
    if (readDraft()) {
      refresh();
      throw Error("Draft already exists");
    }
    localStorage.setItem(draftSlot, raw);
    current.current = { secret, raw };
    last.current = draft;
    setSession(current.current);
    setSaved(true);
    setMessage("");
  }
  async function restore(password: string) {
    const raw = readDraft();
    if (!raw) {
      refresh();
      throw Error("Missing draft");
    }
    const { draft: loaded, secret } = await unlock(raw, password);
    if (readDraft() !== raw) throw Error("Draft changed");
    current.current = { secret, raw };
    last.current = loaded;
    setSession(current.current);
    setMessage("");
    return loaded;
  }
  function erase() {
    try {
      if (current.current && current.current.raw !== readDraft()) {
        refresh();
        return false;
      }
      localStorage.removeItem(draftSlot);
      stop();
      setSaved(false);
      setMessage("");
      return true;
    } catch {
      return false;
    }
  }
  return {
    saved,
    enabled: !!session,
    lock: stop,
    message,
    unavailable,
    saving,
    start,
    restore,
    erase,
  };
}
