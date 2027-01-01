import { it, expect, vi, afterEach } from "vitest";
import { createLimiter } from "../app/api/extract/limits";
import { POST } from "../app/api/extract/route";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
const headers = (ip: string) =>
  new Headers({
    "x-forwarded-for": ip,
    "content-type": "application/json",
  });

it("separates Vercel visitors and recovers at the rolling boundary", () => {
  vi.stubEnv("VERCEL", "1");
  const limit = createLimiter();
  const visitor = headers("192.0.2.1");
  for (let i = 0; i < 12; i++) expect(limit(visitor, 0)).toBe(0);
  expect(limit(visitor, 1)).toBe(60);
  expect(limit(headers("192.0.2.2"), 1)).toBe(0);
  expect(limit(visitor, 59999)).toBe(1);
  expect(limit(visitor, 60000)).toBe(0);
});
it("limits sustained AI use and ignores forwarded IPs outside Vercel", () => {
  vi.stubEnv("VERCEL", "0");
  const limit = createLimiter();
  for (let i = 0; i < 60; i++)
    expect(limit(headers("192.0.2." + i), i * 10000)).toBe(0);
  expect(limit(headers("192.0.2.99"), 600000)).toBe(3000);
  expect(limit(headers("192.0.2.99"), 3600000)).toBe(0);
});
it("reserves capacity before concurrent provider calls and never sends blocked requests to Groq", async () => {
  vi.stubEnv("GEMINI_API_KEY", "test");
  vi.stubEnv("GROQ_API_KEY", "backup");
  const send = vi.fn(async () => new Response(null, { status: 429 }));
  vi.stubGlobal("fetch", send);
  const request = (consent = true) =>
    POST(
      new Request("https://example.org/api/extract", {
        method: "POST",
        headers: headers("192.0.2.3"),
        body: JSON.stringify({
          text: "Add search.",
          consent,
          groqConsent: true,
        }),
      }),
    );
  expect((await request(false)).status).toBe(400);
  const results = await Promise.all(
    Array.from({ length: 16 }, () => request()),
  );
  const blocked = results.filter((r) => r.status === 429);
  expect(blocked).toHaveLength(4);
  expect(Number(blocked[0].headers.get("retry-after"))).toBeGreaterThan(0);
  expect(send).toHaveBeenCalledTimes(24);
});
