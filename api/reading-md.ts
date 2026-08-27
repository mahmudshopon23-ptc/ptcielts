import type { IncomingMessage, ServerResponse } from 'http';

type ApiRequest = IncomingMessage & { query: Record<string, string | string[]>; headers: Record<string, string> };
type ApiResponse = ServerResponse & {
  status: (code: number) => ApiResponse;
  send: (body: any) => ApiResponse;
  json: (body: any) => ApiResponse;
  setHeader: (name: string, value: string) => ApiResponse;
  headersSent: boolean;
};

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const { url } = req.query;
  if (!url || typeof url !== "string") {
    return res.status(400).send("URL parameter is required.");
  }

  try {
    const upstream = await fetch(url);
    if (!upstream.ok) {
      return res.status(upstream.status).send(`Failed to fetch markdown: ${upstream.statusText}`);
    }
    const text = await upstream.text();
    res.setHeader("Content-Type", "text/markdown; charset=utf-8");
    res.setHeader("Access-Control-Allow-Origin", "*");
    return res.send(text);
  } catch (err: any) {
    console.error("Reading MD proxy error:", err?.message || err);
    if (!res.headersSent) {
      return res.status(500).send("Error fetching reading markdown");
    }
  }
}
