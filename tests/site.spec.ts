import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("responsive layout and reduced motion", async ({ page }) => {
  await page.goto("/");
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 850 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator(".model img")).toBeVisible();
});
test("mobile navigation and escape", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 720 });
  await page.goto("/");
  const menu = page.getByLabel("Open menu");
  await menu.click();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await page.locator("dialog nav").getByText("Projects").click();
  await expect(page).toHaveURL(/#projects/);
});
test("terminal and assistant", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Developer terminal").click();
  const field = page.getByLabel("Command");
  await field.fill("who");
  await field.press("Tab");
  await field.press("Enter");
  await expect(page.getByRole("log")).toContainText("Rana");
  await field.press("ArrowUp");
  await expect(field).toHaveValue("whoami");
  await field.press("Escape");
  await page.getByText("Ask AI").click();
  await page.getByRole("button", { name: "Projects" }).click();
  await expect(page.getByRole("log")).toContainText("RetinaScout");
});
test("project filters and blog", async ({ page, request }) => {
  await page.goto("/projects");
  await page.getByRole("button", { name: "AI", exact: true }).click();
  await expect(page.locator(".project")).toHaveCount(2);
  await page.getByText("RetinaScout").click();
  await expect(page.getByText("How it works")).toBeVisible();
  await page.goto("/blog");
  await expect(page.locator("h1")).toContainText("Engineering");
  expect((await request.get("/blog/first")).status()).toBe(404);
});
test("the résumé stays private and all request links open an email draft", async ({
  page,
  request,
}) => {
  const oldFile = await request.get("/resume/Rana-Muhammad-Adeel.pdf");
  expect(oldFile.status()).toBe(404);
  await page.goto("/");
  const links = page.locator('a[href^="mailto:"][href*="subject="]');
  await expect(links).toHaveCount(4);
  const targets = await links.evaluateAll((nodes) =>
    nodes.map((n) => n.getAttribute("href")),
  );
  expect(new Set(targets).size).toBe(1);
  const target = targets[0]!;
  const mail = new URL(target);
  expect(mail.pathname).toBe("ranamuhammadadeel2@gmail.com");
  expect(mail.searchParams.get("subject")).toBe("Résumé request");
  expect(mail.searchParams.get("body")).toContain(
    "send me a copy of your latest résumé",
  );
  await expect(page.locator("a[download],a[href*='.pdf']")).toHaveCount(0);
  await page.getByLabel("Developer terminal").click();
  await page.getByLabel("Command").fill("resume");
  await page.getByLabel("Command").press("Enter");
  await expect(page.getByRole("log").getByRole("link")).toHaveAttribute(
    "href",
    target,
  );
  await page.keyboard.press("Escape");
  await page.getByText("Ask AI").click();
  await page.getByRole("button", { name: "Résumé", exact: true }).click();
  await expect(page.getByRole("log").getByRole("link")).toHaveAttribute(
    "href",
    target,
  );
});
test("contact, validation and missing credentials", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await page.getByText("Send message").click();
  await expect(page.getByLabel("name", { exact: true })).toBeFocused();
  expect((await request.post("/api/contact", { data: {} })).status()).toBe(400);
  expect(
    (
      await request.post("/api/contact", {
        data: {
          name: "Example",
          email: "user@example.org",
          subject: "Test",
          message: "Test message",
          website: "",
        },
      })
    ).status(),
  ).toBe(503);
  expect(
    (
      await request.post("/api/assistant", { data: { question: 123 } })
    ).status(),
  ).toBe(400);
});
test("home accessibility", async ({ page }) => {
  await page.goto("/");
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual(
    [],
  );
});
for (const path of ["/projects", "/projects/retinascout", "/blog"]) {
  test("accessibility " + path, async ({ page }) => {
    await page.goto(path);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  });
}

test("portrait and the reduced-motion sculpture can be switched by keyboard", async ({
  page,
}) => {
  await page.goto("/");
  const swap = page.getByRole("button", { name: "3D sculpture" });
  const portrait = page.getByRole("img", { name: /illustration of adeel/i });
  await expect(portrait).toBeVisible();
  await swap.press("Enter");
  await expect(page.locator(".model img")).toHaveAttribute("src", "/knot.webp");
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.getByRole("button", { name: "Show portrait" }).press("Enter");
  await expect(portrait).toBeVisible();
});

test("desktop, tablet and mobile hero fit within the viewport", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [320, 640],
    [390, 844],
    [600, 900],
    [720, 1024],
    [768, 1024],
    [1024, 768],
    [1366, 768],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    const overflow = await page
      .locator(".hero h1,.sticker,.swap,.work-link,.bar")
      .evaluateAll((elements) =>
        elements
          .filter((el) => {
            const box = el.getBoundingClientRect();
            return (
              box.left < 0 ||
              box.right > window.innerWidth ||
              el.scrollWidth > el.clientWidth + 1
            );
          })
          .map((el) => el.className),
      );
    expect(overflow, "width " + width).toEqual([]);
  }
  await page.getByRole("link", { name: "Explore my work" }).click();
  await expect(page).toHaveURL(/#projects/);
});

