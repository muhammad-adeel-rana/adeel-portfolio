import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import type { z } from "zod";
import { usesVercelFirewall } from "./credentials";
const env = process.env;
const limit =
  env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN
    ? new Ratelimit({
        redis: Redis.fromEnv(),
        limiter: Ratelimit.slidingWindow(10, "1 m"),
        timeout: 0,
      })
    : null;
const local = new Map<string, number>();
export function api<T>(
  schema: z.ZodType<T>,
  run: (data: T) => Promise<object>,
  external: boolean,
) {
  return async function POST(req: Request) {
    const fail = (status: number) =>
      Response.json({ error: "Request unavailable" }, { status });
    if (!req.headers.get("content-type")?.startsWith("application/json"))
      return fail(415);
    const reader = req.body?.getReader();
    if (!reader) return fail(400);
    let body = "";
    const decoder = new TextDecoder();
    let size = 0;
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        size += value.length;
        if (size > 16384) {
          await reader.cancel();
          return fail(413);
        }
        body += decoder.decode(value, { stream: true });
      }
      const parsed = schema.safeParse(JSON.parse(body + decoder.decode()));
      if (!parsed.success) return fail(400);
      const ip = env.VERCEL
        ? req.headers.get("x-vercel-forwarded-for") || "unknown"
        : "local";
      const key = new URL(req.url).pathname + ":" + ip;
      try {
        if (limit) {
          if (!(await limit.limit(key)).success) return fail(429);
        } else {
          // The Vercel rule counts submissions across instances before routing.
          if (
            external &&
            env.NODE_ENV === "production" &&
            !usesVercelFirewall()
          )
            return fail(503);
          const bucket = key + Math.floor(Date.now() / 60000);
          if (local.size > 5000) local.clear();
          const n = (local.get(bucket) || 0) + 1;
          local.set(bucket, n);
          if (n > 10) return fail(429);
        }
        return Response.json(await run(parsed.data));
      } catch {
        return fail(503);
      }
    } catch {
      return fail(400);
    }
  };
}
