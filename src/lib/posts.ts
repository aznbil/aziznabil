import { getCollection, getEntry, type CollectionEntry } from "astro:content";
import type { ImageMetadata } from "astro";
import { getCloudinaryUrl } from "./cloudinary";
import { socialLinks as defaultSocialLinks, strings } from "./strings";

const localAvatarAssets = import.meta.glob<{ default: ImageMetadata }>(
  "/src/assets/images/settings/*",
  { eager: true },
);

export type PostEntry = CollectionEntry<"posts">;

/**
 * Centralized published posts query (excludes drafts).
 */
export async function getPublishedPosts(): Promise<PostEntry[]> {
  const allPosts = await getCollection("posts");
  return allPosts
    .filter((post) => post.data.draft !== true)
    .sort((a, b) => {
      const dateA = new Date(a.data.publishedAt).getTime();
      const dateB = new Date(b.data.publishedAt).getTime();
      return dateB - dateA; // Newest first
    });
}

/**
 * Returns all unique tags and their post count from PUBLISHED posts only.
 */
export async function getAllTags(): Promise<{ name: string; count: number }[]> {
  const publishedPosts = await getPublishedPosts();
  const tagCounts = new Map<string, number>();

  for (const post of publishedPosts) {
    for (const tag of post.data.tags || []) {
      const normalizedTag = tag.trim().toLowerCase();
      if (normalizedTag) {
        tagCounts.set(normalizedTag, (tagCounts.get(normalizedTag) || 0) + 1);
      }
    }
  }

  return Array.from(tagCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Returns published posts filtered by a specific tag.
 */
export async function getPostsByTag(tag: string): Promise<PostEntry[]> {
  const publishedPosts = await getPublishedPosts();
  const normalizedSearch = tag.trim().toLowerCase();
  return publishedPosts.filter((post) =>
    (post.data.tags || []).some(
      (t) => t.trim().toLowerCase() === normalizedSearch,
    ),
  );
}

/**
 * Returns published posts filtered by language.
 */
export async function getPostsByLanguage(
  language: string,
): Promise<PostEntry[]> {
  const publishedPosts = await getPublishedPosts();
  return publishedPosts.filter((post) => post.data.language === language);
}

/**
 * Formats ISO date string to readable YYYY-MM-DD (useful for machine/compact dates)
 */
export function formatDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    return d.toISOString().split("T")[0];
  } catch {
    return dateString;
  }
}

/**
 * Formats ISO date string to editorial format (e.g. "Dec 7, 2026" or "December 7, 2026")
 */
export function formatDisplayDate(
  dateString: string,
  monthStyle: "short" | "long" = "short",
): string {
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: monthStyle,
      day: "numeric",
      timeZone: "UTC",
    });
  } catch {
    return dateString;
  }
}

/**
 * Estimates reading time from raw Markdown body text (200 wpm baseline)
 */
export function estimateReadingTime(body?: string): string {
  if (!body) return "1 min read";
  const text = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#*_`>\[\]()!-]/g, " ")
    .trim();
  const words = text ? text.split(/\s+/).length : 0;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

/**
 * Resolves cover image URL from either string or CloudImage object
 */
export function getCoverImageUrl(
  coverImage?: PostEntry["data"]["coverImage"],
): string | undefined {
  if (!coverImage) return undefined;
  if (typeof coverImage === "string") return coverImage;
  return coverImage.src || undefined;
}

/**
 * Loads site settings (avatar & social links) from Keystatic singleton with safe fallbacks.
 */
export async function getSiteSettings() {
  const entry = await getEntry("settings", "site");
  const data = entry?.data;
  const rawAvatar = getCoverImageUrl(data?.avatarImage ?? undefined);
  const avatarAsset =
    rawAvatar && localAvatarAssets[rawAvatar]
      ? localAvatarAssets[rawAvatar].default
      : undefined;
  const avatarUrl =
    !avatarAsset && rawAvatar ? getCloudinaryUrl(rawAvatar, 128) : undefined;
  const avatarAlt =
    typeof data?.avatarImage === "object" && data.avatarImage?.alt
      ? data.avatarImage.alt
      : "Aziz Nabil";

  const socialLinks = [
    {
      name: "Instagram",
      href: data?.instagramUrl || defaultSocialLinks[0].href,
    },
    { name: "GitHub", href: data?.githubUrl || defaultSocialLinks[1].href },
    { name: "LinkedIn", href: data?.linkedinUrl || defaultSocialLinks[2].href },
  ] as const;

  return {
    avatarAsset,
    avatarUrl,
    avatarAlt,
    heroEyebrow: data?.heroEyebrow || strings.siteEyebrow,
    heroTitle: data?.heroTitle || strings.siteHeroTitle,
    heroDescription: data?.heroDescription || strings.siteHeroDescription,
    socialLinks,
  };
}
