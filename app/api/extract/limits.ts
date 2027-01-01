import { createHmac, randomBytes } from "node:crypto";

// Vercel's firewall enforces the shared burst limit. This second layer is
// per warm process, including when running without a firewall in development.
const minute = 60_000;
const hour = 60 * minute;
const secret = randomBytes(32);

export function createLimiter() {
  const buckets = new Map<string, number[]>();
  return (headers: Headers, now = Date.now()) => {
    // Never accept client-supplied forwarding headers on a standalone server.
    const ip =
      process.env.VERCEL === "1"
        ? headers.get("x-forwarded-for")?.split(",")[0].trim()
        : undefined;
    const key = createHmac("sha256", secret)
      .update(ip || "local")
      .digest("hex");
    const times = (buckets.get(key) || []).filter((t) => now - t < hour);
    const retryAt = Math.max(
      times.length >= 12 ? times[times.length - 12] + minute : 0,
      times.length >= 60 ? times[0] + hour : 0,
    );
    if (retryAt > now) return Math.ceil((retryAt - now) / 1000);
    times.push(now);
    buckets.delete(key);
    buckets.set(key, times);
    if (buckets.size > 4096) buckets.delete(buckets.keys().next().value!);
    return 0;
  };
}

export const limitExtraction = createLimiter();
