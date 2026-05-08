import { createServer } from "node:http";
import type { APIGatewayProxyEventV2 } from "aws-lambda";
import { handler } from "./handler.js";

const port = Number(process.env.PORT ?? "3001");

const server = createServer(async (req, res) => {
  const chunks: Uint8Array[] = [];
  for await (const chunk of req) chunks.push(chunk as Uint8Array);
  const body = Buffer.concat(chunks).toString("utf8");
  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);

  const event: APIGatewayProxyEventV2 = {
    version: "2.0",
    routeKey: "$default",
    rawPath: url.pathname,
    rawQueryString: url.search.slice(1),
    headers: Object.fromEntries(Object.entries(req.headers).map(([k, v]) => [k, Array.isArray(v) ? v.join(",") : v ?? ""])),
    queryStringParameters: Object.fromEntries(url.searchParams.entries()),
    requestContext: {
      accountId: "local",
      apiId: "local",
      domainName: "localhost",
      domainPrefix: "localhost",
      http: {
        method: req.method ?? "GET",
        path: url.pathname,
        protocol: "HTTP/1.1",
        sourceIp: "127.0.0.1",
        userAgent: req.headers["user-agent"] ?? "local"
      },
      requestId: crypto.randomUUID(),
      routeKey: "$default",
      stage: "$default",
      time: new Date().toUTCString(),
      timeEpoch: Date.now()
    },
    isBase64Encoded: false,
    body: body || undefined,
    cookies: req.headers.cookie ? req.headers.cookie.split(";").map((v) => v.trim()) : undefined
  };

  const out = await handler(event);
  res.statusCode = out.statusCode ?? 200;
  for (const [k, v] of Object.entries(out.headers ?? {})) {
    if (v !== undefined) res.setHeader(k, v);
  }
  if (out.cookies && out.cookies.length) {
    res.setHeader("set-cookie", out.cookies);
  }
  res.end(out.body ?? "");
});

server.listen(port, () => {
  console.log(`API dev server running on http://127.0.0.1:${port}`);
});
