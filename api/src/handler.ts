import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from "aws-lambda";
import { getEnv } from "./env.js";
import { discordAuthUrl, exchangeCodeForUser } from "./discord.js";
import { fetchRecentYoutubeVideos } from "./youtube.js";
import { fetchSpotifyRecentEpisodes, fetchSpotifyShowFollowers } from "./spotify.js";
import { fetchApplePodcastMetrics, fetchApplePodcastMetricsByItunesId } from "./metrics.js";
import { fetchYoutubeSubscriberCount } from "./youtubeChannelStats.js";
import { clearSessionCookie, buildSessionCookie, createSessionToken, verifySessionToken } from "./session.js";
import { getCookie, json, parseJsonBody, redirect } from "./http.js";
import { suggestionStore } from "./suggestions.js";

const env = getEnv();
const store = suggestionStore({ region: env.DDB_REGION, tableName: env.DDB_TABLE_SUGGESTIONS });

type SuggestBody = { text?: unknown };

export async function handler(event: APIGatewayProxyEventV2): Promise<APIGatewayProxyStructuredResultV2> {
  try {
    const rawPath = event.rawPath || "/";
    const path = rawPath.startsWith("/api/") ? rawPath.slice(4) : rawPath === "/api" ? "/" : rawPath;
    const method = event.requestContext.http.method;

    if (method === "GET" && path === "/health") {
      return json(200, { message: "ok" });
    }
    if (method === "GET" && path === "/youtube/recent") {
      const items = await fetchRecentYoutubeVideos(env.YOUTUBE_CHANNEL_ID, 8);
      return json(200, { items });
    }
    if (method === "GET" && path === "/spotify/recent-episodes") {
      const showId =
        event.queryStringParameters?.showId?.trim() || process.env.SPOTIFY_SHOW_ID?.trim() || "";
      const clientId = process.env.SPOTIFY_CLIENT_ID?.trim() || "";
      const clientSecret = process.env.SPOTIFY_CLIENT_SECRET?.trim() || "";
      if (!clientId || !clientSecret || !showId) {
        return json(200, { items: [], configured: false });
      }
      try {
        const items = await fetchSpotifyRecentEpisodes(clientId, clientSecret, showId, 15);
        return json(200, { items, configured: true });
      } catch {
        return json(200, { items: [], configured: true, error: "Could not load Spotify episodes" });
      }
    }
    if (method === "GET" && path === "/metrics/summary") {
      const searchTerm =
        event.queryStringParameters?.search?.trim() ||
        process.env.APPLE_PODCAST_SEARCH_TERM?.trim() ||
        "Living By The Lore";
      const itunesId =
        event.queryStringParameters?.itunesId?.trim() || process.env.APPLE_PODCAST_ITUNES_ID?.trim() || "";
      const showId =
        event.queryStringParameters?.showId?.trim() || process.env.SPOTIFY_SHOW_ID?.trim() || "";
      const clientId = process.env.SPOTIFY_CLIENT_ID?.trim() || "";
      const clientSecret = process.env.SPOTIFY_CLIENT_SECRET?.trim() || "";

      let spotifyFollowers: number | null = null;
      if (clientId && clientSecret && showId) {
        try {
          spotifyFollowers = await fetchSpotifyShowFollowers(clientId, clientSecret, showId);
        } catch {
          spotifyFollowers = null;
        }
      }

      let appleAverageRating: number | null = null;
      let appleUserRatingCount: number | null = null;
      let appleTrackCount: number | null = null;
      let appleCollectionViewUrl: string | null = null;
      try {
        const apple = itunesId
          ? await fetchApplePodcastMetricsByItunesId(itunesId)
          : await fetchApplePodcastMetrics(searchTerm);
        appleAverageRating = apple.averageUserRating;
        appleUserRatingCount = apple.userRatingCount;
        appleTrackCount = apple.trackCount;
        appleCollectionViewUrl = apple.collectionViewUrl;
      } catch {
        /* leave nulls */
      }

      let youtubeSubscribers: number | null = null;
      const youtubeApiKey = process.env.YOUTUBE_API_KEY?.trim() || "";
      const channelId = env.YOUTUBE_CHANNEL_ID?.trim() || "";
      if (youtubeApiKey && channelId && !channelId.startsWith("PLACEHOLDER")) {
        try {
          youtubeSubscribers = await fetchYoutubeSubscriberCount(youtubeApiKey, channelId);
        } catch {
          youtubeSubscribers = null;
        }
      }

      return json(200, {
        spotifyFollowers,
        appleAverageRating,
        appleUserRatingCount,
        appleTrackCount,
        appleCollectionViewUrl,
        spotifyConfigured: Boolean(clientId && clientSecret && showId),
        youtubeSubscribers,
        youtubeSubsConfigured: Boolean(youtubeApiKey && channelId && !channelId.startsWith("PLACEHOLDER"))
      });
    }
    if (method === "GET" && path === "/auth/discord") {
      return redirect(
        discordAuthUrl({
          clientId: env.DISCORD_CLIENT_ID,
          redirectUri: env.DISCORD_REDIRECT_URI,
          apiBaseUrl: env.API_BASE_URL
        })
      );
    }
    if (method === "GET" && path === "/auth/discord/callback") {
      const code = event.queryStringParameters?.code;
      if (!code) {
        return redirect(`${env.APP_URL}/suggest?error=missing_code`);
      }
      const profile = await exchangeCodeForUser({
        code,
        clientId: env.DISCORD_CLIENT_ID,
        clientSecret: env.DISCORD_CLIENT_SECRET,
        redirectUri: env.DISCORD_REDIRECT_URI
      });
      const token = createSessionToken(
        {
          discord_user_id: profile.id,
          username: profile.global_name || profile.username,
          iat: Date.now()
        },
        env.SESSION_SECRET
      );
      return redirect(`${env.APP_URL}/suggest`, buildSessionCookie(token, env.COOKIE_SECURE));
    }
    if (method === "GET" && path === "/logout") {
      return redirect(`${env.APP_URL}/suggest`, clearSessionCookie(env.COOKIE_SECURE));
    }
    if (method === "GET" && path === "/me") {
      const token = getCookie(event, "lore_session");
      if (!token) return json(401, { error: "Not signed in" });
      const session = verifySessionToken(token, env.SESSION_SECRET);
      if (!session) return json(401, { error: "Session invalid" });
      return json(200, {
        discord_user_id: session.discord_user_id,
        username: session.username
      });
    }
    if (method === "POST" && path === "/suggestions") {
      const token = getCookie(event, "lore_session");
      if (!token) return json(401, { error: "Please sign in with Discord first" });
      const session = verifySessionToken(token, env.SESSION_SECRET);
      if (!session) return json(401, { error: "Session invalid or expired" });
      const body = parseJsonBody<SuggestBody>(event);
      const rawText = typeof body?.text === "string" ? body.text.trim() : "";
      if (rawText.length < 8) return json(400, { error: "Suggestion must be at least 8 characters" });
      if (rawText.length > 4000) return json(400, { error: "Suggestion cannot exceed 4000 characters" });

      const now = new Date().toISOString();
      if (env.ALLOW_SUGGESTION_UPDATE) {
        await store.upsertEditable({
          discord_user_id: session.discord_user_id,
          username: session.username,
          text: rawText,
          updated_at: now,
          now
        });
        return json(200, { message: "Saved. Your one suggestion has been created or updated." });
      }

      try {
        await store.createStrict({
          discord_user_id: session.discord_user_id,
          username: session.username,
          text: rawText,
          created_at: now,
          updated_at: now
        });
        return json(201, { message: "Saved. Thanks for your suggestion." });
      } catch {
        return json(409, { error: "You have already submitted a suggestion." });
      }
    }
    if (method === "GET" && path === "/suggestions/me") {
      const token = getCookie(event, "lore_session");
      if (!token) return json(401, { error: "Please sign in with Discord first" });
      const session = verifySessionToken(token, env.SESSION_SECRET);
      if (!session) return json(401, { error: "Session invalid or expired" });
      const item = await store.getByUser(session.discord_user_id);
      return json(200, { suggestion: item });
    }

    return json(404, { error: "Not found" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return json(500, { error: message });
  }
}
