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
  assert.equal((await post()).status, 200);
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
