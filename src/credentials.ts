// Optional service settings are resolved on the server only.
export function providerSettings() {
  const e = process.env;
  const groq = e.AI_PROVIDER === "groq";
  const key = groq
    ? e.GROQ_API_KEY
    : e.AI_PROVIDER === "openai"
      ? e.OPENAI_API_KEY
      : undefined;
  const external =
    !!key &&
    (e.NODE_ENV !== "production" ||
      !!(e.UPSTASH_REDIS_REST_URL && e.UPSTASH_REDIS_REST_TOKEN));
  return { groq, key, external };
}
