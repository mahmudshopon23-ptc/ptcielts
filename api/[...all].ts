import type { IncomingMessage, ServerResponse } from "http";
import { createRequire } from "module";

const require = createRequire(import.meta.url);

let appInstance: any = null;

function getApp() {
  if (!appInstance) {
    try {
      // In production / Vercel after build, load pre-bundled dist/server.cjs
      const serverModule = require("../dist/server.cjs");
      appInstance = serverModule.app || serverModule.default || serverModule;
    } catch {
      // Fallback for tsx / dev runtime
      const serverModule = require("../server.ts");
      appInstance = serverModule.app || serverModule.default || serverModule;
    }
  }
  return appInstance;
}

export default function handler(req: IncomingMessage, res: ServerResponse) {
  const app = getApp();
  return app(req, res);
}

