import { base } from "@/site";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: base + "/sitemap.xml",
  };
}
