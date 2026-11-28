/**
 * Adds Cloudinary delivery transformations (size, crop, auto quality/format) to an image URL.
 * Non-Cloudinary URLs are returned untouched, so it is always safe to call.
 */
export function optimizedImage(url, { width, height } = {}) {
  if (!url || !url.includes("/upload/")) return url ?? null;
  const parts = ["c_fill", "q_auto", "f_auto"];
  if (width) parts.push(`w_${width}`);
  if (height) parts.push(`h_${height}`);
  return url.replace("/upload/", `/upload/${parts.join(",")}/`);
}

/**
 * srcset for a Cloudinary image at 0.5x, 1x and 2x of the requested size, so phones get a small file
 * and high-density screens a sharp one. Returns undefined for non-Cloudinary URLs or without a width.
 */
export function optimizedSrcSet(url, { width, height } = {}) {
  if (!url || !url.includes("/upload/") || !width) return undefined;
  return [0.5, 1, 2]
    .map((scale) => {
      const w = Math.round(width * scale);
      const h = height ? Math.round(height * scale) : undefined;
      return `${optimizedImage(url, { width: w, height: h })} ${w}w`;
    })
    .join(", ");
}

/** Two-letter initials for placeholder tiles. */
export function initials(name = "") {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}
