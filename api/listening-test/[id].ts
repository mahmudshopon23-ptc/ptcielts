import type { IncomingMessage, ServerResponse } from 'http';

type ApiRequest = IncomingMessage & { query: Record<string, string | string[]>; headers: Record<string, string> };
type ApiResponse = ServerResponse & {
  status: (code: number) => ApiResponse;
  send: (body: any) => ApiResponse;
  json: (body: any) => ApiResponse;
  setHeader: (name: string, value: string) => ApiResponse;
  headersSent: boolean;
};

const listeningTestUrls: Record<string, string> = {
  "1": "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20LISTENING/Test-01.html",
  "2": "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20LISTENING/Test-02.html",
  "3": "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20LISTENING/Test-03.html",
  "4": "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20LISTENING/Test-04.html",
  "5": "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20LISTENING/Test-05.html",
  "6": "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20LISTENING/Test-06.html",
  "7": "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20LISTENING/Test-07.html",
  "8": "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20LISTENING/Test-08.html",
  "9": "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20LISTENING/TEST-9.html",
  "10": "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20LISTENING/TEST-10.html"
};

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const { id } = req.query;
  const idStr = Array.isArray(id) ? id[0] : id;
  if (!idStr) {
    return res.status(400).json({ error: "Test ID is required" });
  }

  const targetUrl = listeningTestUrls[idStr];
  if (!targetUrl) {
    return res.status(404).json({ error: `Listening test ${idStr} not found.` });
  }

  try {
    const upstream = await fetch(targetUrl);
    if (!upstream.ok) {
      throw new Error(`Upstream Supabase returned ${upstream.status}`);
    }
    const html = await upstream.text();
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Access-Control-Allow-Origin", "*");
    return res.send(html);
  } catch (err: any) {
    console.error(`Error fetching listening test ${idStr} from Supabase:`, err);
    return res.status(502).json({ error: "Failed to fetch listening test from Supabase." });
  }
}
