/**
 * Cloudinary image URL and responsive srcset helpers.
 */

const CLOUD_NAME = import.meta.env.PUBLIC_CLOUDINARY_CLOUD_NAME || "";

export interface ImageSource {
  src: string;
  alt?: string | null;
  width?: number | null;
  height?: number | null;
}

/**
 * Returns optimized Cloudinary URL for a given width
 */
export function getCloudinaryUrl(src: string, width?: number): string {
  if (!src) return "";

  // Local public asset path (e.g. /images/settings/avatar.png)
  if (src.startsWith("/")) {
    return src;
  }

  // If already a full external URL or no cloud name configured, return as-is
  if (src.startsWith("http://") || src.startsWith("https://")) {
    // If it's a Cloudinary URL and width is specified, inject width transformation
    if (src.includes("res.cloudinary.com") && width) {
      return src.replace(
        "/upload/",
        `/upload/w_${width},c_limit,f_auto,q_auto/`,
      );
    }
    return src;
  }

  // If it's a Cloudinary public ID
  if (CLOUD_NAME) {
    const transform = width
      ? `w_${width},c_limit,f_auto,q_auto`
      : "f_auto,q_auto";
    return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/${transform}/${src}`;
  }

  return src;
}

/**
 * Builds responsive srcset string (2-3 widths to conserve free-tier transforms)
 */
export function buildSrcSet(
  src: string,
  widths: number[] = [480, 800, 1200],
): string {
  if (!src) return "";
  return widths.map((w) => `${getCloudinaryUrl(src, w)} ${w}w`).join(", ");
}
