/** Turns a pasted share link (or a pasted embed code) into something that plays inside the page. */
export type Embed = {
  kind: "iframe" | "file" | "unknown";
  src: string;
  provider: string;
  hint?: string;
};

/** Pull the src out of a pasted <iframe …> block, so an embed code works as well as a link. */
function unwrapIframe(raw: string): string {
  const m = raw.match(/<iframe[^>]*\ssrc\s*=\s*["']([^"']+)["']/i);
  if (!m) return raw;
  return m[1]
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

export function toEmbed(raw: string | null | undefined): Embed | null {
  if (!raw) return null;
  const url = unwrapIframe(raw.trim());
  if (!url) return null;

  // ---- YouTube ----
  const yt =
    url.match(/[?&]v=([A-Za-z0-9_-]{6,})/) ||
    url.match(/youtu\.be\/([A-Za-z0-9_-]{6,})/) ||
    url.match(/youtube(?:-nocookie)?\.com\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{6,})/);
  if (yt) {
    const list = url.match(/[?&]list=([A-Za-z0-9_-]+)/);
    const extra = list ? `&list=${list[1]}` : "";
    return {
      kind: "iframe",
      src: `https://www.youtube.com/embed/${yt[1]}?rel=0&modestbranding=1${extra}`,
      provider: "YouTube",
    };
  }
  if (/youtube\.com\/playlist/.test(url)) {
    const list = url.match(/[?&]list=([A-Za-z0-9_-]+)/);
    if (list) {
      return {
        kind: "iframe",
        src: `https://www.youtube.com/embed/videoseries?list=${list[1]}`,
        provider: "YouTube",
      };
    }
  }

  // ---- Google Drive ----
  const drive =
    url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/) ||
    url.match(/drive\.google\.com\/open\?id=([A-Za-z0-9_-]+)/);
  if (drive) {
    return {
      kind: "iframe",
      src: `https://drive.google.com/file/d/${drive[1]}/preview`,
      provider: "Google Drive",
    };
  }

  // ---- Vimeo ----
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) {
    return { kind: "iframe", src: `https://player.vimeo.com/video/${vimeo[1]}`, provider: "Vimeo" };
  }

  // ---- Microsoft: SharePoint, Stream, Teams recordings, OneDrive ----
  const microsoft = /sharepoint\.com|stream\.microsoft\.com|onedrive\.live\.com|1drv\.ms/i.test(url);
  if (microsoft) {
    // The official embed endpoint - this is what SharePoint's "Embed" button gives you.
    if (/_layouts\/15\/embed\.aspx/i.test(url) || /\/embed\b/i.test(url)) {
      return { kind: "iframe", src: url, provider: "SharePoint" };
    }

    // A plain share link (…/:v:/g/personal/…). SharePoint refuses to render these
    // inside a frame, so send the student out to it rather than showing a blank box.
    return {
      kind: "unknown",
      src: url,
      provider: "SharePoint",
      hint:
        "SharePoint share links cannot play inside the page. In SharePoint or Stream, open the video, choose Share → Embed, and paste that embed code here instead — it will then play inline.",
    };
  }

  // ---- Direct video file ----
  if (/\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(url)) {
    return { kind: "file", src: url, provider: "Direct file" };
  }

  return { kind: "unknown", src: url, provider: "External link" };
}

export function providerOf(url: string | null | undefined): string {
  const e = toEmbed(url);
  return e ? e.provider : "";
}
