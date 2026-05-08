import { siteConfig } from "@/site.config";
import styles from "./Hero.module.css";

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <p className={styles.kicker}>A podcast</p>
      <h1 id="hero-title" className={styles.title}>
        {siteConfig.showTitle}
      </h1>
      <img
        src={"../../public/logo.png"}
        alt=""
        className={styles.logoImg}
        width={400}
        height={400}
        decoding="async"
      />
      <p className={styles.lead}>{siteConfig.tagline}</p>
      <div className={styles.ctas}>
        <a className={styles.primary} href={siteConfig.spotifyUrl}>
          Listen on Spotify
        </a>
        <a className={styles.secondary} href={siteConfig.youtubeChannelUrl}>
          Watch on YouTube
        </a>
        <a className={styles.secondary} href={siteConfig.discordInviteUrl}>
          Join Discord
        </a>
        <a className={styles.secondary} href={siteConfig.patreonUrl}>
          Support on Patreon
        </a>
      </div>
    </section>
  );
}
