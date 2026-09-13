import type { IncomingMessage, ServerResponse } from "http";
import { createRequire } from "module";

const require = createRequire(import.meta.url);

console.log("OPENROUTER_KEY_PRESENT=" + (!!process.env.OPENROUTER_API_KEY));
console.log("SERVICE_ROLE_KEY_PRESENT=" + (!!process.env.SUPABASE_SERVICE_ROLE_KEY));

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
  // If Vercel rewrote the request to /api/[...all], restore the original client path for Express
  if (req.url && req.url.includes('[...all]')) {
    const originalPath = (req.headers['x-forwarded-url'] || req.headers['x-matched-path']) as string;
    if (originalPath && typeof originalPath === 'string' && originalPath.startsWith('/api')) {
      req.url = originalPath;
    }
  }
  const app = getApp();
  return app(req, res);
}

