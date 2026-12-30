# Rana Muhammad Adeel

[Live portfolio](https://rana-muhammad-adeel.vercel.app)

A Next.js App Router portfolio for a software engineer in Lahore. The homepage covers work, education, training, engineering skills and contact. Separate project and article routes can be shared directly.

![Hero preview](public/share.png)

## Start locally

Use Node 22.21 or a compatible current Node 22 release with npm. Run these commands from adeel-portfolio.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. No API keys are required to browse the website. Copy .env.example to .env.local for integrations. Restart after edits.

## How it works

- src/app contains server-rendered pages, metadata routes, and POST handlers. CSS variables, Tailwind and locally served Anton, Caveat, Manrope and Geist fonts define the visual system.
- src/data.ts supplies the same facts to pages, terminal commands and the assistant. src/answers.ts contains the terminal allowlist and local FAQ.
- src/controls.tsx loads the terminal and assistant panel when opened. Browser dialogs manage keyboard focus. The terminal accepts only listed commands.
- src/hero.tsx opens on an original portrait. The preview and scene code can load during idle time after page load or on hover and focus. Browsers reporting data saving or slow connections skip that warmup. Selecting **3D sculpture** initializes WebGL on supported devices and keeps the preview visible until the first frame. Selecting **Show portrait** returns to the illustration. Reduced motion or unavailable WebGL uses a static sculpture. src/app/cover.css styles the hero and technology ribbon. src/story.tsx draws the work timeline. src/scene.tsx draws the sculpture with Three.js and React Three Fiber. It registers only the required objects and uses a lighter mesh below 320 pixels of canvas width. Motion animates dialog content. Native scrolling preserves anchor navigation.
- src/activity.tsx streams GitHub information separately. src/api.ts validates and bounds public requests, with schemas in src/schema.ts.
- The application uses conventional static generation and fetch revalidation. The starter's experimental component caching and partial prefetch flags were removed to keep the dynamic content routes compatible with an empty blog.
- Playwright and unit tests live in tests. Public assets live in public. Keep the supplied source documents in references private.

## Motion

Use the pause icon beside the terminal to stop site motion for the current visit. The switch also works with the keyboard. System reduced motion automatically disables the animations and hides the switch. In that mode the sculpture button shows the static render.

The homepage title rotates every 4.6 seconds while visible. Select **Full-stack** or **AI Developer** to hold that role. Select it again to return to Software Engineer and resume the rotation. A paper plane traces a dotted path through the illustration. On desktop, letters react to pointer movement.

The featured projects stack as you scroll when each card fits the viewport. Shorter screens keep the cards in normal flow. The RetinaScout eye follows the pointer. The full project list keeps its category filters and standard layout.

In **My toolkit**, drag any technology, tap it, or focus it and press Enter or Space. **Toss all** launches all eleven labels. With motion off, the labels form a static list.

- Edit the title, flight path and timing in `src/hero.tsx`. The project deck lives in `src/work.tsx`. Their styles are in `src/app/kinetic.css`.
- `src/skill-playground.tsx` loads the Matter.js simulation in `src/skill-physics.ts` only near the skills section. It stops drawing while off screen and once all labels settle.
- Edit the ribbon, stamp, magnifier and drawing effects in `src/app/motion.css`. The experience sketches are in `src/story.tsx`.
- `src/motion-controls.tsx` coordinates manual and system preferences. The hero and project observers activate artwork when visible. The desktop GSAP effects in `src/hero.tsx` revert when paused.
- Run the type checks, production build and browser suite in order. Both type generation and a production build write to the Next.js types directory.

## Content guide

1. Edit profile, jobs, education, skills and services in src/data.ts. Review the introduction in src/app/page.tsx and technology names in the technologies array. For each job, choose an optional art key and caption. Extend Sketch in src/story.tsx for new drawings. Leave availability blank to hide it. Update the GitHub username in both profile and environment if changing accounts.
2. Replace public/adeel.webp with an optimized headshot and public/adeel-illustration.webp with a square transparent illustration. Update public/share.png when branding changes. Keep the résumé private in references/. The header, mobile menu, About and Contact buttons, terminal and assistant open the same request card in `src/resume.tsx`.
3. Add a Project record with a unique lowercase slug. Set featured for homepage inclusion. Add image as a public path such as /projects/example.webp, repo and live only when available. The SVG artwork is illustrative. The case page uses problem, solution, architecture, tradeoff and lesson. Results are optional. Check project filters and project tests when adding entries.
4. Add course completions and professional certifications to separate arrays. Rows contain title, issuer, date and optional credential URL. The initial DataCamp entries come from the public LinkedIn profile. Testimonials require permission, name, role, company and quote. Optional fields include image, context and url. An empty list hides this section.
5. Copy content/blog/first.mdx to a unique lowercase hyphenated filename. Keep a single JSON object on line one. Use plain level-two Markdown headings for the contents list and fenced code blocks with a language. Set a real YYYY-MM-DD date and draft to false only after review. Rebuild to publish. Drafts have no public route. MDX executes as code, so accept only trusted local files. Never feed visitor input into the compiler.
6. After changing content, check the rendered page, social image and terminal answers.

## Deployment and configuration

Use the existing Vercel Hobby project `rana-muhammad-adeel` with the Next.js preset, Node 22 and the default build command. The application is at the root of the [GitHub repository](https://github.com/muhammad-adeel-rana/adeel-portfolio).

The Vercel project is connected to GitHub. Use pull requests for previews and merge to `main` to publish. Keep private source material, local environment files and the résumé out of Git and Vercel.

Set the email and rate limiting variables in Vercel’s Production environment and redeploy after changes. Confirm the former résumé path returns 404, check the email recipient and subject, and verify the sitemap and canonical URLs on the public domain.

| Variable | Purpose |
| --- | --- |
| NEXT_PUBLIC_SITE_URL | Public HTTPS origin without trailing slash. Defaults to VERCEL_PROJECT_PRODUCTION_URL with HTTPS or localhost for local builds. Set explicitly for a custom domain. |
| GITHUB_USERNAME | Public account for the server-side activity feed. Defaults to the profile username. |
| GITHUB_TOKEN | Optional server token. Use an account with public-only visibility for GraphQL contributions. REST works without it subject to public limits. |
| AI_PROVIDER | local, openai or groq. Local FAQ is the default. |
| OPENAI_API_KEY / OPENAI_MODEL | OpenAI SDK credential and chat model. |
| GROQ_API_KEY / GROQ_MODEL | Groq SDK credential and chat model. |
| API_RATE_LIMIT | Set to `vercel` on Vercel only after publishing the firewall rule below. |
| UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN | Optional Redis credentials for shared throttling as an alternative to the Vercel rule. |
| RESEND_API_KEY | Resend sending credential. |
| CONTACT_EMAIL / CONTACT_FROM_EMAIL | Optional destination inbox and verified sender for both forms. Visitors cannot set the recipient. |

Keep all credentials server-side and out of source control. Choose one AI provider and a compatible model available to your account. Model errors and absent keys fall back to local answers. The app sends the question and up to four prior messages to the selected provider. It stores no conversation database. Review the provider's data policies before enabling it. Generated replies can be wrong.

The API accepts JSON up to 16 KiB. On the linked project, the [Vercel Hobby firewall rule](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) limits each IP to ten POST requests per minute across paths starting with `/api/`. For a new project, publish that rule before setting `API_RATE_LIMIT=vercel`. Unset the flag and redeploy before removing the rule. Upstash is an alternative that limits each route separately. Without a configured shared limit, production disables external AI and email delivery. Local counters also throttle development and offline FAQ requests.

GitHub data is cached for one hour. The activity section matches the portfolio and listed projects against the latest 50 public repositories by push date. Project links and summaries stay visible if GitHub is unavailable. An alternate username shows its five most recently pushed repositories. The calendar uses GitHub's aggregate counts.

## Contact and résumé notifications

Both forms send a single plain-text notification to the owner. Contact emails include the name, email, subject and message. Reply in your mail app to reach the visitor. The résumé card always submits to the site and keeps the address available for retry if delivery fails. Only the general contact form offers a draft when delivery is unconfigured. The forms report success only after Resend accepts the message, which does not guarantee inbox delivery.

The résumé card asks for the visitor’s email. Reply manually to share the résumé. The site never publishes the document, sends an attachment or keeps a list of requesters.

1. Set `RESEND_API_KEY` in the Vercel Production environment. Use a Resend key with sending permission. Keep the firewall rule and `API_RATE_LIMIT=vercel` enabled on the linked project.
2. The destination defaults to `profile.email`. The default sender `onboarding@resend.dev` can only reach the [Resend account email](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain). If the account email differs from the destination, set `CONTACT_FROM_EMAIL` to an address on a [verified Resend domain](https://resend.com/docs/dashboard/domains/introduction). Set `CONTACT_EMAIL` to override the destination.
3. After deployment, submit an authorized test and confirm both the Resend delivery event and the message in your inbox. Check that Reply targets the submitted address. Visitors can enter someone else’s address, so review requests before sharing any document.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm start
```

Run the browser suite without live credentials. It starts the production build on port 3123. Set TEST_PORT to change the port or CHROMIUM_PATH to use a compatible existing browser executable. Use the local FAQ for deterministic checks. The browser tests cover navigation, responsive widths, keyboard behavior, missing credentials, filtering, drafts and axe. Review full keyboard use, real mobile devices and live integrations separately. For performance audits run Lighthouse against the production server with a local Chrome installation.

```sh
npx lighthouse http://localhost:3000 --chrome-flags="--headless" --output=html --output-path=/tmp/portfolio-report.html
```

Lab scores vary with machine and network. Real INP requires interaction data. Keep unpublished articles and unsupported testimonials hidden.
