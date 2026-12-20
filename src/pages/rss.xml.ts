import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getPublishedPosts } from "../lib/posts";

/**
 * RSS 2.0 feed generator (published posts only).
 */
export async function GET(context: APIContext) {
  const publishedPosts = await getPublishedPosts();
  const siteUrl = context.site
    ? context.site.toString()
    : "https://aziznabil.vercel.app";

  return rss({
    title: "aziznabil",
    description:
      "Personal blog by Aziz Nabil. Text-first engineering transmissions.",
    site: siteUrl,
    items: publishedPosts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: new Date(post.data.publishedAt),
      link: `/posts/${post.id}`,
      categories: post.data.tags || [],
    })),
    customData: `<language>en</language>`,
  });
}
