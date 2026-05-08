/** YouTube Data API v3 — requires API key with YouTube Data API v3 enabled. */
export async function fetchYoutubeSubscriberCount(apiKey: string, channelId: string): Promise<number | null> {
  if (!apiKey.trim() || !channelId.trim()) return null;
  const url = new URL("https://www.googleapis.com/youtube/v3/channels");
  url.searchParams.set("part", "statistics");
  url.searchParams.set("id", channelId);
  url.searchParams.set("key", apiKey);
  const res = await fetch(url.toString());
  if (!res.ok) return null;
  const data = (await res.json()) as { items?: Array<{ statistics?: { subscriberCount?: string } }> };
  const raw = data.items?.[0]?.statistics?.subscriberCount;
  if (raw == null) return null;
  const n = parseInt(String(raw), 10);
  return Number.isFinite(n) ? n : null;
}
