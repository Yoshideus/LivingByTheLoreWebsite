import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { siteConfig } from "@/site.config";
import styles from "./Layout.module.css";

function NavHashLink({ id, children }: { id: string; children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const href = `/#${id}`;

  return (
    <a
      href={href}
      onClick={(e) => {
        if (location.pathname !== "/" && location.pathname !== "") {
          return;
        }
        e.preventDefault();
        navigate({ pathname: "/", hash: id });
      }}
    >
      {children}
    </a>
  );
}

export function Layout() {
  const location = useLocation();
  const headerRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const apply = () => {
      const h = el.offsetHeight;
      document.documentElement.style.setProperty("--header-offset", `${Math.ceil(h + 10)}px`);
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    const id = location.hash?.replace(/^#/, "") ?? "";
    if ((location.pathname === "/" || location.pathname === "") && id) {
      window.requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [location.pathname, location.hash]);

  return (
    <div className={styles.shell}>
      <div className={styles.grain} aria-hidden />
      <header ref={headerRef} className={styles.header}>
        <Link to="/" className={styles.logo}>
          <img
            src={"../../public/logo.png"}
            alt=""
            className={styles.logoImg}
            decoding="async"
          />
          <span className={styles.logoText}>{siteConfig.showTitle}</span>
        </Link>
        <nav className={styles.nav} aria-label="Primary">
          <NavHashLink id="listen">Listen</NavHashLink>
          <NavHashLink id="stats">Stats</NavHashLink>
          <NavHashLink id="community">Community</NavHashLink>
          <NavHashLink id="suggest-topic">Suggest</NavHashLink>
          <NavHashLink id="support">Support</NavHashLink>
          <NavHashLink id="merch">Merch</NavHashLink>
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
        <p className={styles.buildId} title="Updates when you deploy a new web build">
          Site build: {__BUILD_ID__}
        </p>
      </footer>
    </div>
  );
}
