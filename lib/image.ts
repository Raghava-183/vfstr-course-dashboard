/**
 * Turns a pasted share link into something an <img> tag can actually load.
 * A Google Drive "view" link serves an HTML page, not the picture, so it is
 * rewritten to Drive's direct image endpoint.
 */
export function toImageSrc(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const url = raw.trim();
  if (!url) return null;

  const drive =
    url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/) ||
    url.match(/drive\.google\.com\/(?:uc|open)\?(?:export=\w+&)?id=([A-Za-z0-9_-]+)/) ||
    url.match(/drive\.google\.com\/thumbnail\?id=([A-Za-z0-9_-]+)/);
  if (drive) return `https://drive.google.com/thumbnail?id=${drive[1]}&sz=w1600`;

  return url;
}

/** True when the link is a PDF rather than a picture. */
export function isPdf(raw: string | null | undefined): boolean {
  return Boolean(raw && /\.pdf(\?|#|$)/i.test(raw.trim()));
}
