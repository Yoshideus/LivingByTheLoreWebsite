/**
 * Central place for podcast links and embed IDs.
 * Replace placeholders with your real Spotify show ID, YouTube channel ID, etc.
 */

/** Patreon has no stable public “read tiers/posts” API without a creator access token. List these manually (or later wire Lambda + Patreon API). */
export type PatreonTier = {
  name: string;
  /** e.g. "$5 / month" or "Free" */
  priceLabel: string;
  description: string;
  /** Optional link to checkout or tier on Patreon */
  url?: string;
};

export type PatreonPostHighlight = {
  title: string;
  /** Shown as-is, e.g. "May 2026" */
  dateLabel: string;
  url: string;
  /** e.g. "Public teaser" or "Patrons only" */
  accessNote?: string;
};

export type SpotifyEpisodeHighlight = {
  title: string;
  url: string;
  /** Optional label, e.g. "May 2026" */
  dateLabel?: string;
};

/** Curated five‑star quotes (Apple’s public APIs do not return review bodies). */
export type AppleReviewQuote = {
  author: string;
  text: string;
};

export const siteConfig = {
  showTitle: "Living By The Lore",
  tagline:
    "Stories, realms, and the fiction we build our lives around — a podcast for travellers between worlds.",
  /** Spotify podcast / show — embed uses show id from Spotify share link */
  spotifyShowId: "0Akln7B6xYS9XB2GQS9Tf6",
  spotifyUrl: "https://open.spotify.com/show/0Akln7B6xYS9XB2GQS9Tf6",
  /**
   * Fallback when the API has no Spotify client credentials. When `SPOTIFY_CLIENT_ID` / `SPOTIFY_CLIENT_SECRET`
   * are set on the Lambda, `/spotify/recent-episodes` fills this list automatically.
   */
  spotifyEpisodes: [] satisfies SpotifyEpisodeHighlight[],
  /** Passed to iTunes Search for aggregate Apple Podcasts stats. */
  applePodcastSearchTerm: "Living By The Lore",
  /** Paste short quotes you copy from Apple Podcasts reviews. */
  appleFeaturedReviews: [
    {
      author: "Listener on Apple Podcasts",
      text: "Replace this sample with a real five‑star review you have permission to showcase.",
    },
    {
      author: "Another listener",
      text: "Add more rows here — keep them short so the parchment cards stay legible on phones.",
    },
  ] satisfies AppleReviewQuote[],
  /** Apple Podcasts id from the URL (digits after `id`). Used for iTunes lookup ratings. */
  appleItunesPodcastId: "1508853028",
  /** Public Apple Podcasts page. */
  applePodcastsPageUrl: "https://podcasts.apple.com/us/podcast/living-by-the-lore/id1508853028",
  /**
   * Instagram / TikTok follower counts: no stable unauthenticated API. Paste numbers from each profile when you want
   * them shown, or leave null to hide the follower line for that network.
   */
  manualSocialStats: {
    instagramFollowers: null as number | null,
    tikTokFollowers: null as number | null,
  },
  /** Outbound links on the stats row. */
  statsPlatformLinks: {
    spotify: "https://open.spotify.com/show/0Akln7B6xYS9XB2GQS9Tf6",
    applePodcasts: "https://podcasts.apple.com/us/podcast/living-by-the-lore/id1508853028",
    instagram: "https://www.instagram.com/livingbythelore/",
    youtube: "https://www.youtube.com/channel/UCzgbJhDOA1uqesKG4bNZg1g/videos",
    tiktok: "https://www.tiktok.com/@livingbythelore",
  },
  /** Merch storefront — leave empty until you have a URL. */
  merchUrl: "" as string | undefined,
  /** YouTube channel — used for RSS + channel embed */
  youtubeChannelId: "UCzgbJhDOA1uqesKG4bNZg1g",
  youtubeChannelUrl: "https://www.youtube.com/channel/UCzgbJhDOA1uqesKG4bNZg1g",
  /** Discord — Server Widget needs server id + widget enabled in server settings */
  discordServerId: "1146363675305848845",
  discordInviteUrl: "https://discord.gg/A8kAdBG5eQ",
  /** Main Patreon hub */
  patreonUrl: "https://www.patreon.com/c/livingbythelore",
  /** Handle shown in UI (avoid parsing /c/… URLs). */
  patreonHandle: "livingbythelore",
  patreonAboutUrl: "https://www.patreon.com/c/livingbythelore/about",
  patreonMembershipUrl: "https://www.patreon.com/c/livingbythelore/membership",
  patreonPostsUrl: "https://www.patreon.com/c/livingbythelore/posts",
  /** Short intro from your Patreon “About” page — edit anytime. */
  patreonAboutBlurb:
    "Welcome to the Living by the Lore Podcast — three hosts exploring wild fictional worlds. The show stays free; Patreon helps fund better production. Thank you for listening.",
  /** Membership tiers — prices from patreon.com/c/livingbythelore/membership (May 2026). */
  patreonTiers: [
    {
      name: "Novice Lorekeeper",
      priceLabel: "$5 / month",
      description: "Entry tier — support the show and unlock the patron experience.",
      url: "https://www.patreon.com/c/livingbythelore/membership",
    },
    {
      name: "Adept Lorekeeper",
      priceLabel: "$13 / month",
      description: "Step up support for bonus content and community perks.",
      url: "https://www.patreon.com/c/livingbythelore/membership",
    },
    {
      name: "Prestige Lorekeeper",
      priceLabel: "$20 / month",
      description: "More support for deeper patron-only drops.",
      url: "https://www.patreon.com/c/livingbythelore/membership",
    },
    {
      name: "High Lorekeeper",
      priceLabel: "$50 / month",
      description: "High-tier backing for the show’s growth.",
      url: "https://www.patreon.com/c/livingbythelore/membership",
    },
    {
      name: "Master Lorekeeper",
      priceLabel: "$100 / month",
      description: "Top-tier support for dedicated lorekeepers.",
      url: "https://www.patreon.com/c/livingbythelore/membership",
    },
    {
      name: "The Lorekeeper",
      priceLabel: "$10,000 / month",
      description: "Custom tier — see Patreon for details.",
      url: "https://www.patreon.com/c/livingbythelore/membership",
    },
  ] satisfies PatreonTier[],
  /** Curated highlights — swap in real post URLs from your Patreon feed when you like. */
  patreonRecentPosts: [
    {
      title: "Browse all posts on Patreon",
      dateLabel: "Updates",
      url: "https://www.patreon.com/c/livingbythelore/posts",
      accessNote: "Patron + public posts",
    },
  ] satisfies PatreonPostHighlight[],
};
