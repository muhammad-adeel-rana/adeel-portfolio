import Link from "next/link";
import { posts } from "./posts";
export function Articles({ limit = posts.length }) {
  return posts.length ? (
    posts.slice(0, limit).map((p) => (
      <Link className="row" key={p.slug} href={"/blog/" + p.slug}>
        <strong>{p.title}</strong>
        <span>
          {p.category} · {p.tags.join(", ")}
        </span>
        <small>
          {p.date} · {p.minutes} min
        </small>
      </Link>
    ))
  ) : (
    <p>
      No published notes yet. My project write-ups cover the engineering
      decisions behind each build.
    </p>
  );
}
