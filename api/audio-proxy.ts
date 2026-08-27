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
  try {
    const audioUrl = req.query.url;
    if (!audioUrl || typeof audioUrl !== "string") {
      return res.status(400).send("Audio URL is required");
    }

    const range = req.headers.range;
    const fetchHeaders: Record<string, string> = {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      "Referer": "https://ieltstrainingonline.com/"
    };
    if (range) {
      fetchHeaders["Range"] = range as string;
    }

    const audioRes = await fetch(audioUrl, { headers: fetchHeaders });
    if (!audioRes.ok && audioRes.status !== 206) {
      return res.status(audioRes.status).send(`Failed to fetch audio: ${audioRes.statusText}`);
    }

    const isM4A = audioUrl.toLowerCase().endsWith(".m4a");
    const contentType = audioRes.headers.get("content-type") || (isM4A ? "audio/mp4" : "audio/mpeg");
    
    res.setHeader("Content-Type", isM4A ? "audio/mp4" : (contentType.includes("audio") ? contentType : "audio/mpeg"));
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400, immutable");

    const contentRange = audioRes.headers.get("content-range");
    if (contentRange) res.setHeader("Content-Range", contentRange);

    const contentLength = audioRes.headers.get("content-length");
    if (contentLength) res.setHeader("Content-Length", contentLength);

    res.status(audioRes.status);

    if (!audioRes.body) {
      return res.end();
    }

    const arrayBuffer = await audioRes.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    return res.send(buffer);
  } catch (err: any) {
    console.error("Audio proxy error:", err?.message || err);
    if (!res.headersSent) {
      return res.status(500).send("Error streaming audio");
    }
  }
}
