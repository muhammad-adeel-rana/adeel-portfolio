import {
  profile as p,
  jobs,
  education,
  skills,
  projects,
  github,
  services,
  courses,
} from "./data";
export const answers: Record<string, string> = {
  whoami: p.name + " · " + p.role + " · " + p.focus,
  about: p.summary,
  skills: skills.map((s) => s.join(" — ")).join("\n"),
  experience: jobs
    .map((j) => [j.company, j.title, j.dates, ...j.work].join(" · "))
    .join("\n"),
  projects: projects.map((x) => x.name + " — " + x.solution).join("\n"),
  education: [...education, ...courses].map((x) => x.join(" · ")).join("\n"),
  github,
  linkedin: p.linkedin,
  resume: "Select Request résumé and enter your email in the form.",
  contact: p.email + " · " + p.city,
  services: services.map((s) => s.name + " — " + s.text).join("\n"),
};
export const commands = [
  "help",
  ...Object.keys(answers),
  "date",
  "clear",
  "exit",
];
export function command(raw: string) {
  const key = raw.trim().toLowerCase();
  if (key === "help") return commands.join("  ");
  if (key === "date") return new Date().toLocaleString();
  return Object.hasOwn(answers, key)
    ? answers[key]
    : "Unknown command. Type help to list commands.";
}
export function asksForResume(q: string) {
  return /\b(?:r[eé]sum[eé]|cv|curriculum vitae)(?!\w)/i.test(q);
}
export function faq(q: string) {
  if (asksForResume(q)) return answers.resume;
  const project = projects.find((p) => q.toLowerCase().includes(p.slug));
  if (project) return project.solution + " " + project.architecture;
  if (/ai projects/i.test(q))
    return projects
      .filter((x) => x.category === "AI")
      .map((x) => x.name + " — " + x.solution)
      .join(" ");
  const patterns: [RegExp, string][] = [
    [/email|reach|contact|hire/i, "contact"],
    [/github/i, "github"],
    [/linkedin/i, "linkedin"],
    [/experience|backend|qubit|intern/i, "experience"],
    [/project|built|portfolio/i, "projects"],
    [/skill|technolog|stack|language|\bai\b/i, "skills"],
    [/study|degree|education|universit|course|certif/i, "education"],
    [/service|offer/i, "services"],
    [/who|about|hello|background/i, "whoami"],
  ];
  const key = patterns.find(([re]) => re.test(q))?.[1];
  return key
    ? answers[key]
    : "I don’t have that information. Ask Adeel directly at " + p.email;
}
