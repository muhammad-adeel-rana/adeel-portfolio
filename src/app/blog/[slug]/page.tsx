import { compileArticle } from "@/compile";
import "highlight.js/styles/github-dark.css";
import { posts } from "@/posts";
import { profile } from "@/data";
import { notFound } from "next/navigation";
import { meta } from "@/site";
import Detail from "@/detail";
import Copy from "@/copy";
export const dynamicParams = false;
export function generateStaticParams() {
  return posts.map(({ slug }) => ({ slug }));
}
async function get({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  return posts.find((x) => x.slug === slug) || notFound();
}
export async function generateMetadata(props: PageProps<"/blog/[slug]">) {
  const p = await get(props);
  return meta(p.title, p.description, "/blog/" + p.slug, true);
}
export default async function Post(props: PageProps<"/blog/[slug]">) {
  const p = await get(props),
    i = posts.indexOf(p);
  const { Content, headings } = await compileArticle(p.source);
  return (
    <Detail title={p.title} section="blog" slug={p.slug}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: p.title,
            datePublished: p.date,
            author: { "@type": "Person", name: profile.name },
          }).replaceAll("<", "\\u003c"),
        }}
      />
      <small>
        {p.date} · {p.minutes} min · {p.category} · {p.tags.join(", ")}
      </small>
      <h2>Contents</h2>
      {headings.map((h, j) => (
        <a className="block" key={j} href={"#part-" + j}>
          {h}
        </a>
      ))}
      <Content
        components={{ pre: ({ children }) => <Copy>{children}</Copy> }}
      />
      {[
        posts[i + 1],
        posts[i - 1],
        ...posts.filter((x) => x !== p && x.category === p.category),
      ].map(
        (x, j) =>
          x && (
            <a className="row" key={j} href={"/blog/" + x.slug}>
              {["Previous", "Next"][j] || "Related"} · {x.title}
            </a>
          ),
      )}
    </Detail>
  );
}
