import { config, fields, collection, singleton } from "@keystatic/core";

const githubRepo = (import.meta.env.PUBLIC_KEYSTATIC_GITHUB_REPO ||
  "aznbil/aziznabil") as `${string}/${string}`;

export default config({
  storage: import.meta.env.PROD
    ? {
        kind: "github",
        repo: githubRepo,
      }
    : {
        kind: "local",
      },
  collections: {
    posts: collection({
      label: "Posts",
      slugField: "title",
      path: "src/content/posts/*",
      entryLayout: "content",
      format: { contentField: "content" },
      schema: {
        title: fields.slug({ name: { label: "Title" } }),
        description: fields.text({
          label: "Description",
          validation: { length: { max: 160 } },
        }),
        publishedAt: fields.date({ label: "Published Date" }),
        updatedAt: fields.date({ label: "Updated Date" }),
        coverImage: fields.cloudImage({
          label: "Cover Image",
        }),
        tags: fields.array(fields.text({ label: "Tag" }), {
          label: "Tags",
          itemLabel: (props) => props.value,
        }),
        language: fields.select({
          label: "Language",
          options: [
            { label: "English", value: "en" },
            { label: "Indonesian", value: "id" },
            { label: "Japanese", value: "ja" },
            { label: "Dutch", value: "nl" },
            { label: "Spanish", value: "es" },
          ],
          defaultValue: "en",
        }),
        draft: fields.checkbox({
          label: "Draft",
          defaultValue: true,
        }),
        content: fields.markdoc({
          label: "Content",
          extension: "md",
          options: {
            image: {
              directory: "public/images/posts",
              publicPath: "/images/posts/",
            },
          },
        }),
      },
    }),
  },
  singletons: {
    about: singleton({
      label: "About Page",
      path: "src/content/pages/about",
      entryLayout: "content",
      format: { contentField: "content" },
      schema: {
        eyebrow: fields.text({
          label: "Eyebrow Label",
          defaultValue: "",
        }),
        title: fields.text({
          label: "Page Title",
          validation: { isRequired: true },
        }),
        techStack: fields.array(
          fields.object({
            label: fields.text({
              label: "Label",
              validation: { isRequired: true },
            }),
            value: fields.text({
              label: "Value",
              validation: { isRequired: true },
            }),
          }),
          {
            label: "Tech Stack Grid",
            itemLabel: (props) =>
              props.fields.label.value
                ? `${props.fields.label.value}: ${props.fields.value.value}`
                : "Tech item",
          },
        ),
        terminalLines: fields.array(
          fields.object({
            cmd: fields.text({
              label: "Command",
              validation: { isRequired: true },
            }),
            out: fields.text({
              label: "Output",
              validation: { isRequired: true },
            }),
          }),
          {
            label: "Terminal Animation Lines",
            itemLabel: (props) =>
              props.fields.cmd.value
                ? `$ ${props.fields.cmd.value}`
                : "Terminal line",
          },
        ),
        content: fields.markdoc({
          label: "Content",
          extension: "md",
          options: {
            image: {
              directory: "public/images/about",
              publicPath: "/images/about/",
            },
          },
        }),
      },
    }),
    siteSettings: singleton({
      label: "Site Settings",
      path: "src/content/settings/site",
      format: { data: "yaml" },
      schema: {
        avatarImage: fields.image({
          label: "Profile Avatar",
          description: "Upload your profile photo from your computer",
          directory: "src/assets/images/settings",
          publicPath: "/src/assets/images/settings/",
        }),
        heroEyebrow: fields.text({
          label: "Home Hero Eyebrow",
          defaultValue: "aziznabil · Personal Archive",
        }),
        heroTitle: fields.text({
          label: "Home Hero Title",
          defaultValue: "Notes on software, web engineering, and life.",
          validation: { isRequired: true },
        }),
        heroDescription: fields.text({
          label: "Home Hero Description",
          multiline: true,
          defaultValue:
            "I'm Aziz, exploring resilient systems, calm interfaces, and thoughtful craft. Writing slowly in English, Indonesian, and beyond.",
        }),
        instagramUrl: fields.text({
          label: "Instagram URL",
          defaultValue: "#",
        }),
        githubUrl: fields.text({
          label: "GitHub URL",
          defaultValue: "#",
        }),
        linkedinUrl: fields.text({
          label: "LinkedIn URL",
          defaultValue: "#",
        }),
      },
    }),
  },
});
