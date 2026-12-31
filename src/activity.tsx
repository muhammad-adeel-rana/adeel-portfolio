import { ArrowUpRight, Star, GitFork, GitBranch } from "lucide-react";
import { profile, projects, github } from "./data";
type Repo = {
  name: string;
  html_url: string;
  description: string | null;
  pushed_at: string;
  language: string;
  stargazers_count: number;
  forks_count: number;
};
const summaries: Record<string, string> = {
  retinascout: "Retinal screening, lesion overlays and patient reports.",
  aethertalk: "Encrypted group chat and peer-to-peer file transfers.",
  deblurring: "Different restoration models for motion blur and missed focus.",
  whichfood: "Meal tracking with personalized food suggestions.",
};
const featured = [
  {
    url: github + "/adeel-portfolio",
    summary: "The source for this site, from the 3D scene to the résumé form.",
  },
  ...projects.flatMap((p) =>
    p.repo ? [{ url: p.repo, summary: summaries[p.slug] || p.solution }] : [],
  ),
];
const format = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
function Branches() {
  return (
    <svg
      className="branches"
      aria-hidden="true"
      viewBox="0 0 340 176"
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
    >
      <path d="M-5 109H345M55 109C101 109 82 36 135 36H202C253 36 232 109 290 109" />
      <path d="M129 109C172 109 151 150 211 150H345" stroke="var(--sun)" />
      <path
        className="traveler"
        d="M55 109C101 109 82 36 135 36H202C253 36 232 109 290 109"
        stroke="var(--accent)"
        strokeDasharray="3 16"
      />
      {[
        [55, 109],
        [135, 36],
        [202, 36],
        [129, 109],
        [290, 109],
        [211, 150],
      ].map(([x, y], i) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r="11"
          stroke="var(--ink)"
          strokeWidth="3"
          fill={i % 2 ? "var(--sun)" : "var(--card)"}
        />
      ))}
      <path
        d="M282 9q1 24 24 25-23 2-24 27-2-25-25-27 23-1 25-25Z"
        stroke="var(--ink)"
        strokeWidth="3"
        fill="var(--sun)"
      />
    </svg>
  );
}
export default async function Activity() {
  const user = process.env.GITHUB_USERNAME || profile.username;
  const url = "https://github.com/" + encodeURIComponent(user);
  let repos: Repo[] = [];
  let count: number | undefined;
  let calendar: number[][] = [];
  try {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
    };
    if (process.env.GITHUB_TOKEN)
      headers.Authorization = "Bearer " + process.env.GITHUB_TOKEN;
    const options = {
      headers,
      signal: AbortSignal.timeout(9500),
      next: { revalidate: 3600 },
    };
    const endpoint = "https://api.github.com/users/" + encodeURIComponent(user);
    const [res, account] = await Promise.all([
      fetch(endpoint + "/repos?sort=pushed&per_page=50", options),
      fetch(endpoint, options).catch(() => null),
    ]);
    if (account?.ok) count = (await account.json()).public_repos;
    if (res.ok) repos = await res.json();
    if (headers.Authorization) {
      const r = await fetch("https://api.github.com/graphql", {
        ...options,
        method: "POST",
        body: JSON.stringify({
          query:
            "query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{contributionCount}}}}}}",
          variables: { login: user },
        }),
      });
      const weeks: { contributionDays: { contributionCount: number }[] }[] = (
        await r.json()
      ).data.user.contributionsCollection.contributionCalendar.weeks;
      calendar = weeks.map((w) =>
        w.contributionDays.map((d) => d.contributionCount),
      );
    }
  } catch {
    /* Keep the profile link on network failure. */
  }
  const rows = (
    user.toLowerCase() === profile.username
      ? featured
      : repos
          .slice(0, 5)
          .map((r) => ({ url: r.html_url, summary: r.description || "" }))
  )
    .map((item) => ({
      ...item,
      repo: repos.find(
        (r) => r.html_url.toLowerCase() === item.url.toLowerCase(),
      ),
    }))
    .sort((a, b) =>
      (b.repo?.pushed_at || "").localeCompare(a.repo?.pushed_at || ""),
    );
  return (
    <>
      <div className="activity-panel">
        <a className="git-print" href={url}>
          <span>
            <GitBranch aria-hidden size={23} /> @{user}
          </span>
          <Branches />
          <div>
            {count !== undefined && (
              <div className="git-count">
                <b>{count}</b> public repositories
              </div>
            )}
            <span className="git-visit">
              View GitHub profile <ArrowUpRight aria-hidden size={20} />
            </span>
          </div>
        </a>
        {rows.length > 0 && (
          <div className="repo-list">
            <div className="repo-heading">
              <span>Selected repositories</span>
              {rows.some((r) => r.repo?.pushed_at) && <span>Last push</span>}
            </div>
            {rows.map(({ url, summary, repo }) => (
              <a className="repo-line" key={url} href={url}>
                <div>
                  <strong>
                    {repo?.name || url.split("/").pop()}{" "}
                    <ArrowUpRight aria-hidden size={18} />
                  </strong>
                  <p>{summary}</p>
                </div>
                {repo && (
                  <div className="repo-facts">
                    {repo.pushed_at && (
                      <time dateTime={repo.pushed_at}>
                        {format.format(new Date(repo.pushed_at))}
                      </time>
                    )}
                    <span>
                      {repo.language && (
                        <span className="repo-language">
                          <i data-lang={repo.language} />
                          {repo.language}
                        </span>
                      )}
                      {repo.stargazers_count > 0 && (
                        <span>
                          <Star aria-label="Stars" size={14} />
                          {repo.stargazers_count}
                        </span>
                      )}
                      {repo.forks_count > 0 && (
                        <span>
                          <GitFork aria-label="Forks" size={14} />
                          {repo.forks_count}
                        </span>
                      )}
                    </span>
                  </div>
                )}
              </a>
            ))}
          </div>
        )}
      </div>
      {calendar.length > 0 && (
        <div className="calendar" aria-label="Contributions by week">
          {calendar.map((w, i) => (
            <div key={i}>
              {w.map((n, j) => (
                <span
                  key={j}
                  title={n + " contributions"}
                  style={{ opacity: n ? Math.min(1, 0.35 + n * 0.1) : 0.08 }}
                >
                  {n}
                </span>
              ))}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