test("animation controls stop and resume the ribbon and respect system changes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1280, height: 950 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Software Engineer", exact: true }),
  ).toBeVisible();
  const ribbon = page.locator(".ribbon .print");
  await expect(ribbon).toHaveCSS("animation-play-state", "running");
  await page.getByRole("button", { name: "Pause site motion" }).click();
  await expect(ribbon).toHaveCSS("animation-play-state", "paused");
  const offset = () => ribbon.evaluate((el) => getComputedStyle(el).transform);
  const paused = await offset();
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  expect(await offset()).toBe(paused);
  await page.getByRole("button", { name: "Resume site motion" }).press("Enter");
  await expect.poll(offset).not.toBe(paused);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(ribbon).toHaveCSS("animation-name", "none");
  await expect(page.locator(".motion-switch")).toBeHidden();
  await expect(page.locator(".letter").first()).toHaveCSS(
    "animation-name",
    "none",
  );
});

test("project artwork reacts to the pointer and stops out of view", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/projects");
  const plate = page.locator(".retinascout");
  const eye = plate.locator(".eye");
  await expect(eye).toHaveCSS("animation-name", "blink");
  await plate.hover({ position: { x: 65, y: 80 } });
  await expect
    .poll(() =>
      plate
        .locator(".iris")
        .evaluate((el) => (el as SVGElement).style.translate),
    )
    .toMatch(/^-/);
  await page.evaluate(() =>
    window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
  );
  await expect(eye).toHaveCSS("animation-name", "none");
  await expect(page.locator(".whichfood .petals")).toHaveCSS(
    "animation-name",
    "spin",
  );
});

test("roles rotate in place, support pinning, and pause with the site", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const stage = page.locator(".stage");
  const start = await stage.boundingBox();
  const title = page.locator(".role-line:not(.leaving)");
  await expect(title).toHaveAttribute("data-role", "0");
  await expect(page.locator(".plane")).toHaveCSS("animation-name", "flight");
  await expect(title).toHaveAttribute("data-role", "1", { timeout: 7000 });
  const sticker = page.getByRole("button", { name: "AI Developer" });
  await sticker.press("Enter");
  await expect(sticker).toHaveAttribute("aria-pressed", "true");
  await expect(title).toHaveAttribute("data-role", "2");
  await expect(page.locator(".leaving")).toHaveCount(0);
  expect(await stage.boundingBox()).toEqual(start);
  await page.getByRole("button", { name: "Pause site motion" }).click();
  await expect(page.locator(".plane")).toHaveCSS(
    "animation-play-state",
    "paused",
  );
  await sticker.press("Enter");
  await expect(title).toHaveAttribute("data-role", "0");
  await expect(page.locator(".arriving .letter").first()).toHaveCSS(
    "animation-name",
    "none",
  );
});

test("featured projects stack only when there is room and motion is enabled", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.goto("/");
  const sheets = page.locator(".sheet");
  await expect(sheets).toHaveCount(3);
  await expect(sheets.first()).toHaveCSS("position", "sticky");
  await sheets
    .nth(1)
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect
    .poll(() =>
      sheets
        .first()
        .evaluate((e) =>
          parseFloat((e as HTMLElement).style.getPropertyValue("--depth")),
        ),
    )
    .toBeGreaterThan(0.8);
  expect((await sheets.first().boundingBox())!.y).toBeLessThan(
    (await sheets.nth(1).boundingBox())!.y,
  );
  await page.setViewportSize({ width: 1280, height: 420 });
  await expect(sheets.first()).toHaveCSS("position", "static");
  await page.setViewportSize({ width: 1280, height: 860 });
  await expect(sheets.first()).toHaveCSS("position", "sticky");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(sheets.first()).toHaveCSS("position", "static");
});

test("skills can be tossed, dragged, and returned to a motion-free list", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.goto("/#skills");
  const board = page.locator(".arena");
  await board.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  const toss = page.getByRole("button", { name: "Toss all" });
  await expect(toss).toBeEnabled();
  const chip = board.getByRole("button", { name: "TypeScript" });
  const position = () =>
    chip.evaluate((el) => (el as HTMLElement).style.transform);
  await chip.hover({ timeout: 6000 });
  const box = (await chip.boundingBox())!;
  const rect = (await board.boundingBox())!;
  const target = rect.y + 55;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  try {
    await page.mouse.move(rect.x + rect.width / 2, target, { steps: 12 });
    await expect
      .poll(async () => (await chip.boundingBox())!.y)
      .toBeLessThan(target + 30);
  } finally {
    await page.mouse.up();
  }
  const before = await position();
  await toss.press("Enter");
  await expect.poll(position).not.toBe(before);
  await page.getByRole("button", { name: "Pause site motion" }).click();
  await expect(chip).toBeDisabled();
  await expect(toss).toBeHidden();
  await expect.poll(position).toBe("");
  await page.getByRole("button", { name: "Resume site motion" }).click();
  await expect(toss).toBeEnabled();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(chip).toBeDisabled();
  await expect(board.locator(".chip")).toHaveCount(11);
});

test("without email credentials the contact form offers an email draft", async ({
  page,
}) => {
  await page.goto("/#contact");
  const submit = page.getByRole("button", {
    name: /Send message via email app/,
  });
  await expect(submit).toBeVisible();
  await page.getByLabel("name", { exact: true }).fill("Test Visitor");
  await page.getByLabel("email", { exact: true }).fill("visitor@example.org");
  await page.getByLabel("subject", { exact: true }).fill("Project feedback");
  await page
    .locator("textarea[name=message]")
    .fill("This is an unsent test draft.");
  const sent: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith("/api/contact")) sent.push(request.url());
  });
  await submit.click();
  await expect(page.locator(".contact [role=status]")).toContainText(
    "Send the draft in your email app",
  );
  expect(sent).toEqual([]);
});
