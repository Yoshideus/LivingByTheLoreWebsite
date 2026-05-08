import { siteConfig } from "@/site.config";
import styles from "./MerchSection.module.css";

export function MerchSection() {
  const url = siteConfig.merchUrl?.trim();

  return (
    <section id="merch" className={styles.section} aria-labelledby="merch-heading">
      <div className={styles.card}>
        <h2 id="merch-heading" className={styles.title}>
          Merch
        </h2>
        <p className={styles.body}>
          Wear the guildhall colours, carry the crest, or gift a fellow lorekeeper something tactile. The shop link
          will land here when the storefront is ready.
        </p>
        {url ? (
          <a className={styles.cta} href={url} target="_blank" rel="noreferrer noopener">
            Visit the store
          </a>
        ) : (
          <p className={styles.placeholder} role="status">
            Store link coming soon — set <code>merchUrl</code> in <code>site.config.ts</code> when you have a URL.
          </p>
        )}
      </div>
    </section>
  );
}
