import { test } from "node:test";
import assert from "node:assert/strict";
import { command, faq } from "../src/answers";
import { chat, contact } from "../src/schema";
import { api } from "../src/api";
import { siteOrigin } from "../src/site";
test("production links use the Vercel domain or the configured custom domain", () => {
  const vercel = { VERCEL_PROJECT_PRODUCTION_URL: "example.vercel.app" };
  assert.equal(siteOrigin(vercel), "https://example.vercel.app");
  assert.equal(
    siteOrigin({ ...vercel, NEXT_PUBLIC_SITE_URL: "https://custom.example/" }),
    "https://custom.example",
  );
  assert.equal(siteOrigin({}), "http://localhost:3000");
});
test("résumé answers direct visitors to an email request", () => {
  for (const answer of [
    command("resume"),
    faq("Where can I get a CV?"),
    faq("Can I see Adeel’s résumé?"),
  ]) {
    assert.match(answer, /request my résumé by email/i);
    assert.doesNotMatch(answer, /\.pdf|download/i);
  }
});
test("terminal uses an allowlist", () => {
  assert.match(command(" WHOAMI "), /Rana/);
  for (const text of ["constructor", "__proto__", "pwd", "eval(1)"])
    assert.match(command(text), /Unknown/);
});
test("FAQ returns public data or directs to contact", () => {
  assert.match(faq("What projects?"), /RetinaScout/);
  assert.match(faq("salary?"), /directly/);
});
test("validation rejects spam and oversized messages", () => {
  const data = {
    name: "Test",
    subject: "Hello",
    message: "a long message",
    email: "test@example.org",
  };
  assert.ok(contact.safeParse(data).success);
  assert.ok(!contact.safeParse({ ...data, website: "spam" }).success);
  assert.ok(!chat.safeParse({ question: "x".repeat(501) }).success);
});
test("API bounds and errors", async () => {
  const handle = api(
    chat,
    async () => {
      throw Error("secret");
    },
    false,
  );
  const post = (body: string) =>
    handle(
      new Request("http://localhost/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      }),
    );
  assert.equal((await post("x".repeat(17000))).status, 413);
  assert.equal((await post("{}")).status, 400);
  const res = await post('{"question":"ok"}');
  assert.equal(res.status, 503);
  assert.ok(!(await res.text()).includes("secret"));
});
test("email adapter requires provider acceptance", async (t) => {
  const data = {
    name: "Test",
    subject: "Hello",
    message: "a long message",
    email: "test@example.org",
  };
  const previous = { ...process.env };
  t.after(() => {
    process.env = previous;
  });
  Object.assign(process.env, {
    RESEND_API_KEY: "mock",
    CONTACT_EMAIL: "recipient@example.org",
    CONTACT_FROM_EMAIL: "sender@example.org",
  });
  const { POST } = await import("../src/app/api/contact/route");
  const post = () =>
    POST(
      new Request("http://localhost/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
    );
  const mock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ error: "rejected" }, { status: 403 }),
  );
  assert.equal((await post()).status, 503);
  mock.mock.mockImplementation(async () => Response.json({ id: "example" }));
  assert.deepEqual(await (await post()).json(), { accepted: true });
  const custom = JSON.parse(String(mock.mock.calls[1].arguments[1]!.body));
  assert.deepEqual(custom.to, ["recipient@example.org"]);
  assert.equal(custom.from, "sender@example.org");
  delete process.env.CONTACT_EMAIL;
  delete process.env.CONTACT_FROM_EMAIL;
  assert.equal((await post()).status, 200);
  const notification = JSON.parse(
    String(mock.mock.calls[2].arguments[1]!.body),
  );
  assert.deepEqual(notification.to, ["ranamuhammadadeel2@gmail.com"]);
  assert.equal(notification.from, "onboarding@resend.dev");
  assert.equal(notification.reply_to, data.email);
  assert.equal(notification.subject, "[Portfolio] Hello");
  for (const value of Object.values(data))
    assert.ok(notification.text.includes(value));
});
test("model selection is explicit", async () => {
  const { providerSettings } = await import("../src/credentials");
  const before = { ...process.env };
  try {
    Object.assign(process.env, {
      GROQ_API_KEY: "groq-mock",
      OPENAI_API_KEY: "openai-mock",
    });
    for (const provider of ["groq", "openai", "local"]) {
      process.env.AI_PROVIDER = provider;
      assert.equal(
        providerSettings().key,
        provider === "local" ? undefined : provider + "-mock",
      );
    }
  } finally {
    process.env = before;
  }
});
test("MDX headings, highlighted code and draft exclusion", async () => {
  const { compileArticle } = await import("../src/compile");
  const { posts } = await import("../src/posts");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { createElement } = await import("react");
  const { readFileSync } = await import("node:fs");
  const { Content, headings } = await compileArticle(
    readFileSync("content/blog/first.mdx", "utf8")
      .split("\n")
      .slice(1)
      .join("\n"),
  );
  const html = renderToStaticMarkup(createElement(Content));
  assert.deepEqual(headings, ["A small filter"]);
  assert.match(html, /id="part-0"/);
  assert.match(html, /hljs-keyword/);
  assert.ok(!posts.some((post) => post.slug === "first"));
});
test("rate limit blocks repeated requests", async () => {
  const handle = api(chat, async () => ({ ok: true }), false);
  const send = () =>
    handle(
      new Request("http://localhost/limit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: "contact" }),
      }),
    );
  const statuses = await Promise.all(
    Array.from({ length: 11 }, async () => (await send()).status),
  );
  assert.ok(statuses.includes(429));
});

