import type { APIContext } from "astro";
import { getPublishedPosts, getAllTags } from "../lib/posts";

/**
 * Sitemap XML generator (published posts only).
 */
export async function GET(context: APIContext) {
  const siteUrl = context.site
    ? context.site.toString().replace(/\/$/, "")
    : "https://aziznabil.vercel.app";
  const publishedPosts = await getPublishedPosts();
  const tags = await getAllTags();
  const languages = ["en", "id", "ja", "nl", "es"];

  interface SitemapItem {
    loc: string;
    lastmod?: string;
    changefreq: string;
    priority: string;
  }

  const staticPages: SitemapItem[] = [
    { loc: `${siteUrl}/`, changefreq: "daily", priority: "1.0" },
    { loc: `${siteUrl}/about`, changefreq: "monthly", priority: "0.8" },
    { loc: `${siteUrl}/privacy`, changefreq: "monthly", priority: "0.5" },
  ];

  const postPages: SitemapItem[] = publishedPosts.map((post) => ({
    loc: `${siteUrl}/posts/${post.id}`,
    lastmod: post.data.updatedAt || post.data.publishedAt,
    changefreq: "weekly",
    priority: "0.9",
  }));

  const tagPages: SitemapItem[] = tags.map((tag) => ({
    loc: `${siteUrl}/tags/${tag.name}`,
    changefreq: "weekly",
    priority: "0.6",
  }));

  const languagePages: SitemapItem[] = languages.map((lang) => ({
    loc: `${siteUrl}/languages/${lang}`,
    changefreq: "weekly",
    priority: "0.6",
  }));

  const allUrls: SitemapItem[] = [
    ...staticPages,
    ...postPages,
    ...tagPages,
    ...languagePages,
  ];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (page) => `  <url>
    <loc>${page.loc}</loc>
    ${page.lastmod ? `<lastmod>${new Date(page.lastmod).toISOString()}</lastmod>` : ""}
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>`;

  return new Response(sitemapXml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
