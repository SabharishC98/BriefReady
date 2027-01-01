import { it, expect, vi, afterEach, beforeEach } from "vitest";
import { POST } from "../app/api/extract/route";
// Each provider test starts outside the previous test's quota window.
let clock = Date.now();
beforeEach(() => {
  clock += 3600001;
  vi.spyOn(Date, "now").mockReturnValue(clock);
});
afterEach(() => {
  vi.restoreAllMocks();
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
  const mock = vi.fn().mockResolvedValue(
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

it.each([429, 402, 403, 500, 200])(
  "checks explicit Groq consent and Gemini status %i",
  async (status) => {
    vi.stubEnv("GEMINI_API_KEY", "primary-test");
    vi.stubEnv("GROQ_API_KEY", "backup-test");
    const primary = () =>
      status === 200
        ? Response.json({
            candidates: [{ content: { parts: [{ text: "[]" }] } }],
          })
        : new Response(null, { status });
    const mock = vi
      .fn()
      .mockImplementationOnce(primary)
      .mockImplementationOnce(primary)
      .mockResolvedValueOnce(
        Response.json({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  items: [
                    {
                      category: "Feature",
                      quote: "Include search.",
                      context: "",
                      relatedDeliverable: "",
                      claim: " ",
                    },
                    { category: "Feature", quote: "invented" },
                  ],
                }),
              },
            },
          ],
        }),
      );
    vi.stubGlobal("fetch", mock);
    await POST(request());
    expect(mock).toHaveBeenCalledTimes(1);
    const req = request();
    const res = await POST(
      new Request(req.url, {
        method: "POST",
        headers: req.headers,
        body: JSON.stringify({ ...(await req.json()), groqConsent: true }),
      }),
    );
    if (status === 429 || status === 402) {
      expect(mock).toHaveBeenCalledTimes(3);
      expect(res.headers.get("X-BriefReady-Provider")).toBe("Groq");
      expect(await res.json()).toEqual([
        expect.objectContaining({ quote: "Include search." }),
      ]);
      const [url, opts] = mock.mock.calls[2];
      expect(url).toBe("https://api.groq.com/openai/v1/chat/completions");
      expect(opts.headers.authorization).toBe("Bearer backup-test");
      expect(opts.body).toContain("[email] [phone]");
      expect(opts.body).not.toContain("demo@example");
      expect(JSON.stringify(opts)).not.toContain("primary-test");
    } else {
      expect(mock).toHaveBeenCalledTimes(2);
      expect(res.status).toBe(status === 200 ? 200 : 502);
    }
  },
);
it("stops after one failed backup", async () => {
  vi.stubEnv("GEMINI_API_KEY", "primary-test");
  vi.stubEnv("GROQ_API_KEY", "backup-test");
  const mock = vi
    .fn()
    .mockImplementation(() => new Response(null, { status: 429 }));
  vi.stubGlobal("fetch", mock);
  const req = request();
  const res = await POST(
    new Request(req.url, {
      method: "POST",
      headers: req.headers,
      body: JSON.stringify({ ...(await req.json()), groqConsent: true }),
    }),
  );
  expect(res.status).toBe(502);
  expect(mock).toHaveBeenCalledTimes(2);
});
