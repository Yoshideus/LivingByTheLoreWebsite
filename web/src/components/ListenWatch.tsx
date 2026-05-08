import { useEffect, useState } from "react";
import { siteConfig } from "@/site.config";
import { apiUrl } from "@/lib/api";
import { uploadsPlaylistId } from "@/lib/youtube";
import styles from "./ListenWatch.module.css";

type VideoItem = {
  id: string;
  title: string;
  link: string;
  published: string;
};

export function ListenWatch() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const playlistId = uploadsPlaylistId(siteConfig.youtubeChannelId);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(apiUrl("/youtube/recent"), { credentials: "include" });
        if (!res.ok) throw new Error("Could not load episodes");
        const data = (await res.json()) as { items?: VideoItem[] };
        if (!cancelled) setVideos(data.items ?? []);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Could not load episodes");
          setVideos([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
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
          Catch the show wherever fiction finds you — audio on Spotify, video on YouTube.
        </p>
      </div>

      <div className={styles.grid}>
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

        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>YouTube</h3>
          <div className={styles.embedWrap}>
            <iframe
              title="YouTube channel uploads"
              src={`https://www.youtube.com/embed/videoseries?list=${playlistId}`}
              width="100%"
              height="240"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
          <a
            className={styles.outLink}
            href={siteConfig.youtubeChannelUrl}
            target="_blank"
            rel="noreferrer noopener"
          >
            Open channel
          </a>

          <div className={styles.recent}>
            <h4 className={styles.recentTitle}>Recent uploads</h4>
            {loading && <p className={styles.muted}>Loading…</p>}
            {error && <p className={styles.error}>{error}</p>}
            {!loading && !error && videos.length === 0 && (
              <p className={styles.muted}>No episodes found yet — check your channel ID and API.</p>
            )}
            <ul className={styles.videoList}>
              {videos.map((v) => (
                <li key={v.id}>
                  <a href={v.link} target="_blank" rel="noreferrer noopener">
                    {v.title}
                  </a>
                  <span className={styles.date}>{formatDate(v.published)}</span>
                </li>
              ))}
            </ul>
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
