export type SpotifyEpisodeOut = {
  title: string;
  url: string;
  dateLabel: string;
};

async function fetchClientToken(clientId: string, clientSecret: string): Promise<string> {
  const res = await fetch("https://accounts.spotify.com/api/v1/token", {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`
    },
    body: new URLSearchParams({ grant_type: "client_credentials" })
  });
  if (!res.ok) {
    throw new Error("Spotify token request failed");
  }
  const body = (await res.json()) as { access_token?: string };
  if (!body.access_token) throw new Error("Spotify token missing");
  return body.access_token;
}

export async function fetchSpotifyRecentEpisodes(
  clientId: string,
  clientSecret: string,
  showId: string,
  limit = 10
): Promise<SpotifyEpisodeOut[]> {
  const token = await fetchClientToken(clientId, clientSecret);
  const res = await fetch(
    `https://api.spotify.com/v1/shows/${encodeURIComponent(showId)}/episodes?limit=${limit}&market=US`,
    { headers: { authorization: `Bearer ${token}` } }
  );
  if (!res.ok) {
    throw new Error("Spotify episodes request failed");
  }
  const body = (await res.json()) as {
    items: Array<{ name: string; external_urls?: { spotify?: string }; release_date?: string }>;
  };
  return (body.items ?? []).map((e) => ({
    title: e.name,
    url: e.external_urls?.spotify ?? `https://open.spotify.com/show/${showId}`,
    dateLabel: e.release_date ?? ""
  }));
}

export async function fetchSpotifyShowFollowers(
  clientId: string,
  clientSecret: string,
  showId: string
): Promise<number | null> {
  const token = await fetchClientToken(clientId, clientSecret);
  const res = await fetch(`https://api.spotify.com/v1/shows/${encodeURIComponent(showId)}?market=US`, {
    headers: { authorization: `Bearer ${token}` }
  });
  if (!res.ok) return null;
  const body = (await res.json()) as { followers?: { total?: number } };
  const n = body.followers?.total;
  return typeof n === "number" ? n : null;
}
