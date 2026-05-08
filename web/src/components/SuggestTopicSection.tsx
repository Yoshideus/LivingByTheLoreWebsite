import { Link } from "react-router-dom";
import styles from "./SuggestTopicSection.module.css";

export function SuggestTopicSection() {
  return (
    <section id="suggest-topic" className={styles.section} aria-labelledby="suggest-topic-heading">
      <div className={styles.card}>
        <h2 id="suggest-topic-heading" className={styles.title}>
          Suggest a topic
        </h2>
        <p className={styles.body}>
          Bring a realm, a book, or a question you want the table to chase. Sign in with Discord once, then send your
          idea — we read every submission between recording sessions.
        </p>
        <div className={styles.actions}>
          <Link className={styles.primary} to="/suggest">
            Open the suggestion form
          </Link>
          <a className={styles.secondary} href="/#listen">
            Back to Listen &amp; watch
          </a>
        </div>
      </div>
    </section>
  );
}
