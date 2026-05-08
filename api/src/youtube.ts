export type VideoItem = {
  id: string;
  title: string;
  link: string;
  published: string;
};

function decodeEntities(text: string): string {
  return text
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", "\"")
    .replaceAll("&#39;", "'");
}

function matchTag(entry: string, tag: string): string {
  const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const hit = entry.match(regex);
  return hit?.[1]?.trim() ?? "";
}

/** YouTube Atom may include `<yt:duration seconds="123"/>` inside an entry. */
function parseDurationSeconds(entry: string): number | null {
  const yt = entry.match(/<yt:duration[^>]*\bseconds="(\d+)"/i);
  if (yt?.[1]) return Number.parseInt(yt[1], 10);
  const yt2 = entry.match(/<yt:duration[^>]*\bseconds='(\d+)'/i);
  if (yt2?.[1]) return Number.parseInt(yt2[1], 10);
  const media = entry.match(/\bduration=['"](\d+)['"]/i);
  if (media?.[1]) return Number.parseInt(media[1], 10);
  return null;
}

/**
 * RSS has no official Shorts flag. Exclude:
 * - `/shorts/` in the entry link
 * - `#shorts` in the title (common YouTube pattern)
 * - Very short uploads (≤75s) — almost always Shorts; full episodes are rarely this short.
 */
function looksLikeYoutubeShort(entry: string, title: string, link: string, durationSec: number | null): boolean {
  if (/\/shorts\//i.test(link) || /\/shorts\//i.test(entry)) return true;
  if (/#\s*shorts\b/i.test(title)) return true;
  if (durationSec !== null && durationSec > 0 && durationSec <= 75) return true;
  return false;
}

function parseEntry(entry: string): VideoItem | null {
  const id = matchTag(entry, "yt:videoId");
  if (!id) return null;
  const title = decodeEntities(matchTag(entry, "title"));
  const linkHit = entry.match(/<link[^>]*href="([^"]+)"/i);
  const published = matchTag(entry, "published");
  const link = linkHit?.[1] ?? `https://www.youtube.com/watch?v=${id}`;
  const durationSec = parseDurationSeconds(entry);
  if (looksLikeYoutubeShort(entry, title, link, durationSec)) return null;
  return { id, title, link, published };
}

/** Pull more feed entries, filter Shorts, then take up to `limit`. */
export async function fetchRecentYoutubeVideos(channelId: string, limit = 8): Promise<VideoItem[]> {
  const url = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Could not fetch YouTube RSS feed");
  }
  const xml = await res.text();
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) ?? [];
  const out: VideoItem[] = [];
  for (const entry of entries) {
    const item = parseEntry(entry);
    if (item) out.push(item);
    if (out.length >= limit) break;
  }
  return out;
}
