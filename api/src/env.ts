type Env = {
  NODE_ENV: string;
  APP_URL: string;
  API_BASE_URL: string;
  DISCORD_CLIENT_ID: string;
  DISCORD_CLIENT_SECRET: string;
  DISCORD_REDIRECT_URI: string;
  SESSION_SECRET: string;
  DDB_REGION: string;
  DDB_TABLE_SUGGESTIONS: string;
  COOKIE_SECURE: boolean;
  ALLOW_SUGGESTION_UPDATE: boolean;
  YOUTUBE_CHANNEL_ID: string;
};

function required(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value;
}

function optional(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

export function getEnv(): Env {
  const nodeEnv = optional("NODE_ENV", "development");
  return {
    NODE_ENV: nodeEnv,
    APP_URL: required("APP_URL"),
    API_BASE_URL: required("API_BASE_URL"),
    DISCORD_CLIENT_ID: required("DISCORD_CLIENT_ID"),
    DISCORD_CLIENT_SECRET: required("DISCORD_CLIENT_SECRET"),
    DISCORD_REDIRECT_URI: required("DISCORD_REDIRECT_URI"),
    SESSION_SECRET: required("SESSION_SECRET"),
    DDB_REGION: required("DDB_REGION"),
    DDB_TABLE_SUGGESTIONS: required("DDB_TABLE_SUGGESTIONS"),
    COOKIE_SECURE: optional("COOKIE_SECURE", nodeEnv === "production" ? "true" : "false") === "true",
    ALLOW_SUGGESTION_UPDATE: optional("ALLOW_SUGGESTION_UPDATE", "true") === "true",
    YOUTUBE_CHANNEL_ID: required("YOUTUBE_CHANNEL_ID")
  };
}
