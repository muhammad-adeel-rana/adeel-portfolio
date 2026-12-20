import type { Metadata } from "next";
import { profile } from "./data";
export function siteOrigin(env: Readonly<Record<string, string | undefined>>) {
  const address =
    env.NEXT_PUBLIC_SITE_URL ||
    (env.VERCEL_PROJECT_PRODUCTION_URL &&
      "https://" + env.VERCEL_PROJECT_PRODUCTION_URL) ||
    "http://localhost:3000";
  return new URL(address).origin;
}
export const base = siteOrigin(process.env);
export function meta(
  title: string,
  description: string,
  path: string,
  article = false,
): Metadata {
  return {
    metadataBase: new URL(base),
    title: title + " · " + profile.name,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: article ? "article" : "website",
      images: ["/share.png"],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/share.png"],
    },
  };
}
