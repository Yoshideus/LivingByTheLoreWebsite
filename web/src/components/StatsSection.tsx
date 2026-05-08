import { useEffect, useState } from "react";
import { siteConfig } from "@/site.config";
import { apiUrl } from "@/lib/api";
import styles from "./StatsSection.module.css";

type MetricsResponse = {
  spotifyFollowers: number | null;
  appleAverageRating: number | null;
  appleUserRatingCount: number | null;
  appleTrackCount: number | null;
  appleCollectionViewUrl: string | null;
  spotifyConfigured?: boolean;
  youtubeSubscribers: number | null;
  youtubeSubsConfigured?: boolean;
};

function formatCount(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return "—";
  return n.toLocaleString();
}

function formatStars(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return "—";
  return n.toFixed(1);
}

export function StatsSection() {
  const [metrics, setMetrics] = useState<MetricsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const q = new URLSearchParams({
          search: siteConfig.applePodcastSearchTerm,
          showId: siteConfig.spotifyShowId,
          itunesId: siteConfig.appleItunesPodcastId
        });
        const res = await fetch(apiUrl(`/metrics/summary?${q.toString()}`), { credentials: "omit" });
        if (!res.ok) throw new Error("Could not load metrics");
        const data = (await res.json()) as MetricsResponse;
        if (!cancelled) setMetrics(data);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Could not load metrics");
          setMetrics(null);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const reviews = siteConfig.appleFeaturedReviews ?? [];
  const links = siteConfig.statsPlatformLinks;
  const manual = siteConfig.manualSocialStats;
  const appleLink =
    metrics?.appleCollectionViewUrl?.trim() || siteConfig.applePodcastsPageUrl?.trim() || null;

  const showSpotifyFollowers = metrics != null && metrics.spotifyFollowers != null;

  return (
    <section id="stats" className={styles.section} aria-labelledby="stats-heading">
      <div className={styles.inner}>
        <h2 id="stats-heading" className={styles.title}>
          Lore by the numbers
        </h2>
        <p className={styles.blurb}>
          Apple ratings and catalog counts come from Apple&apos;s iTunes Lookup API. Spotify show{" "}
          <strong>follower count</strong> comes from the Spotify Web API when credentials are set (Spotify does not
          expose podcast star ratings like Apple in that API). YouTube subscriber count uses the YouTube Data API when{" "}
          <code>YOUTUBE_API_KEY</code> is set on the server. Instagram and TikTok follower totals have no stable public
          API here - paste counts into <code>manualSocialStats</code> in <code>site.config.ts</code> when you want them
          shown. Five-star review <strong>quotes</strong> are curated in config (Apple does not ship review bodies in
          Lookup).
        </p>

        {error ? <p className={styles.error}>{error}</p> : null}

        <div className={styles.statGrid}>
          {showSpotifyFollowers ? (
            <article className={styles.statCard}>
              <h3 className={styles.statLabel}>Spotify follows</h3>
              <p className={styles.statValue}>{formatCount(metrics.spotifyFollowers)}</p>
              {links.spotify ? (
                <a className={styles.statLink} href={links.spotify} target="_blank" rel="noreferrer noopener">
                  Show on Spotify
                </a>
              ) : null}
            </article>
          ) : null}

          <article className={styles.statCard}>
            <h3 className={styles.statLabel}>Apple Podcasts rating</h3>
            <p className={styles.statValue}>
              {formatStars(metrics?.appleAverageRating)}
              <span className={styles.stars} aria-hidden>
                {" "}
                ★
              </span>
            </p>
            <p className={styles.statSub}>{formatCount(metrics?.appleUserRatingCount)} reviews (catalog)</p>
            {appleLink ? (
              <a className={styles.statLink} href={appleLink} target="_blank" rel="noreferrer noopener">
                Open on Apple Podcasts
              </a>
            ) : links.applePodcasts ? (
              <a className={styles.statLink} href={links.applePodcasts} target="_blank" rel="noreferrer noopener">
                Apple Podcasts page
              </a>
            ) : null}
          </article>

          <article className={styles.statCard}>
            <h3 className={styles.statLabel}>Episodes in Apple catalog</h3>
            <p className={styles.statValue}>{formatCount(metrics?.appleTrackCount)}</p>
          </article>

          <article className={styles.statCard}>
            <h3 className={styles.statLabel}>YouTube subscribers</h3>
            <p className={styles.statValue}>{formatCount(metrics?.youtubeSubscribers)}</p>
            {!metrics?.youtubeSubsConfigured ? (
              <p className={styles.statHint}>
                Set <code>YOUTUBE_API_KEY</code> on the API (Google Cloud, YouTube Data v3 enabled) to load this
                number.
              </p>
            ) : metrics.youtubeSubscribers == null ? (
              <p className={styles.statHint}>API returned no subscriber count for this channel id.</p>
            ) : null}
            {links.youtube ? (
              <a className={styles.statLink} href={links.youtube} target="_blank" rel="noreferrer noopener">
                Channel on YouTube
              </a>
            ) : null}
          </article>

          {manual.instagramFollowers != null ? (
            <article className={styles.statCard}>
              <h3 className={styles.statLabel}>Instagram followers</h3>
              <p className={styles.statValue}>{formatCount(manual.instagramFollowers)}</p>
              {links.instagram ? (
                <a className={styles.statLink} href={links.instagram} target="_blank" rel="noreferrer noopener">
                  Profile on Instagram
                </a>
              ) : null}
            </article>
          ) : null}

          {manual.tikTokFollowers != null ? (
            <article className={styles.statCard}>
              <h3 className={styles.statLabel}>TikTok followers</h3>
              <p className={styles.statValue}>{formatCount(manual.tikTokFollowers)}</p>
              {links.tiktok ? (
                <a className={styles.statLink} href={links.tiktok} target="_blank" rel="noreferrer noopener">
                  Profile on TikTok
                </a>
              ) : null}
            </article>
          ) : null}
        </div>

        {!metrics ? null : metrics.spotifyConfigured && !showSpotifyFollowers ? (
          <p className={styles.statHint} style={{ textAlign: "center", marginBottom: "1.25rem" }}>
            Spotify follower count is not shown when the API does not return a number. Episodes still load with{" "}
            <code>SPOTIFY_CLIENT_ID</code> / <code>SPOTIFY_CLIENT_SECRET</code> / <code>SPOTIFY_SHOW_ID</code>.
          </p>
        ) : null}

        {reviews.length > 0 ? (
          <div className={styles.reviewsBlock}>
            <h3 className={styles.reviewsTitle}>Five-star voices</h3>
            <ul className={styles.reviewList}>
              {reviews.map((r) => (
                <li key={r.author + r.text.slice(0, 24)} className={styles.reviewCard}>
                  <div className={styles.starsRow} aria-label="5 out of 5 stars">
                    {"★★★★★"}
                  </div>
                  <blockquote className={styles.quote}>{r.text}</blockquote>
                  <p className={styles.attribution}>- {r.author}</p>
                </li>
              ))}
            </ul>
            <p className={styles.reviewsFoot}>
              Paste quotes you copy from{" "}
              <a href={siteConfig.applePodcastsPageUrl} target="_blank" rel="noreferrer noopener">
                Apple Podcasts reviews
              </a>{" "}
              into <code>appleFeaturedReviews</code> in <code>site.config.ts</code>.
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
