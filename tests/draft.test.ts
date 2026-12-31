import { it, expect, vi } from "vitest";
import {
  draftKey,
  seal,
  unlock,
  readDraft,
  draftSlot,
  type Draft,
} from "../app/draft";
import { extract, approve, output } from "../app/engine";
const password = "fictional test words - only";
const text = "Add search. Maybe include auth.";
const facts = extract(text);
const r = approve({ sources: [text], facts }, facts[0].id);
const draft: Draft = {
  text,
  r,
  tab: 2,
  sample: -1,
  answer: "Sensitive reply",
  hidden: [],
  order: [],
  written: { Budget: "Private budget?" },
  custom: [],
  extra: "",
};
it("encrypts with fresh nonces and preserves verified approval", async () => {
  const key = await draftKey(password);
  const raw = await seal(draft, key);
  expect(raw).not.toMatch(
    /Sensitive reply|Add search|fictional|Private budget/,
  );
  expect(JSON.parse(raw).iv).not.toBe(JSON.parse(await seal(draft, key)).iv);
  const restored = await unlock(raw, password);
  expect(restored.draft).toEqual(draft);
  expect(output(restored.draft.r)).toContain("Add search.");
  expect(output(restored.draft.r)).not.toContain("Maybe include auth.");
});
it("rejects wrong phrases and edited ciphertext or expiry", async () => {
  const raw = await seal(draft, await draftKey(password));
  const data = JSON.parse(raw);
  await expect(unlock(raw, "wrong test password")).rejects.toThrow();
  await expect(
    unlock(JSON.stringify({ ...data, expires: data.expires + 1000 }), password),
  ).rejects.toThrow();
  await expect(
    unlock(
      JSON.stringify({ ...data, body: "AAAA" + data.body.slice(4) }),
      password,
    ),
  ).rejects.toThrow();
});
it("refuses an approval with a changed receipt", async () => {
  const raw = await seal(
    { ...draft, text: "Other", r: { ...r, sources: ["Other"] } },
    await draftKey(password),
  );
  await expect(unlock(raw, password)).rejects.toThrow();
});
it("forgets expired storage", () => {
  const removeItem = vi.fn();
  vi.stubGlobal("localStorage", {
    getItem: () => JSON.stringify({ expires: 1 }),
    removeItem,
  });
  try {
    expect(readDraft()).toBeNull();
    expect(removeItem).toHaveBeenCalledWith(draftSlot);
  } finally {
    vi.unstubAllGlobals();
  }
});
it("fails closed for corrupt data", async () => {
  await expect(unlock("bad", password)).rejects.toThrow();
  await expect(draftKey("short")).rejects.toThrow();
});