test("résumé notifications only go to the owner with the visitor as Reply-To", async (t) => {
  const original = process.env;
  process.env = {
    ...original,
    RESEND_API_KEY: "mock",
    CONTACT_EMAIL: "owner@example.org",
    CONTACT_FROM_EMAIL: "Adeel <portfolio@example.org>",
  };
  t.after(() => {
    process.env = original;
  });
  const { POST } = await import("../src/app/api/resume-request/route");
  const post = (data: unknown) =>
    POST(
      new Request("http://localhost/api/resume-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
    );
  const email = "recruiter+jobs@example.com";
  const send = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ id: "mail-id" }),
  );
  for (const bad of [
    { email: "bad" },
    { email: email + "\r\ncc: outsider@example.net" },
    { email, website: "spam" },
    { email, to: "outsider@example.net" },
    { email, subject: "Other message" },
  ]) {
    assert.equal((await post(bad)).status, 400);
  }
  assert.equal(send.mock.calls.length, 0);
  const submitted = await post({ email: " " + email + " ", website: "" });
  assert.deepEqual(await submitted.json(), { accepted: true });
  const [url, options] = send.mock.calls[0].arguments;
  assert.equal(url, "https://api.resend.com/emails");
  const data = JSON.parse(String(options!.body));
  assert.deepEqual(data.to, ["owner@example.org"]);
  assert.equal(data.from, process.env.CONTACT_FROM_EMAIL);
  assert.equal(data.reply_to, email);
  assert.match(data.subject, /résumé request/i);
  assert.ok(data.text.includes(email));
  assert.equal(data.attachments, undefined);
  delete process.env.CONTACT_EMAIL;
  delete process.env.CONTACT_FROM_EMAIL;
  send.mock.mockImplementation(async () =>
    Response.json({ error: "private" }, { status: 403 }),
  );
  const rejected = await post({ email });
  assert.equal(rejected.status, 503);
  assert.ok(!(await rejected.text()).includes("private"));
  const defaults = JSON.parse(String(send.mock.calls[1].arguments[1]!.body));
  assert.equal(defaults.from, "onboarding@resend.dev");
  assert.deepEqual(defaults.to, ["ranamuhammadadeel2@gmail.com"]);
  send.mock.mockImplementation(async () => Response.json({}));
  assert.equal((await post({ email })).status, 503);
  delete process.env.RESEND_API_KEY;
  assert.equal((await post({ email })).status, 503);
  assert.equal(send.mock.calls.length, 3);
});

test("both production forms require Resend and an active Vercel or Redis rate limit", async (t) => {
  const { canNotifyOwner } = await import("../src/credentials");
  const original = process.env;
  t.after(() => {
    process.env = original;
  });
  process.env = {
    ...original,
    NODE_ENV: "production",
    VERCEL: "1",
    API_RATE_LIMIT: "",
    RESEND_API_KEY: "mock",
    UPSTASH_REDIS_REST_URL: "",
    UPSTASH_REDIS_REST_TOKEN: "",
  };
  assert.equal(canNotifyOwner(), false);
  process.env.API_RATE_LIMIT = "vercel";
  assert.equal(canNotifyOwner(), true);
  delete process.env.VERCEL;
  assert.equal(canNotifyOwner(), false);
  process.env.UPSTASH_REDIS_REST_URL = "https://example.invalid";
  process.env.UPSTASH_REDIS_REST_TOKEN = "mock";
  assert.equal(canNotifyOwner(), true);
  delete process.env.RESEND_API_KEY;
  assert.equal(canNotifyOwner(), false);
});
