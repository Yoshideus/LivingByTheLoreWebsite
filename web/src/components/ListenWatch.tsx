import { useEffect, useState } from "react";
import { siteConfig } from "@/site.config";
import { apiUrl } from "@/lib/api";
import styles from "./ListenWatch.module.css";

type VideoItem = {
  id: string;
  title: string;
  link: string;
  published: string;
};

type SpotifyEp = {
  title: string;
  url: string;
  dateLabel?: string;
};

function SpotifyEpisodeList({ episodes, loading }: { episodes: SpotifyEp[]; loading: boolean }) {
  if (loading) {
    return <p className={styles.listHint}>Loading Spotify episodes…</p>;
  }
  if (episodes.length === 0) {
    return (
      <p className={styles.listHint}>
        Episodes load from the API when the Lambda has <code>SPOTIFY_CLIENT_ID</code>, <code>SPOTIFY_CLIENT_SECRET</code>
        , and <code>SPOTIFY_SHOW_ID</code> (see README). Otherwise add fallbacks to <code>spotifyEpisodes</code> in{" "}
        <code>site.config.ts</code>.
      </p>
    );
  }
  return (
    <ul className={styles.episodeList}>
      {episodes.map((ep) => (
        <li key={ep.url + ep.title} className={styles.episodeRow}>
          <div className={styles.episodeText}>
            <span className={styles.episodeTitle}>{ep.title}</span>
            {ep.dateLabel ? <span className={styles.episodeDate}>{ep.dateLabel}</span> : null}
          </div>
          <a className={styles.btnSpotify} href={ep.url} target="_blank" rel="noreferrer noopener">
            Open
          </a>
        </li>
      ))}
    </ul>
  );
}

function YoutubeEpisodeList({ videos }: { videos: VideoItem[] }) {
  return (
    <ul className={styles.episodeList}>
      {videos.map((v) => (
        <li key={v.id} className={styles.episodeRow}>
          <div className={styles.episodeText}>
            <span className={styles.episodeTitle}>{v.title}</span>
            <span className={styles.episodeDate}>{formatDate(v.published)}</span>
          </div>
          <a className={styles.btnYoutube} href={v.link} target="_blank" rel="noreferrer noopener">
            Watch
          </a>
        </li>
      ))}
    </ul>
  );
}

export function ListenWatch() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [featuredVideoId, setFeaturedVideoId] = useState<string | null>(null);

  const [spotifyEpisodes, setSpotifyEpisodes] = useState<SpotifyEp[]>(siteConfig.spotifyEpisodes ?? []);
  const [spotifyLoading, setSpotifyLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(apiUrl("/youtube/recent"), { credentials: "include" });
        if (!res.ok) throw new Error("Could not load episodes");
        const data = (await res.json()) as { items?: VideoItem[] };
        const list = data.items ?? [];
        if (!cancelled) {
          setVideos(list);
          const firstId = list[0]?.id?.trim();
          setFeaturedVideoId(firstId && firstId.length > 0 ? firstId : null);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Could not load episodes");
          setVideos([]);
          setFeaturedVideoId(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const q = new URLSearchParams({ showId: siteConfig.spotifyShowId });
        const res = await fetch(apiUrl(`/spotify/recent-episodes?${q.toString()}`), { credentials: "omit" });
        if (!res.ok) throw new Error("bad");
        const data = (await res.json()) as { items?: Array<{ title: string; url: string; dateLabel: string }> };
        const raw = data.items ?? [];
        const mapped = raw.map((e) => ({
          title: e.title,
          url: e.url,
          dateLabel: formatSpotifyDate(e.dateLabel)
        }));
        if (!cancelled) {
          if (mapped.length > 0) setSpotifyEpisodes(mapped);
          else setSpotifyEpisodes(siteConfig.spotifyEpisodes ?? []);
        }
      } catch {
        if (!cancelled) setSpotifyEpisodes(siteConfig.spotifyEpisodes ?? []);
      } finally {
        if (!cancelled) setSpotifyLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section id="listen" className={styles.section} aria-labelledby="listen-heading">
      <div className={styles.sectionHead}>
        <h2 id="listen-heading" className={styles.title}>
          Listen &amp; watch
        </h2>
        <p className={styles.blurb}>
          Catch the show wherever fiction finds you — audio on Spotify, video on YouTube. YouTube skips Shorts where
          we can detect them; Spotify recent episodes load from your show via the API when credentials are set.
        </p>
      </div>

      {error ? <p className={styles.error}>{error}</p> : null}

      <div className={styles.listenGrid}>
        <div className={styles.listenCol}>
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Spotify</h3>
            <div className={styles.embedWrap}>
              <iframe
                title="Spotify podcast embed"
                src={`https://open.spotify.com/embed/show/${siteConfig.spotifyShowId}`}
                width="100%"
                height="352"
                loading="lazy"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              />
            </div>
            <a className={styles.outLink} href={siteConfig.spotifyUrl} target="_blank" rel="noreferrer noopener">
              Open in Spotify
            </a>
          </div>

          <div className={styles.listBlock}>
            <h4 className={styles.recentTitle}>Recent on Spotify</h4>
            <SpotifyEpisodeList episodes={spotifyEpisodes} loading={spotifyLoading} />
          </div>
        </div>

        <div className={styles.listenCol}>
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>YouTube</h3>
            <div className={styles.embedWrap}>
              {loading && (
                <div className={styles.embedPlaceholder} role="status">
                  Loading player…
                </div>
              )}
              {!loading && featuredVideoId && (
                <iframe
                  title="Latest episode on YouTube"
                  src={`https://www.youtube.com/embed/${featuredVideoId}?rel=0`}
                  width="100%"
                  height="352"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              )}
              {!loading && !featuredVideoId && (
                <div className={styles.embedPlaceholder}>
                  <p className={styles.embedFallbackText}>
                    Could not load the embedded player here.{" "}
                    <a href={siteConfig.youtubeChannelUrl} target="_blank" rel="noreferrer noopener">
                      Open the channel on YouTube
                    </a>{" "}
                    or check that the site can reach <code>/api/youtube/recent</code>.
                  </p>
                </div>
              )}
            </div>
            <a className={styles.outLink} href={siteConfig.youtubeChannelUrl} target="_blank" rel="noreferrer noopener">
              Open channel
            </a>
          </div>

          <div className={styles.listBlock}>
            <h4 className={styles.recentTitle}>Recent on YouTube</h4>
            {loading && <p className={styles.listHint}>Loading episodes…</p>}
            {!loading && !error && videos.length === 0 && (
              <p className={styles.listHint}>No full episodes found yet — check your channel ID and API.</p>
            )}
            {!loading && videos.length > 0 ? <YoutubeEpisodeList videos={videos} /> : null}
          </div>
        </div>
      </div>
    </section>
  );
}

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

function formatSpotifyDate(raw: string): string {
  if (!raw || raw === "—") return raw;
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    try {
      const d = new Date(`${raw}T12:00:00Z`);
      return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
    } catch {
      return raw;
    }
  }
  return raw;
}
