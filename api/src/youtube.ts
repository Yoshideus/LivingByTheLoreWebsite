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

export async function fetchRecentYoutubeVideos(channelId: string, limit = 6): Promise<VideoItem[]> {
  const url = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Could not fetch YouTube RSS feed");
  }
  const xml = await res.text();
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) ?? [];
  return entries.slice(0, limit).map((entry) => {
    const id = matchTag(entry, "yt:videoId");
    const title = decodeEntities(matchTag(entry, "title"));
    const linkHit = entry.match(/<link[^>]*href="([^"]+)"/i);
    const published = matchTag(entry, "published");
    return {
      id,
      title,
      link: linkHit?.[1] ?? `https://www.youtube.com/watch?v=${id}`,
      published
    };
  });
}
