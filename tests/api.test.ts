import { it, expect, vi, afterEach } from "vitest";
import { POST } from "../app/api/extract/route";
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
const request = (consent = true) =>
  new Request("http://localhost/api/extract", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      text: "Include search. demo@example.org +91 9988776655",
      consent,
    }),
  });
it("requires consent before network access", async () => {
  const mock = vi.fn();
  vi.stubGlobal("fetch", mock);
  expect((await POST(request(false))).status).toBe(400);
  expect(mock).not.toHaveBeenCalled();
});
it("fails closed without credentials", async () => {
  vi.stubEnv("GEMINI_API_KEY", "");
  expect((await POST(request())).status).toBe(503);
});
it("mock success masks both contacts and rejects fabricated quotes", async () => {
  const match = { topic: "Feature", quote: "Include search." };
  vi.stubEnv("GEMINI_API_KEY", "synthetic");
  const mock = vi
    .fn()
    .mockResolvedValue(
      Response.json({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify([
                    match,
                    { ...match, quote: "Add payments." },
                  ]),
                },
              ],
            },
          },
        ],
      }),
    );
  vi.stubGlobal("fetch", mock);
  expect(await (await POST(request())).json()).toEqual([
    expect.objectContaining(match),
  ]);
  expect(mock.mock.calls[0][1].body).toContain("[email] [phone]");
  expect(mock.mock.calls[0][1].body).not.toContain("demo@example");
});
it.each(["bad schema", "quota", "connection"])(
  "mock failure: %s",
  async (kind) => {
    vi.stubEnv("GEMINI_API_KEY", "synthetic");
    vi.stubGlobal("fetch", async () => {
      if (kind === "connection") throw Error();
      return kind === "quota"
        ? new Response(null, { status: 429 })
        : Response.json({
            candidates: [{ content: { parts: [{ text: "[{}]" }] } }],
          });
    });
    expect((await POST(request())).status).toBe(502);
  },
);
