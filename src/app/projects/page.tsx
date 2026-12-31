import { Work } from "@/work";
import { meta } from "@/site";
export const metadata = meta(
  "Projects",
  "Professional work at Qubit Lab, AI projects and web applications.",
  "/projects",
);
export default function Projects() {
  return (
    <section className="wrap">
      <h1>Projects</h1>
      <Work all />
    </section>
  );
}
