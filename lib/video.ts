/** Turns a pasted share link into something that plays inside the page. */
export type Embed = { kind: "iframe" | "file" | "unknown"; src: string; provider: string };

export function toEmbed(raw: string | null | undefined): Embed | null {
  if (!raw) return null;
  const url = raw.trim();
  if (!url) return null;

  // YouTube: watch, youtu.be, shorts, live, already-embedded
  const yt =
    url.match(/[?&]v=([A-Za-z0-9_-]{6,})/) ||
    url.match(/youtu\.be\/([A-Za-z0-9_-]{6,})/) ||
    url.match(/youtube\.com\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{6,})/);
  if (yt) {
    const list = url.match(/[?&]list=([A-Za-z0-9_-]+)/);
    const extra = list ? `&list=${list[1]}` : "";
    return { kind: "iframe", src: `https://www.youtube.com/embed/${yt[1]}?rel=0&modestbranding=1${extra}`, provider: "YouTube" };
  }
  if (/youtube\.com\/playlist/.test(url)) {
    const list = url.match(/[?&]list=([A-Za-z0-9_-]+)/);
    if (list) return { kind: "iframe", src: `https://www.youtube.com/embed/videoseries?list=${list[1]}`, provider: "YouTube" };
  }

  // Google Drive
  const drive = url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/) || url.match(/drive\.google\.com\/open\?id=([A-Za-z0-9_-]+)/);
  if (drive) return { kind: "iframe", src: `https://drive.google.com/file/d/${drive[1]}/preview`, provider: "Google Drive" };

  // Vimeo
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return { kind: "iframe", src: `https://player.vimeo.com/video/${vimeo[1]}`, provider: "Vimeo" };

  // Direct video file
  if (/\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(url)) return { kind: "file", src: url, provider: "Direct file" };

  // OneDrive / SharePoint embed links already contain the player
  if (/(onedrive\.live\.com|sharepoint\.com).*embed/i.test(url)) return { kind: "iframe", src: url, provider: "OneDrive" };

  return { kind: "unknown", src: url, provider: "External link" };
}

export function providerOf(url: string | null | undefined): string {
  const e = toEmbed(url);
  return e ? e.provider : "";
}
