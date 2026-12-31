import Image from "next/image";
import type { Project } from "./data";

export default function ProjectGallery({
  images,
}: {
  images: NonNullable<Project["gallery"]>;
}) {
  return (
    <div className="project-gallery" aria-label="Project screenshots">
      <h2>Inside the application</h2>
      {images.map(({ src, alt, caption }) => (
        <figure key={src}>
          <a
            href={src}
            target="_blank"
            rel="noopener"
            aria-label={"Open full-size screenshot. " + alt}
          >
            <Image
              src={src}
              alt={alt}
              width={1915}
              height={962}
              unoptimized
              sizes="(max-width: 960px) 85vw, 820px"
            />
          </a>
          <figcaption>{caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}
