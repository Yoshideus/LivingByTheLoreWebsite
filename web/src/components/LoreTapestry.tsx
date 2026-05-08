import styles from "./LoreTapestry.module.css";

/** Decorative “fiction / worlds” band — keeps theme without extra assets. */
export function LoreTapestry() {
  return (
    <section className={styles.section} aria-hidden>
      <div className={styles.orbit}>
        <span className={styles.world} />
        <span className={styles.world} />
        <span className={styles.world} />
      </div>
      <p className={styles.quote}>
        Every map begins as fiction — until someone walks the border and calls it home.
      </p>
    </section>
  );
}
