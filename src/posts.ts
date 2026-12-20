import fs from "node:fs";
import { z } from "zod";
const schema = z.object({
  title: z.string(),
  description: z.string(),
  category: z.string(),
  tags: z.array(z.string()),
  date: z.string(),
  draft: z.boolean(),
});
export const posts = fs
  .readdirSync("content/blog")
  .filter((f) => f.endsWith(".mdx"))
  .flatMap((f) => {
    const [header, ...rest] = fs
      .readFileSync("content/blog/" + f, "utf8")
      .split("\n");
    const info = schema.parse(JSON.parse(header));
    if (info.draft) return [];
    z.iso.date().parse(info.date);
    z.string()
      .regex(/^[a-z0-9-]+\.mdx$/)
      .parse(f);
    const source = rest.join("\n");
    return [
      {
        ...info,
        source,
        slug: f.slice(0, -4),
        minutes: Math.ceil(source.split(/\s+/).length / 210),
      },
    ];
  })
  .sort((a, b) => b.date.localeCompare(a.date));
