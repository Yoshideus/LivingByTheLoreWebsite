import { Link, Outlet } from "react-router-dom";
import { siteConfig } from "@/site.config";
import styles from "./Layout.module.css";

export function Layout() {
  return (
    <div className={styles.shell}>
      <div className={styles.grain} aria-hidden />
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          <span className={styles.logoMark} aria-hidden />
          <span className={styles.logoText}>{siteConfig.showTitle}</span>
        </Link>
        <nav className={styles.nav} aria-label="Primary">
          <a href="/#listen">Listen</a>
          <a href="/#worlds">Worlds</a>
          <a href="/#support">Support</a>
          <Link to="/suggest" className={styles.navCta}>
            Suggest a topic
          </Link>
        </nav>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <p>
          © {new Date().getFullYear()} {siteConfig.showTitle}. Fiction, lore, and belonging between the
          pages.
        </p>
      </footer>
    </div>
  );
}
