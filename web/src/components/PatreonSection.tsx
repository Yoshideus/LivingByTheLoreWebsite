import { siteConfig } from "@/site.config";
import styles from "./PatreonSection.module.css";

export function PatreonSection() {
  const slug = patreonSlug(siteConfig.patreonUrl);

  return (
    <section id="support" className={styles.section} aria-labelledby="patreon-heading">
      <div className={styles.card}>
        <h2 id="patreon-heading" className={styles.title}>
          Support the tale
        </h2>
        <p className={styles.body}>
          Help us keep mapping fictional worlds and hosting deeper conversations. Patrons make guest chapters, better
          audio, and late-night lore dives possible.
        </p>
        <div className={styles.embed}>
          {slug && !slug.startsWith("PLACEHOLDER") ? (
            <iframe
              title="Patreon creator embed"
              src={`https://www.patreon.com/embed/${slug}`}
              width="100%"
              height="320"
              loading="lazy"
              allowTransparency
            />
          ) : (
            <p className={styles.fallback}>
              Add your Patreon creator slug — embed URL pattern is{" "}
              <code>patreon.com/embed/yourname</code>. Until then, use the button below.
            </p>
          )}
        </div>
        <a className={styles.cta} href={siteConfig.patreonUrl} target="_blank" rel="noreferrer noopener">
          Become a patron
        </a>
      </div>
    </section>
  );
}

function patreonSlug(url: string): string | null {
  try {
    const u = new URL(url);
    const seg = u.pathname.replace(/^\//, "").split("/")[0];
    return seg || null;
  } catch {
    return null;
  }
}
