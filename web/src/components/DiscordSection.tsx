import { siteConfig } from "@/site.config";
import styles from "./DiscordSection.module.css";

export function DiscordSection() {
  const widgetSrc =
    siteConfig.discordServerId && !siteConfig.discordServerId.startsWith("PLACEHOLDER")
      ? `https://discord.com/widget?id=${siteConfig.discordServerId}&theme=dark`
      : null;

  return (
    <section id="worlds" className={styles.section} aria-labelledby="discord-heading">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h2 id="discord-heading" className={styles.title}>
            Cross into our realm
          </h2>
          <p className={styles.body}>
            The guildhall between episodes — chat lore, drop recommendations, and wander with other readers and
            worldbuilders. Enable the official widget in your Discord server settings for live presence on this
            page.
          </p>
          <a className={styles.cta} href={siteConfig.discordInviteUrl} target="_blank" rel="noreferrer noopener">
            Join the Discord
          </a>
        </div>
        {widgetSrc ? (
          <div className={styles.widgetWrap}>
            <iframe
              title="Discord server widget"
              src={widgetSrc}
              width="100%"
              height="320"
              loading="lazy"
              allowTransparency
              sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"
            />
          </div>
        ) : (
          <div className={styles.placeholder} role="status">
            <p>
              Set <code>discordServerId</code> in <code>site.config.ts</code> after enabling the widget in Discord
              server settings.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
