export type ApplePodcastMetrics = {
  averageUserRating: number | null;
  userRatingCount: number | null;
  trackCount: number | null;
  collectionViewUrl: string | null;
};

/** iTunes Search API — no auth. */
export async function fetchApplePodcastMetrics(searchTerm: string): Promise<ApplePodcastMetrics> {
  const empty: ApplePodcastMetrics = {
    averageUserRating: null,
    userRatingCount: null,
    trackCount: null,
    collectionViewUrl: null
  };
  if (!searchTerm.trim()) return empty;

  const searchUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(searchTerm)}&media=podcast&limit=5`;
  const searchRes = await fetch(searchUrl);
  if (!searchRes.ok) return empty;
  const searchJson = (await searchRes.json()) as { results?: Array<{ collectionId?: number }> };
  const collectionId = searchJson.results?.[0]?.collectionId;
  if (!collectionId) return empty;

  const lookupUrl = `https://itunes.apple.com/lookup?id=${collectionId}`;
  const lookupRes = await fetch(lookupUrl);
  if (!lookupRes.ok) return empty;
  const lookupJson = (await lookupRes.json()) as {
    results?: Array<{
      averageUserRating?: number;
      userRatingCount?: number;
      trackCount?: number;
      collectionViewUrl?: string;
    }>;
  };
  const results = lookupJson.results ?? [];
  const rated = results.find((r) => typeof r.averageUserRating === "number");
  const d = rated ?? results[0];
  if (!d) return empty;

  return {
    averageUserRating: typeof d.averageUserRating === "number" ? d.averageUserRating : null,
    userRatingCount: typeof d.userRatingCount === "number" ? d.userRatingCount : null,
    trackCount: typeof d.trackCount === "number" ? d.trackCount : null,
    collectionViewUrl: typeof d.collectionViewUrl === "string" ? d.collectionViewUrl : null
  };
}

/** iTunes Lookup by Apple Podcasts / iTunes id (digits from the podcast URL). */
export async function fetchApplePodcastMetricsByItunesId(itunesId: string): Promise<ApplePodcastMetrics> {
  const empty: ApplePodcastMetrics = {
    averageUserRating: null,
    userRatingCount: null,
    trackCount: null,
    collectionViewUrl: null
  };
  const id = itunesId.trim();
  if (!/^\d+$/.test(id)) return empty;

  const lookupUrl = `https://itunes.apple.com/lookup?id=${encodeURIComponent(id)}`;
  const lookupRes = await fetch(lookupUrl);
  if (!lookupRes.ok) return empty;
  const lookupJson = (await lookupRes.json()) as {
    results?: Array<{
      averageUserRating?: number;
      userRatingCount?: number;
      trackCount?: number;
      collectionViewUrl?: string;
    }>;
  };
  const results = lookupJson.results ?? [];
  const rated = results.find((r) => typeof r.averageUserRating === "number");
  const d = rated ?? results[0];
  if (!d) return empty;

  return {
    averageUserRating: typeof d.averageUserRating === "number" ? d.averageUserRating : null,
    userRatingCount: typeof d.userRatingCount === "number" ? d.userRatingCount : null,
    trackCount: typeof d.trackCount === "number" ? d.trackCount : null,
    collectionViewUrl: typeof d.collectionViewUrl === "string" ? d.collectionViewUrl : null
  };
}
