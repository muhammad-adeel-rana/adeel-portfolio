import { profile, projects } from "./data";
type Repo = {
  name: string;
  html_url: string;
  description: string;
  language: string;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
};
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
      fetch(endpoint + "/repos?sort=updated&per_page=50", options),
      fetch(endpoint, options).catch(() => null),
    ]);
    if (account?.ok) count = (await account.json()).public_repos;
    if (res.ok)
      repos = ((await res.json()) as Repo[]).filter((r) =>
        projects.some(
          (p) => p.repo?.toLowerCase() === r.html_url.toLowerCase(),
        ),
      );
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
  return (
    <>
      <a href={url}>@{user} ↗</a>
      {count !== undefined && (
        <p>{count} public repositories · linked from GitHub</p>
      )}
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
      {repos.length ? (
        repos.map((r) => (
          <a className="row" key={r.name} href={r.html_url}>
            <strong>{r.name}</strong>
            <span>
              {r.description} {r.language}
            </span>
            <small>
              ★ {r.stargazers_count} · {r.forks_count} forks ·{" "}
              {r.updated_at.slice(0, 10)}
            </small>
          </a>
        ))
      ) : (
        <p>See my latest public work on GitHub.</p>
      )}
    </>
  );
}
