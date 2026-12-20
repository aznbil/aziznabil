export const strings = {
  siteTitle: "aziznabil",
  siteEyebrow: "aziznabil · Personal Archive",
  siteHeroTitle: "Notes on software, web engineering, and life.",
  siteHeroDescription:
    "I'm Aziz, exploring resilient systems, calm interfaces, and thoughtful craft. Writing slowly in English, Indonesian, and beyond.",
  siteTagline:
    "Personal blog by Aziz Nabil. Thoughts on software, engineering, and life.",
  posts: "Post",
  about: "About",
  privacy: "Privacy",
  readMore: "Read article",
  allPosts: "All posts",
  tags: "Tags",
  languages: "Languages",
  publishedOn: "Published",
  updatedOn: "Updated",
  noPostsFound: "No published posts yet.",
  commentSectionTitle: "Comments",
  commentPendingNotice: "Comments are moderated before appearing on the page.",
  leaveAComment: "Leave a Comment",
  submitComment: "Post Comment",
  nameLabel: "Name",
  emailLabel: "Email",
  emailHint: "Your email is kept private and never published.",
  bodyLabel: "Comment",
  commentSubmittedSuccess:
    "Thank you! Your comment has been submitted for moderation.",
} as const;

export const socialLinks = [
  { name: "Instagram", href: "#" },
  { name: "GitHub", href: "#" },
  { name: "LinkedIn", href: "#" },
] as const;

export type UIStrings = typeof strings;
