import { z } from "zod";
import { accepted, topics, verified, type Review } from "./engine";

const string = z.string().max(9000);
const keys = z.array(z.string().max(256)).max(2000);
const factSchema = z.object({
  source: z.number().int().min(0).max(15),
  start: z.number().int().min(0).max(8000),
  quote: string,
  topic: z.enum(topics),
  id: string,
  status: z.enum(["Pending", "Confirmed", "Unclear", "Dismissed"]),
  negative: z.boolean(),
  done: z.boolean(),
  risk: string,
  brief: string,
  task: string,
  question: string,
  choice: string,
  axis: string,
  manual: z.boolean().optional(),
  context: string.optional(),
  heading: string.optional(),
  relatedDeliverable: string.optional(),
  milestone: string.optional(),
  claim: string.optional(),
  operation: string.optional(),
  certainty: z
    .enum(["explicit", "tentative", "conditional", "ambiguous"])
    .optional(),
  reopenedBy: z.number().int().optional(),
});
const schema = z.object({
  text: z.string().max(8000),
  r: z.object({
    sources: z.array(z.string().max(8000)).max(16),
    facts: z.array(factSchema).max(180),
  }),
  tab: z.number().int().min(0).max(3),
  sample: z.number().int().min(-1).max(2),
  answer: string,
  order: keys,
  hidden: keys,
  written: z.record(z.string(), string),
  custom: z
    .array(
      z.object({
        key: string,
        label: string,
        text: string,
        weight: z.number(),
        kind: string,
      }),
    )
    .max(500),
  extra: string,
});
export type Draft = z.infer<typeof schema>;

export const draftSlot = "briefready.private.v1";
export const lifetime = 24 * 60 * 60 * 1000;
const codec = new TextEncoder();
const envelope = z.object({
  salt: z.string().length(24),
  iv: z.string().length(16),
  expires: z.number().int(),
  body: z.string().min(24).max(5000000),
});
function encode(bytes: Uint8Array) {
  let chars = "";
  for (let i = 0; i < bytes.length; i += 8192)
    chars += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(chars);
}
const decode = (data: string) =>
  Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
export async function draftKey(
  password: string,
  salt = encode(crypto.getRandomValues(new Uint8Array(16))),
) {
  if (password.trim().length < 12)
    throw Error("Use a passphrase of at least 12 characters.");
  const source = await crypto.subtle.importKey(
    "raw",
    codec.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: decode(salt), iterations: 600000 },
    source,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
  return { key, salt };
}
export type Key = Awaited<ReturnType<typeof draftKey>>;
function params(iv: string, expires: number) {
  return {
    name: "AES-GCM",
    iv: decode(iv),
    additionalData: codec.encode(draftSlot + "|" + expires),
  };
}
export async function seal(draft: Draft, secret: Key) {
  const expires = Date.now() + lifetime;
  const iv = encode(crypto.getRandomValues(new Uint8Array(12)));
  const data = codec.encode(JSON.stringify(schema.parse(draft)));
  const body = encode(
    new Uint8Array(
      await crypto.subtle.encrypt(params(iv, expires), secret.key, data),
    ),
  );
  return JSON.stringify(
    envelope.parse({ iv, expires, salt: secret.salt, body }),
  );
}
export async function unlock(raw: string, password: string) {
  const { salt, iv, expires, body } = envelope.parse(JSON.parse(raw));
  if (expires <= Date.now()) throw Error("Expired draft");
  const secret = await draftKey(password, salt);
  const bytes = await crypto.subtle.decrypt(
    params(iv, expires),
    secret.key,
    decode(body),
  );
  const draft = schema.parse(JSON.parse(new TextDecoder().decode(bytes)));
  const r: Review = draft.r;
  if (
    (r.sources.length && r.sources[0] !== draft.text) ||
    new Set(r.facts.map((f) => f.id)).size !== r.facts.length ||
    r.facts.some((f) => !verified(r, f)) ||
    accepted(r).length !==
      r.facts.filter((f) => f.status === "Confirmed").length
  )
    throw Error("Inconsistent draft");
  return { draft, secret };
}
export function readDraft() {
  const raw = localStorage.getItem(draftSlot);
  if (raw) {
    let expires = 0;
    try {
      expires = JSON.parse(raw).expires;
    } catch {
      return raw;
    }
    if (expires && expires <= Date.now()) {
      localStorage.removeItem(draftSlot);
      return null;
    }
  }
  return raw;
}
