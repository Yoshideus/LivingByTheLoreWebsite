import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiUrl } from "@/lib/api";
import styles from "./SuggestPage.module.css";

type MeResponse = {
  discord_user_id: string;
  username: string;
};

export function SuggestPage() {
  const [me, setMe] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(apiUrl("/me"), { credentials: "include" });
        if (res.ok) {
          const body = (await res.json()) as MeResponse;
          if (!cancelled) {
            setMe(body);
            const suggestionRes = await fetch(apiUrl("/suggestions/me"), { credentials: "include" });
            if (suggestionRes.ok) {
              const suggestionBody = (await suggestionRes.json()) as { suggestion?: { text?: string } | null };
              const existingText = suggestionBody.suggestion?.text;
              if (typeof existingText === "string") {
                setText(existingText);
              }
            }
          }
        } else {
          if (!cancelled) setMe(null);
        }
      } catch {
        if (!cancelled) setMe(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStatus(null);
    const trimmed = text.trim();
    if (trimmed.length < 8) {
      setError("Please write at least a sentence so we can picture the episode.");
      return;
    }
    if (trimmed.length > 4000) {
      setError("Keep it under 4000 characters.");
      return;
    }
    try {
      const res = await fetch(apiUrl("/suggestions"), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(typeof payload.error === "string" ? payload.error : "Could not save suggestion");
      }
      setStatus(
        typeof payload.message === "string"
          ? payload.message
          : "Your suggestion was saved. Thank you for shaping the next chapter.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  function login() {
    window.location.href = apiUrl("/auth/discord");
  }

  function logout() {
    window.location.href = apiUrl("/logout");
  }

  return (
    <article className={styles.wrap}>
      <Link to="/" className={styles.back}>
        ← Back to home
      </Link>
      <header className={styles.header}>
        <h1 className={styles.title}>Suggest a topic</h1>
        <p className={styles.lead}>
          Sign in with Discord once. You get one saved suggestion per account — update it anytime while we plan the
          season.
        </p>
      </header>

      {loading && <p className={styles.muted}>Checking session…</p>}

      {!loading && !me && (
        <div className={styles.panel}>
          <p className={styles.body}>
            We use Discord so suggestions stay fair and limited to one per person — no mailing lists, just your lore.
          </p>
          <button type="button" className={styles.primary} onClick={login}>
            Continue with Discord
          </button>
        </div>
      )}

      {!loading && me && (
        <div className={styles.panel}>
          <p className={styles.session}>
            Signed in as <strong>{me.username}</strong>
            <button type="button" className={styles.linkish} onClick={logout}>
              Sign out
            </button>
          </p>

          <form className={styles.form} onSubmit={onSubmit}>
            <label htmlFor="topic" className={styles.label}>
              What should we explore next?
            </label>
            <textarea
              id="topic"
              className={styles.textarea}
              rows={8}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Universes, themes, books, characters — give us enough thread to follow."
              required
              minLength={8}
              maxLength={4000}
            />
            <div className={styles.actions}>
              <button type="submit" className={styles.primary}>
                Save suggestion
              </button>
            </div>
            {status && <p className={styles.success}>{status}</p>}
            {error && <p className={styles.error}>{error}</p>}
          </form>
        </div>
      )}
    </article>
  );
}
