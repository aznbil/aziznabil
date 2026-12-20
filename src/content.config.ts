import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const dateField = z.union([
  z.string(),
  z.date().transform((d) => d.toISOString().split("T")[0]),
]);

const posts = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/posts" }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().max(160),
    publishedAt: dateField, // ISO-8601 date string (YAML dates may parse as Date)
    updatedAt: dateField.optional(),
    coverImage: z
      .union([
        z.string(),
        z.object({
          src: z.string().optional(),
          alt: z.string().optional().nullable(),
          height: z.number().optional().nullable(),
          width: z.number().optional().nullable(),
        }),
      ])
      .optional(),
    tags: z.array(z.string()).default([]),
    language: z.enum(["en", "id", "ja", "nl", "es"]),
    draft: z.boolean().default(true),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/pages" }),
  schema: z.object({
    eyebrow: z.string().optional().default(""),
    title: z.string().min(1),
    techStack: z
      .array(
        z.object({
          label: z.string().min(1),
          value: z.string().min(1),
        }),
      )
      .default([]),
    terminalLines: z
      .array(
        z.object({
          cmd: z.string().min(1),
          out: z.string().min(1),
        }),
      )
      .default([]),
  }),
});

const settings = defineCollection({
  loader: glob({ pattern: "**/*.yaml", base: "./src/content/settings" }),
  schema: z.object({
    avatarImage: z
      .union([
        z.string(),
        z.object({
          src: z.string().optional(),
          alt: z.string().optional().nullable(),
          height: z.number().optional().nullable(),
          width: z.number().optional().nullable(),
        }),
      ])
      .nullable()
      .optional(),
    heroEyebrow: z.string().default("aziznabil · Personal Archive"),
    heroTitle: z
      .string()
      .default("Notes on software, web engineering, and life."),
    heroDescription: z
      .string()
      .default(
        "I'm Aziz, exploring resilient systems, calm interfaces, and thoughtful craft. Writing slowly in English, Indonesian, and beyond.",
      ),
    instagramUrl: z.string().default("#"),
    githubUrl: z.string().default("#"),
    linkedinUrl: z.string().default("#"),
  }),
});

export const collections = { posts, pages, settings };
