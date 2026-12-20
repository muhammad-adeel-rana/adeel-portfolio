import { base } from "@/site";
import { posts } from "@/posts";
import { projects } from "@/data";
export default function sitemap() {
  return [
    "",
    "/blog",
    "/projects",
    ...projects.map((x) => "/projects/" + x.slug),
    ...posts.map((x) => "/blog/" + x.slug),
  ].map((path) => ({ url: base + path }));
}
