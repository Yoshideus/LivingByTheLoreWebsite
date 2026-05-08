import { siteConfig } from "@/site.config";
import styles from "./PatreonSection.module.css";

export function PatreonSection() {
  const tiers = siteConfig.patreonTiers ?? [];
  const posts = siteConfig.patreonRecentPosts ?? [];

  return (
    <section id="support" className={styles.section} aria-labelledby="patreon-heading">
      <div className={styles.card}>
        <h2 id="patreon-heading" className={styles.title}>
          Support the tale
        </h2>
        <p className={styles.body}>{siteConfig.patreonAboutBlurb}</p>
        <p className={styles.patreonLinks}>
          <a href={siteConfig.patreonAboutUrl} target="_blank" rel="noreferrer noopener">
            About
          </a>
          <span className={styles.patreonLinksSep} aria-hidden>
            ·
          </span>
          <a href={siteConfig.patreonMembershipUrl} target="_blank" rel="noreferrer noopener">
            Membership
          </a>
          <span className={styles.patreonLinksSep} aria-hidden>
            ·
          </span>
          <a href={siteConfig.patreonPostsUrl} target="_blank" rel="noreferrer noopener">
            Posts
          </a>
        </p>

        {tiers.length > 0 && (
          <div className={styles.block}>
            <h3 className={styles.subheading}>Membership</h3>
            <ul className={styles.tierGrid}>
              {tiers.map((tier) => (
                <li key={tier.name} className={styles.tierCard}>
                  <div className={styles.tierTop}>
                    <span className={styles.tierName}>{tier.name}</span>
                    <span className={styles.tierPrice}>{tier.priceLabel}</span>
                  </div>
                  <p className={styles.tierDesc}>{tier.description}</p>
                  <a
                    className={styles.tierLink}
                    href={tier.url ?? siteConfig.patreonMembershipUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    View on Patreon
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {posts.length > 0 && (
          <div className={styles.block}>
            <h3 className={styles.subheading}>From the patron feed</h3>
            <ul className={styles.postList}>
              {posts.map((post) => (
                <li key={post.url + post.title} className={styles.postRow}>
                  <a className={styles.postTitle} href={post.url} target="_blank" rel="noreferrer noopener">
                    {post.title}
                  </a>
                  <div className={styles.postMeta}>
                    <span className={styles.postDate}>{post.dateLabel}</span>
                    {post.accessNote ? <span className={styles.postNote}>{post.accessNote}</span> : null}
                  </div>
                </li>
              ))}
            </ul>
            <p className={styles.allPostsLink}>
              <a href={siteConfig.patreonPostsUrl} target="_blank" rel="noreferrer noopener">
                View all posts on Patreon
              </a>
            </p>
          </div>
        )}

        <a className={styles.cta} href={siteConfig.patreonUrl} target="_blank" rel="noreferrer noopener">
          Become a patron
        </a>
      </div>
    </section>
  );
}
