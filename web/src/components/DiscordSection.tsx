import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/site.config";
import styles from "./DiscordSection.module.css";

export function DiscordSection() {
  const widgetSrc =
    siteConfig.discordServerId && !siteConfig.discordServerId.startsWith("PLACEHOLDER")
      ? `https://discord.com/widget?id=${encodeURIComponent(siteConfig.discordServerId)}&theme=dark`
      : null;

  const [showSlowHint, setShowSlowHint] = useState(false);
  const loadedRef = useRef(false);

  useEffect(() => {
    if (!widgetSrc) return;
    const t = window.setTimeout(() => {
      if (!loadedRef.current) setShowSlowHint(true);
    }, 10000);
    return () => window.clearTimeout(t);
  }, [widgetSrc]);

  return (
    <section id="community" className={styles.section} aria-labelledby="discord-heading">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h2 id="discord-heading" className={styles.title}>
            Community
          </h2>
          <p className={styles.body}>
            The guildhall between episodes — chat lore, drop recommendations, and wander with other readers and
            worldbuilders. If the preview stays blank, turn on{" "}
            <strong>Server Widget</strong> under Server Settings → Widget, and allow <code>discord.com</code> if a
            blocker is active.
          </p>
          <a className={styles.cta} href={siteConfig.discordInviteUrl} target="_blank" rel="noreferrer noopener">
            Join the Discord
          </a>
        </div>
        {widgetSrc ? (
          <div className={styles.widgetWrap}>
            {/* No sandbox: Discord's widget needs a normal embed context; strict sandbox often spins forever. */}
            <iframe
              className={styles.widgetFrame}
              title="Discord server widget"
              src={widgetSrc}
              width="100%"
              height="400"
              loading="eager"
              allow="clipboard-write; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              onLoad={() => {
                loadedRef.current = true;
                setShowSlowHint(false);
              }}
            />
            {showSlowHint && (
              <div className={styles.widgetSlowHint} role="status">
                <p>
                  This preview still has not fired a load event. Most often that is <strong>widget disabled</strong>{" "}
                  (Server Settings → Widget) or a <strong>wrong server ID</strong>. Verify the ID matches{" "}
                  <em>Developer Mode → right‑click server → Copy Server ID</em> (not your user ID).
                </p>
                <p>
                  <a href={widgetSrc} target="_blank" rel="noreferrer noopener">
                    Open the widget URL directly
                  </a>{" "}
                  — if that tab errors or stays blank, fix widget settings or the ID in <code>site.config.ts</code>.
                </p>
              </div>
            )}
            <p className={styles.widgetFoot}>
              <a href={widgetSrc} target="_blank" rel="noreferrer noopener">
                Open widget in a new tab
              </a>{" "}
              if it does not load here.
            </p>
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
