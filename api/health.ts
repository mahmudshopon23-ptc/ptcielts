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
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Access-Control-Allow-Origin", "*");
  return res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "PTC IELTS API"
  });
}
