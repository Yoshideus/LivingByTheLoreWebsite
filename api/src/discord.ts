type DiscordUser = {
  id: string;
  username: string;
  global_name: string | null;
};

export function discordAuthUrl(args: {
  clientId: string;
  redirectUri: string;
  apiBaseUrl: string;
}): string {
  const url = new URL("https://discord.com/oauth2/authorize");
  url.searchParams.set("client_id", args.clientId);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "identify");
  url.searchParams.set("redirect_uri", args.redirectUri);
  url.searchParams.set("prompt", "consent");
  return url.toString();
}

export async function exchangeCodeForUser(args: {
  code: string;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}): Promise<DiscordUser> {
  const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: args.clientId,
      client_secret: args.clientSecret,
      grant_type: "authorization_code",
      code: args.code,
      redirect_uri: args.redirectUri
    })
  });
  if (!tokenRes.ok) {
    throw new Error("Discord token exchange failed");
  }
  const tokenBody = (await tokenRes.json()) as { access_token?: string };
  if (!tokenBody.access_token) {
    throw new Error("Discord token missing access token");
  }
  const meRes = await fetch("https://discord.com/api/users/@me", {
    headers: { authorization: `Bearer ${tokenBody.access_token}` }
  });
  if (!meRes.ok) {
    throw new Error("Discord profile lookup failed");
  }
  const me = (await meRes.json()) as DiscordUser;
  if (!me.id || !me.username) {
    throw new Error("Discord profile incomplete");
  }
  return me;
}
