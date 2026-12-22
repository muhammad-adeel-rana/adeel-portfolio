// Optional service settings are resolved on the server only.
export function usesVercelFirewall() {
  return process.env.VERCEL === "1" && process.env.API_RATE_LIMIT === "vercel";
}

function hasRateLimit() {
  const e = process.env;
  return (
    e.NODE_ENV !== "production" ||
    usesVercelFirewall() ||
    !!(e.UPSTASH_REDIS_REST_URL && e.UPSTASH_REDIS_REST_TOKEN)
  );
}

export function canNotifyOwner() {
  return Boolean(process.env.RESEND_API_KEY?.trim() && hasRateLimit());
}

export function providerSettings() {
  const e = process.env;
  const groq = e.AI_PROVIDER === "groq";
  const key = groq
    ? e.GROQ_API_KEY
    : e.AI_PROVIDER === "openai"
      ? e.OPENAI_API_KEY
      : undefined;
  const external = !!key && hasRateLimit();
  return { groq, key, external };
}
