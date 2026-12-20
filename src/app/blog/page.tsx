import { Articles } from "@/articles";
import { meta } from "@/site";
export const metadata = meta(
  "Engineering notes",
  "Articles about software development and AI.",
  "/blog",
);
export default function Blog() {
  return (
    <section className="wrap min-h-[65vh]">
      <h1>Engineering notes</h1>
      <Articles />
    </section>
  );
}
