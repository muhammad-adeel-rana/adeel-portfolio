import { base } from "./site";
import Link from "next/link";
export default function Detail({
  section,
  slug,
  title,
  children,
}: {
  section: string;
  slug: string;
  title: string;
  children: React.ReactNode;
}) {
  const path = "/" + section;
  return (
    <article className="wrap detail">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [section, title].map((name, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name,
              item: base + path + (i ? "/" + slug : ""),
            })),
          }).replaceAll("<", "\\u003c"),
        }}
      />
      <Link href={path}>← All {section}</Link>
      <h1>{title}</h1>
      {children}
    </article>
  );
}
