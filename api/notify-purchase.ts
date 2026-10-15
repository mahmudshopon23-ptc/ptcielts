import type { IncomingMessage, ServerResponse } from "http";
import { createRequire } from "module";

const require = createRequire(import.meta.url);

let appInstance: any = null;

function getApp() {
  if (!appInstance) {
    try {
      const serverModule = require("../dist/server.cjs");
      appInstance = serverModule.app || serverModule.default || serverModule;
    } catch {
      const serverModule = require("../server.ts");
      appInstance = serverModule.app || serverModule.default || serverModule;
    }
  }
  return appInstance;
}

export default function handler(req: IncomingMessage, res: ServerResponse) {
  if (!req.url || req.url === "/" || req.url.includes("notify-purchase")) {
    req.url = "/api/notify-purchase";
  }
  const app = getApp();
  return app(req, res);
}
