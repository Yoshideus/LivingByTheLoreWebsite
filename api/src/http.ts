import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from "aws-lambda";

export type JsonBody = Record<string, unknown> | { error: string } | { message: string };

export function json(
  statusCode: number,
  body: JsonBody,
  headers?: Record<string, string>
): APIGatewayProxyStructuredResultV2 {
  return {
    statusCode,
    headers: {
      "content-type": "application/json; charset=utf-8",
      ...headers
    },
    body: JSON.stringify(body)
  };
}

export function redirect(url: string, cookie?: string): APIGatewayProxyStructuredResultV2 {
  const headers: Record<string, string> = { location: url };
  if (cookie) {
    headers["set-cookie"] = cookie;
  }
  return { statusCode: 302, headers };
}

export function getCookie(event: APIGatewayProxyEventV2, name: string): string | null {
  const all = event.cookies ?? [];
  for (const item of all) {
    const idx = item.indexOf("=");
    if (idx <= 0) continue;
    const key = item.slice(0, idx).trim();
    const value = item.slice(idx + 1).trim();
    if (key === name) return decodeURIComponent(value);
  }
  return null;
}

export function parseJsonBody<T extends Record<string, unknown>>(event: APIGatewayProxyEventV2): T | null {
  if (!event.body) return null;
  try {
    return JSON.parse(event.body) as T;
  } catch {
    return null;
  }
}
