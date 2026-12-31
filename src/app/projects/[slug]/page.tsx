import { notFound } from "next/navigation";
import { projects } from "@/data";
import { meta } from "@/site";
import { Plate } from "@/work";
import Detail from "@/detail";
import ProjectGallery from "@/project-gallery";
export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}
async function get({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  return projects.find((x) => x.slug === slug) || notFound();
}
export async function generateMetadata(props: PageProps<"/projects/[slug]">) {
  const p = await get(props);
  return meta(p.name, p.solution, "/projects/" + p.slug);
}
export default async function Project(props: PageProps<"/projects/[slug]">) {
  const p = await get(props);
  return (
    <Detail title={p.name} section="projects" slug={p.slug}>
      <small>
        {p.stack} · {p.year} {p.status}
      </small>
      <p>{p.solution}</p>
      <Plate project={p} />
      {("sections" in p
        ? p.sections
        : [
            ["The problem", p.problem],
            ["How it works", p.architecture],
            ["Trade-offs", p.tradeoff],
            ["Takeaway", p.lesson],
            ["Results", p.result],
          ]
      ).map(([h, t]) =>
        t ? (
          <div key={h}>
            <h2>{h}</h2>
            <p>{t}</p>
          </div>
        ) : null,
      )}
      {p.gallery && <ProjectGallery images={p.gallery} />}
      <div className="actions">
        {p.repo && (
          <a className="btn" href={p.repo}>
            GitHub ↗
          </a>
        )}
        {p.live && (
          <a className="btn blue" href={p.live}>
            {p.category === "Professional" ? "Visit website" : "Live demo"} ↗
          </a>
        )}
      </div>
    </Detail>
  );
}
