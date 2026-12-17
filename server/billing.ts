import type express from "express";
import { createClient } from "@supabase/supabase-js";
import {
  BILLING_PLANS,
  canAccessTestNumber,
  evaluateProfileEntitlement,
  getBillingPlan,
} from "../src/lib/billing";

export interface AuthCheckResult {
  authenticated: boolean;
  user?: any;
  status: number;
  error?: string;
}

export interface BillingServerDeps {
  getAdminClient: () => any | null;
  getAnonClient?: () => any | null;
  authenticateUser: (req: express.Request) => Promise<AuthCheckResult>;
  authenticateAdmin: (req: express.Request) => Promise<AuthCheckResult>;
  sendTelegramNotification: (text: string) => Promise<void>;
  sendEmailNotification: (subject: string, html: string) => Promise<void>;
  getSmtpTransporter: () => { transporter: any; user: string } | null;
  escapeHtml: (str: string) => string;
  formatDhakaTime: (date?: Date) => string;
  sanitizeNotificationField: (val: any, maxLen?: number) => string;
  adminEmails?: string[];
  now?: () => number;
}

const DEFAULT_ADMIN_EMAILS = ["ieltsptcofficial@gmail.com", "mahmudshoponbd@gmail.com"];

export function getConfiguredAdminEmails(override?: string[]): string[] {
  if (override && override.length > 0) {
    return override.map((e) => e.trim().toLowerCase()).filter(Boolean);
  }
  return (process.env.ADMIN_EMAILS || DEFAULT_ADMIN_EMAILS.join(","))
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

let cachedAdminClient: any = null;
let cachedAdminCacheKey = "";

/**
 * Strictly initializes a server-side Supabase client with SUPABASE_SERVICE_ROLE_KEY.
 * Fails closed (returns null) when SUPABASE_SERVICE_ROLE_KEY is missing or empty.
 * Never falls back to the anon client.
 */
export function getStrictSupabaseAdminClient(): any | null {
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!serviceKey) {
    return null;
  }
  const supabaseUrl = (
    process.env.SUPABASE_URL || "https://khglrnxrjregrqjlcwib.supabase.co"
  ).trim();
  const nextKey = `${supabaseUrl}::${serviceKey}`;
  if (!cachedAdminClient || cachedAdminCacheKey !== nextKey) {
    cachedAdminClient = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    cachedAdminCacheKey = nextKey;
  }
  return cachedAdminClient;
}

export async function verifyAdminFromJwtCore(
  req: express.Request,
  authenticateUser: (req: express.Request) => Promise<AuthCheckResult>,
  getAdminClient: () => any | null,
  adminEmailsOverride?: string[]
): Promise<AuthCheckResult> {
  const auth = await authenticateUser(req);
  if (!auth.authenticated || !auth.user) {
    return { authenticated: false, status: auth.status, error: auth.error };
  }

  const adminSb = getAdminClient();
  if (!adminSb) {
    return {
      authenticated: false,
      status: 503,
      error: "Server configuration error: SUPABASE_SERVICE_ROLE_KEY is not configured.",
    };
  }

  try {
    const { data: profile, error: profileError } = await adminSb
      .from("profiles")
      .select("id, email, role")
      .eq("id", auth.user.id)
      .maybeSingle();

    const userEmail = (auth.user?.email || profile?.email || "").trim().toLowerCase();
    const adminEmails = getConfiguredAdminEmails(adminEmailsOverride);
    const isDesignatedAdmin = Boolean(userEmail && adminEmails.includes(userEmail));

    if (!isDesignatedAdmin && (profileError || !profile || profile.role !== "admin")) {
      return {
        authenticated: false,
        status: 403,
        error: "Forbidden. Admin privileges required.",
      };
    }

    if (isDesignatedAdmin && profile && profile.role !== "admin") {
      try {
        await adminSb.from("profiles").update({ role: "admin" }).eq("id", auth.user.id);
      } catch (syncErr) {
        console.warn("Failed to auto-sync admin role:", syncErr);
      }
    }

    return {
      authenticated: true,
      status: 200,
      user: {
        ...auth.user,
        role: "admin",
        profile: profile || { role: "admin", email: userEmail },
      },
    };
  } catch (err: any) {
    console.warn("JWT verification error in admin check:", err?.message || err);
    return {
      authenticated: false,
      status: 401,
      error: "Unauthorized. Session verification failed.",
    };
  }
}

export async function verifySubscriptionFromSupabase(
  userId: string | undefined,
  userEmail: string | undefined,
  deps: Pick<BillingServerDeps, "getAdminClient" | "adminEmails" | "now"> & {
    isAdminChecker?: (email?: string | null, uid?: string | null) => Promise<boolean>;
  }
): Promise<{ isPremium: boolean; reason?: string }> {
  if (!userId && !userEmail) {
    return { isPremium: false, reason: "Missing user identification headers or credentials." };
  }

  const cleanEmail = (userEmail || "").trim().toLowerCase();
  const adminEmails = getConfiguredAdminEmails(deps.adminEmails);
  if (cleanEmail && adminEmails.includes(cleanEmail)) {
    return { isPremium: true };
  }
  if (deps.isAdminChecker) {
    const isAdmin = await deps.isAdminChecker(cleanEmail, userId);
    if (isAdmin) return { isPremium: true };
  }

  const adminSb = deps.getAdminClient();
  if (!adminSb) {
    return { isPremium: false, reason: "Database service unavailable for subscription verification." };
  }

  try {
    let query = adminSb
      .from("profiles")
      .select("role, plan, subscription_status, subscription_end, unlocked_test_id");
    if (userId) {
      query = query.eq("id", userId);
    } else if (cleanEmail) {
      query = query.eq("email", cleanEmail);
    }

    const { data, error } = await query.maybeSingle();
    if (!error && data) {
      const entitlement = evaluateProfileEntitlement(data, deps.now ? deps.now() : Date.now());
      if (entitlement.isPremium) {
        return { isPremium: true };
      }
      if (entitlement.isExpired) {
        return { isPremium: false, reason: "Subscription has expired." };
      }
    }
  } catch (err: any) {
    console.warn("[Server Sub Check] Supabase query failed:", err?.message || err);
  }

  return { isPremium: false, reason: "No active premium subscription found." };
}

export async function verifyListeningEntitlementCore(
  req: express.Request,
  requestedTestNum: number,
  deps: Pick<BillingServerDeps, "getAdminClient" | "authenticateUser" | "adminEmails" | "now"> & {
    fetchProfileForUser?: (req: express.Request, user: any) => Promise<any>;
  }
): Promise<{
  entitled: boolean;
  status: number;
  error?: string;
  reason?: string;
}> {
  if (requestedTestNum === 1) {
    return { entitled: true, status: 200, reason: "Test 1 is free" };
  }

  const auth = await deps.authenticateUser(req);
  if (!auth.authenticated || !auth.user) {
    return {
      entitled: false,
      status: 403,
      error: "Upgrade required",
      reason: auth.error || "Missing or invalid authentication token",
    };
  }

  const user = auth.user;
  const userId = user.id;
  const userEmail = (user.email || "").trim().toLowerCase();
  const adminEmails = getConfiguredAdminEmails(deps.adminEmails);

  if (userEmail && adminEmails.includes(userEmail)) {
    return { entitled: true, status: 200, reason: "Admin email entitlement" };
  }

  try {
    let profile: any = null;
    if (deps.fetchProfileForUser) {
      profile = await deps.fetchProfileForUser(req, user);
    } else {
      const adminSb = deps.getAdminClient();
      if (adminSb) {
        const { data: adminProf } = await adminSb
          .from("profiles")
          .select("id, role, subscription_status, plan, subscription_end, unlocked_test_id")
          .eq("id", userId)
          .maybeSingle();
        profile = adminProf;
      } else {
        const token = (req.headers.authorization || "").startsWith("Bearer ")
          ? (req.headers.authorization || "").slice(7).trim()
          : "";
        const supabaseUrl = process.env.SUPABASE_URL || "https://khglrnxrjregrqjlcwib.supabase.co";
        const supabaseAnonKey =
          process.env.SUPABASE_ANON_KEY ||
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtoZ2xybnhyanJlZ3Jxamxjd2liIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM4NTU2MzEsImV4cCI6MjA5OTQzMTYzMX0.F-nxLy6VL_WbpmOslsBb5yTd0RxGGeOxoPOMEtUvOes";
        if (token) {
          const userClient = createClient(supabaseUrl, supabaseAnonKey, {
            global: { headers: { Authorization: `Bearer ${token}` } },
            auth: { persistSession: false, autoRefreshToken: false },
          });
          const { data: profData } = await userClient
            .from("profiles")
            .select("id, role, subscription_status, plan, subscription_end, unlocked_test_id")
            .eq("id", userId)
            .maybeSingle();
          profile = profData;
        }
      }
    }

    if (!profile) {
      return { entitled: false, status: 403, error: "Upgrade required", reason: "No profile found" };
    }

    const entitlement = evaluateProfileEntitlement(profile, deps.now ? deps.now() : Date.now());
    if (canAccessTestNumber(entitlement, requestedTestNum)) {
      return {
        entitled: true,
        status: 200,
        reason: `Allowed (admin: ${entitlement.isAdmin}, active: ${entitlement.hasActiveSubscription})`,
      };
    }

    return {
      entitled: false,
      status: 403,
      error: "Upgrade required",
      reason: entitlement.isExpired
        ? "Subscription has expired"
        : `Denied (role: ${entitlement.role}, status: ${entitlement.status}, plan: ${entitlement.plan})`,
    };
  } catch (err: any) {
    console.error("[Listening Security] Entitlement verification error:", err);
    return {
      entitled: false,
      status: 403,
      error: "Upgrade required",
      reason: err?.message || "Internal error",
    };
  }
}

export async function verifyResourceEntitlementCore(
  req: express.Request,
  deps: Pick<BillingServerDeps, "getAdminClient" | "authenticateUser" | "adminEmails" | "now"> & {
    fetchProfileForUser?: (req: express.Request, user: any) => Promise<any>;
  }
): Promise<{
  entitled: boolean;
  status: number;
  error?: string;
  reason?: string;
}> {
  const auth = await deps.authenticateUser(req);
  if (!auth.authenticated || !auth.user) {
    return {
      entitled: false,
      status: auth.status === 500 ? 500 : 401,
      error: auth.error || "Unauthorized. Valid Supabase Bearer session token required.",
      reason: "Missing or invalid token",
    };
  }

  const user = auth.user;
  const userId = user.id;
  const userEmail = (user.email || "").trim().toLowerCase();
  const adminEmails = getConfiguredAdminEmails(deps.adminEmails);

  if (userEmail && adminEmails.includes(userEmail)) {
    return { entitled: true, status: 200, reason: "Admin email entitlement" };
  }

  try {
    let profile: any = null;
    if (deps.fetchProfileForUser) {
      profile = await deps.fetchProfileForUser(req, user);
    } else {
      const adminSb = deps.getAdminClient();
      if (adminSb) {
        const { data: adminProf } = await adminSb
          .from("profiles")
          .select("id, role, subscription_status, plan, subscription_end")
          .eq("id", userId)
          .maybeSingle();
        profile = adminProf;
      } else {
        const token = (req.headers.authorization || "").startsWith("Bearer ")
          ? (req.headers.authorization || "").slice(7).trim()
          : "";
        const supabaseUrl = process.env.SUPABASE_URL || "https://khglrnxrjregrqjlcwib.supabase.co";
        const supabaseAnonKey =
          process.env.SUPABASE_ANON_KEY ||
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtoZ2xybnhyanJlZ3Jxamxjd2liIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM4NTU2MzEsImV4cCI6MjA5OTQzMTYzMX0.F-nxLy6VL_WbpmOslsBb5yTd0RxGGeOxoPOMEtUvOes";
        if (token) {
          const userClient = createClient(supabaseUrl, supabaseAnonKey, {
            global: { headers: { Authorization: `Bearer ${token}` } },
            auth: { persistSession: false, autoRefreshToken: false },
          });
          const { data: profData } = await userClient
            .from("profiles")
            .select("id, role, subscription_status, plan, subscription_end")
            .eq("id", userId)
            .maybeSingle();
          profile = profData;
        }
      }
    }

    if (!profile) {
      return {
        entitled: false,
        status: 403,
        error: "Upgrade required. Profile not found or inactive.",
        reason: "No profile found",
      };
    }

    const entitlement = evaluateProfileEntitlement(profile, deps.now ? deps.now() : Date.now());
    if (entitlement.isPremium) {
      return {
        entitled: true,
        status: 200,
        reason: `Allowed (admin: ${entitlement.isAdmin}, active: ${entitlement.hasActiveSubscription})`,
      };
    }

    return {
      entitled: false,
      status: 403,
      error: "Upgrade required. Premium subscription required to access official practice PDF assets.",
      reason: entitlement.isExpired
        ? "Subscription has expired"
        : `Denied (role: ${entitlement.role}, status: ${entitlement.status}, plan: ${entitlement.plan})`,
    };
  } catch (err: any) {
    console.error("[Resource PDF Security] Entitlement verification error:", err);
    return {
      entitled: false,
      status: 403,
      error: "Upgrade required",
      reason: err?.message || "Internal error",
    };
  }
}

export async function handleManualSubmit(
  req: express.Request,
  res: express.Response,
  deps: BillingServerDeps
) {
  const auth = await deps.authenticateUser(req);
  if (!auth.authenticated || !auth.user) {
    return res.status(auth.status || 401).json({
      error: auth.error || "Unauthorized. Valid Supabase Bearer session token required.",
    });
  }

  const adminSb = deps.getAdminClient();
  if (!adminSb) {
    return res.status(503).json({
      error: "Server configuration error: SUPABASE_SERVICE_ROLE_KEY is required for payment submission.",
    });
  }

  const { planId, transactionId, screenshot, senderNumber } = req.body || {};

  // TrxID: alphanumeric and dash only, 6-24 chars
  const rawTrxId = typeof transactionId === "string" ? transactionId.trim() : "";
  if (!/^[a-zA-Z0-9-]{6,24}$/.test(rawTrxId)) {
    return res.status(400).json({
      error: "Invalid Transaction ID format. Must be 6-24 alphanumeric characters or dashes.",
    });
  }

  // Sender number: 11-14 digits
  const rawSender = typeof senderNumber === "string" ? senderNumber.trim() : "";
  const cleanSender = rawSender.replace(/[\s+-]/g, "");
  if (!/^\d{11,14}$/.test(cleanSender)) {
    return res.status(400).json({
      error: "Invalid sender number. Must be 11-14 digits.",
    });
  }

  // Plan: strictly allow only the 3 canonical server-priced plans
  const planConfig = getBillingPlan(planId);
  if (!planConfig) {
    return res.status(400).json({
      error: "Invalid or unknown plan identifier.",
    });
  }

  const verifiedUserId = auth.user.id;
  let profileEmail = "";
  let profileName = "";

  try {
    const { data: profileRow, error: profErr } = await adminSb
      .from("profiles")
      .select("id, email, full_name")
      .eq("id", verifiedUserId)
      .maybeSingle();

    if (profErr) {
      console.warn("[Manual Submit] Profile lookup notice:", profErr.message);
    } else if (profileRow) {
      profileEmail = profileRow.email || "";
      profileName = profileRow.full_name || "";
    }
  } catch (err: any) {
    console.warn("[Manual Submit] Profile lookup error:", err?.message || err);
  }

  const verifiedEmail =
    profileEmail || auth.user.email || "student@ptcielts.com";
  const verifiedName =
    profileName ||
    auth.user.user_metadata?.full_name ||
    auth.user.user_metadata?.name ||
    "IELTS Candidate";

  // Check duplicate transaction_id in Supabase payments table (fail closed on DB query failure)
  try {
    const { data: existingRows, error: dupErr } = await adminSb
      .from("payments")
      .select("id, transaction_id, status")
      .ilike("transaction_id", rawTrxId)
      .neq("status", "rejected")
      .limit(1);

    if (dupErr) {
      console.error("[Manual Submit] Duplicate check failed:", dupErr.message);
      return res.status(500).json({
        error: "Failed to verify transaction uniqueness. Please try again.",
      });
    }

    if (Array.isArray(existingRows) && existingRows.length > 0) {
      return res.status(400).json({
        error: "This Transaction ID has already been submitted and is currently being processed.",
      });
    }
  } catch (err: any) {
    console.error("[Manual Submit] Duplicate check exception:", err?.message || err);
    return res.status(500).json({
      error: "Failed to verify transaction uniqueness. Please try again.",
    });
  }

  // Insert into Supabase "payments" table as "pending" using Service Role Key (fail closed on error)
  try {
    const screenshotValue =
      typeof screenshot === "string" && screenshot.trim() ? screenshot.trim() : null;

    const { error: sbError } = await adminSb.from("payments").insert({
      user_id: verifiedUserId,
      amount: planConfig.amount,
      payment_method: "bkash",
      transaction_id: rawTrxId,
      sender_number: cleanSender,
      plan: planConfig.id,
      status: "pending",
      screenshot_url: screenshotValue,
    });

    if (sbError) {
      if (sbError.code === "23505") {
        return res.status(400).json({
          error: "This Transaction ID has already been submitted and is currently being processed.",
        });
      }
      console.error("[Manual Submit] Supabase payments insert error:", sbError.message);
      return res.status(500).json({
        error: "Failed to submit payment request. Please try again.",
      });
    }
  } catch (err: any) {
    console.error("[Manual Submit] Supabase payments insert exception:", err?.message || err);
    return res.status(500).json({
      error: "Failed to submit payment request. Please try again.",
    });
  }

  // Construct sanitized & HTML-escaped notification values using server-derived plan/identity
  const sanitizedPlan = deps.sanitizeNotificationField(planConfig.name, 60);
  const sanitizedTrxId = deps.sanitizeNotificationField(rawTrxId, 60);
  const sanitizedSender = deps.sanitizeNotificationField(cleanSender, 60);
  const sanitizedEmail = deps.sanitizeNotificationField(verifiedEmail, 60);
  const dhakaTime = deps.formatDhakaTime(new Date());

  // 1) TELEGRAM — designed HTML message with inline keyboard action button
  const telegramMessage = `🏫 <b>PTC IELTS ACADEMY</b>

🔔 <b>Notun Purchase Request!</b>
━━━━━━━━━━━━━━━━━━
📋 <b>Plan:</b> ${sanitizedPlan}
🆔 <b>TrxID:</b> <code>${sanitizedTrxId}</code>
📱 <b>Sender (bKash):</b> ${sanitizedSender}
👤 <b>User:</b> ${sanitizedEmail}
🕒 <b>Somoy:</b> ${dhakaTime}
━━━━━━━━━━━━━━━━━━
⏳ Status: <b>Pending</b> — verify kore approve/reject korun`;

  // 2) EMAIL via Resend HTTP API
  const emailHtmlTemplate = `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#f4f5f7;font-family:Arial,Helvetica,sans-serif;">
<div style="padding:24px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
<tr><td style="background-color:#002147;background:linear-gradient(135deg,#002147 0%,#0a3d7a 55%,#1565c0 100%);padding:30px 24px;text-align:center;">
<div style="color:#c5a059;font-size:18px;letter-spacing:3px;font-weight:bold;">PTC IELTS</div>
<div style="color:#ffffff;font-size:10px;letter-spacing:4px;margin-top:2px;">A C A D E M Y</div>
</td></tr>
<tr><td style="padding:28px 32px 8px;">
<div style="font-size:20px;font-weight:bold;color:#002147;">🔔 Notun Purchase Request</div>
<div style="font-size:13px;color:#6b7280;margin-top:6px;">Ekjon student premium plan-er jonno payment request pathiyechhe. Niche details dekhun:</div>
</td></tr>
<tr><td style="padding:16px 32px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e5e7eb;border-radius:8px;border-collapse:collapse;">
<tr style="background:#FAF8F3;"><td style="padding:10px 16px;font-size:11px;color:#6b7280;border-bottom:1px solid #e5e7eb;letter-spacing:1px;">PLAN</td><td style="padding:10px 16px;font-size:13px;font-weight:bold;color:#002147;border-bottom:1px solid #e5e7eb;">${sanitizedPlan}</td></tr>
<tr><td style="padding:10px 16px;font-size:11px;color:#6b7280;border-bottom:1px solid #e5e7eb;letter-spacing:1px;">TRXID</td><td style="padding:10px 16px;font-size:13px;font-weight:bold;color:#002147;border-bottom:1px solid #e5e7eb;font-family:monospace;">${sanitizedTrxId}</td></tr>
<tr style="background:#FAF8F3;"><td style="padding:10px 16px;font-size:11px;color:#6b7280;border-bottom:1px solid #e5e7eb;letter-spacing:1px;">SENDER (bKash)</td><td style="padding:10px 16px;font-size:13px;font-weight:bold;color:#002147;border-bottom:1px solid #e5e7eb;">${sanitizedSender}</td></tr>
<tr><td style="padding:10px 16px;font-size:11px;color:#6b7280;border-bottom:1px solid #e5e7eb;letter-spacing:1px;">USER EMAIL</td><td style="padding:10px 16px;font-size:13px;font-weight:bold;color:#002147;border-bottom:1px solid #e5e7eb;">${sanitizedEmail}</td></tr>
<tr style="background:#FAF8F3;"><td style="padding:10px 16px;font-size:11px;color:#6b7280;letter-spacing:1px;">SOMOY</td><td style="padding:10px 16px;font-size:13px;font-weight:bold;color:#002147;">${dhakaTime}</td></tr>
</table>
</td></tr>
<tr><td style="padding:20px 32px 8px;">
<a href="https://www.ptcielts.com/" style="display:inline-block;background-color:#002147;background:linear-gradient(135deg,#0a3d7a 0%,#1565c0 100%);color:#c5a059;font-weight:bold;font-size:14px;padding:13px 30px;border-radius:8px;text-decoration:none;">Admin Panel-e Approve korun →</a>
<div style="font-size:11px;color:#9ca3af;margin-top:10px;">Status: Pending (verify kore approve/reject korun)</div>
</td></tr>
<tr><td style="padding:20px 32px 28px;border-top:1px solid #f3f4f6;">
<div style="font-size:11px;color:#9ca3af;">Auto notification — PTC IELTS (ptcielts.com) · WhatsApp: 01854290006</div>
</td></tr>
</table>
</div>
</body></html>`;

  const planLabel = planConfig.name;
  const emailSubject = `🔔 Purchase Request — ${planLabel} — TrxID: ${rawTrxId}`;

  await Promise.allSettled([
    deps.sendTelegramNotification(telegramMessage),
    deps.sendEmailNotification(emailSubject, emailHtmlTemplate),
  ]);

  return res.json({
    success: true,
    message: "Manual payment request submitted successfully as 'Pending'.",
  });
}

export async function handleManualStatus(
  req: express.Request,
  res: express.Response,
  deps: BillingServerDeps
) {
  const auth = await deps.authenticateUser(req);
  if (!auth.authenticated || !auth.user) {
    return res.status(auth.status || 401).json({
      success: false,
      error: auth.error || "Unauthorized. Valid session token required.",
    });
  }

  const adminSb = deps.getAdminClient();
  if (!adminSb) {
    return res.status(503).json({
      success: false,
      error: "Server configuration error: SUPABASE_SERVICE_ROLE_KEY is required.",
    });
  }

  const requesterId = auth.user.id;

  try {
    let latestPayment: any = null;
    const { data: dbRows, error: dbErr } = await adminSb
      .from("payments")
      .select("id, amount, payment_method, transaction_id, plan, status, created_at")
      .eq("user_id", requesterId)
      .order("created_at", { ascending: false })
      .limit(1);

    if (dbErr) {
      return res.status(500).json({
        success: false,
        error: "Failed to check manual payment status.",
      });
    }

    if (dbRows && dbRows.length > 0) {
      latestPayment = dbRows[0];
    }

    const { data: profile, error: profErr } = await adminSb
      .from("profiles")
      .select("role, plan, subscription_status, subscription_end, unlocked_test_id")
      .eq("id", requesterId)
      .maybeSingle();

    if (profErr) {
      return res.status(500).json({
        success: false,
        error: "Failed to check profile subscription status.",
      });
    }

    const entitlement = evaluateProfileEntitlement(profile, deps.now ? deps.now() : Date.now());
    const unlockedTestId = entitlement.isPremium
      ? 10
      : entitlement.unlockedTestIds.find((id) => id > 1) || 1;

    let status = "free";
    if (entitlement.hasActiveSubscription) {
      status = "approved";
    } else if (entitlement.isExpired) {
      status = "expired";
    } else if (latestPayment?.status) {
      status = latestPayment.status;
    }

    return res.json({
      success: true,
      hasPayment: Boolean(latestPayment),
      status,
      unlocked_test_id: unlockedTestId,
      transaction_id: latestPayment?.transaction_id || null,
      plan: latestPayment?.plan || null,
    });
  } catch (err: any) {
    console.error("[Manual Payment Status] Error:", err?.message || err);
    return res.status(500).json({
      success: false,
      error: "Failed to check manual payment status.",
    });
  }
}

export async function handleManualList(
  req: express.Request,
  res: express.Response,
  deps: BillingServerDeps
) {
  const auth = await deps.authenticateAdmin(req);
  if (!auth.authenticated) {
    return res.status(auth.status).json({
      error: auth.error || "Unauthorized. Admin privileges required.",
    });
  }

  const adminSb = deps.getAdminClient();
  if (!adminSb) {
    return res.status(503).json({
      error: "Server configuration error: SUPABASE_SERVICE_ROLE_KEY is required.",
    });
  }

  try {
    const { data: dbPayments, error } = await adminSb
      .from("payments")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[Manual List] Supabase query error:", error.message);
      return res.status(500).json({ error: "Failed to retrieve pending payment requests" });
    }

    const rows = Array.isArray(dbPayments) ? dbPayments : [];
    const userIds = [...new Set(rows.map((p: any) => p.user_id).filter(Boolean))];
    const profilesMap = new Map<string, any>();

    if (userIds.length > 0) {
      const { data: profList } = await adminSb
        .from("profiles")
        .select("id, email, full_name, plan, subscription_status")
        .in("id", userIds);

      if (profList) {
        profList.forEach((prof: any) => profilesMap.set(prof.id, prof));
      }
    }

    const formattedDbList = rows.map((p: any) => {
      const prof = p.user_id ? profilesMap.get(p.user_id) : null;
      const planCfg = getBillingPlan(p.plan);

      return {
        id: String(p.id),
        userId: p.user_id || "",
        candidateName: prof?.full_name || "IELTS Candidate",
        candidateEmail: prof?.email || "student@ptcielts.com",
        planId: p.plan || "",
        planName: planCfg?.name || p.plan || "Unknown Plan",
        amount: Number(p.amount) || 0,
        transactionId: p.transaction_id,
        senderNumber: p.sender_number || "",
        screenshot: p.screenshot_url || "",
        status: p.status || "pending",
        timestamp: p.created_at || new Date().toISOString(),
        submittedAt: p.created_at || new Date().toISOString(),
      };
    });

    return res.json({ success: true, payments: formattedDbList });
  } catch (err: any) {
    console.error("Error in /api/payments/manual-list:", err);
    return res.status(500).json({ error: "Failed to retrieve pending payment requests" });
  }
}

export async function handleManualApprove(
  req: express.Request,
  res: express.Response,
  deps: BillingServerDeps
) {
  const auth = await deps.authenticateAdmin(req);
  if (!auth.authenticated) {
    return res.status(auth.status).json({
      error: auth.error || "Unauthorized. Admin privileges required.",
    });
  }

  const adminSb = deps.getAdminClient();
  if (!adminSb) {
    return res.status(503).json({
      error: "Server configuration error: SUPABASE_SERVICE_ROLE_KEY is required.",
    });
  }

  const { paymentId, transactionId } = req.body || {};
  const rawPaymentId = paymentId !== undefined && paymentId !== null ? String(paymentId).trim() : "";
  const parsedPaymentId = /^\d+$/.test(rawPaymentId) ? Number(rawPaymentId) : null;
  const cleanTrxId = typeof transactionId === "string" ? transactionId.trim() : "";

  if (parsedPaymentId === null && !cleanTrxId) {
    return res.status(400).json({ error: "Missing paymentId or transactionId parameter" });
  }

  // Load stored payment row exclusively from Supabase (never trust client userId/planId/amount)
  let dbPayment: any = null;
  try {
    if (parsedPaymentId !== null) {
      const { data, error } = await adminSb
        .from("payments")
        .select("*")
        .eq("id", parsedPaymentId)
        .maybeSingle();
      if (error) {
        return res.status(500).json({ error: "Failed to load payment record." });
      }
      dbPayment = data;
    }

    if (!dbPayment && cleanTrxId) {
      const { data, error } = await adminSb
        .from("payments")
        .select("*")
        .eq("transaction_id", cleanTrxId)
        .maybeSingle();
      if (error) {
        return res.status(500).json({ error: "Failed to load payment record." });
      }
      dbPayment = data;
    }
  } catch (err: any) {
    console.error("[Manual Approve] Payment lookup error:", err?.message || err);
    return res.status(500).json({ error: "Failed to load payment record." });
  }

  if (!dbPayment) {
    return res.status(404).json({ error: "Manual payment request not found." });
  }

  const currentStatus = String(dbPayment.status || "").toLowerCase();
  if (currentStatus !== "pending") {
    return res.status(409).json({
      success: false,
      status: "already_processed",
      currentStatus: dbPayment.status,
      error: "Payment request has already been processed.",
    });
  }

  const planConfig = getBillingPlan(dbPayment.plan);
  if (!planConfig || Number(dbPayment.amount) !== planConfig.amount) {
    return res.status(400).json({
      error: "Stored payment plan or amount does not match an allowed package.",
    });
  }

  if (!dbPayment.user_id) {
    return res.status(400).json({
      error: "Stored payment record is missing user_id.",
    });
  }

  // Invoke atomic PostgreSQL RPC so payments + profiles update together with row-level lock
  const { data: rpcData, error: rpcErr } = await adminSb.rpc("approve_manual_payment", {
    p_payment_id: dbPayment.id,
    p_transaction_id: dbPayment.transaction_id || null,
  });

  if (rpcErr) {
    console.error("[Manual Approve] Atomic RPC error:", rpcErr.message || rpcErr);
    return res.status(500).json({
      error: "Failed to execute atomic payment approval.",
    });
  }

  const outcome = rpcData?.outcome || rpcData?.status;
  if (outcome === "already_processed") {
    return res.status(409).json({
      success: false,
      status: "already_processed",
      currentStatus: rpcData?.status || "processed",
      error: "Payment request has already been processed.",
    });
  }
  if (outcome === "not_found") {
    return res.status(404).json({ error: "Manual payment request not found." });
  }
  if (outcome !== "approved") {
    return res.status(500).json({ error: "Unexpected payment approval outcome." });
  }

  // Look up student details from profiles for confirmation email
  let studentEmail = "";
  let studentName = "Student";
  try {
    const { data: prof } = await adminSb
      .from("profiles")
      .select("email, full_name")
      .eq("id", dbPayment.user_id)
      .maybeSingle();
    if (prof) {
      studentEmail = prof.email || "";
      studentName = prof.full_name || "Student";
    }
  } catch (_) {}

  const txnId = dbPayment.transaction_id || cleanTrxId;
  const planDisplayName = BILLING_PLANS[planConfig.id].name;
  const amount = planConfig.amount;

  const user = process.env.SMTP_USER || process.env.EMAIL_USER || "ieltsptcofficial@gmail.com";
  const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS;

  if (user && pass && studentEmail && !studentEmail.includes("guest")) {
    try {
      const safeName = deps.escapeHtml(studentName);
      const safePlanName = deps.escapeHtml(planDisplayName);
      const safeTxn = deps.escapeHtml(String(txnId || ""));
      const studentEmailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 25px; border: 1px solid #e5e7eb; border-radius: 16px; background-color: #ffffff; color: #1f2937;">
          <div style="text-align: center; border-bottom: 2px solid #10b981; padding-bottom: 20px; margin-bottom: 20px;">
            <h2 style="color: #002147; margin: 0; font-size: 24px; font-weight: 800;">PTC IELTS</h2>
            <p style="margin: 5px 0 0 0; font-size: 13px; color: #10b981; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">🎉 bKash PAYMENT APPROVED & SUB UNLOCKED</p>
          </div>

          <p style="font-size: 15px; font-weight: 600;">Dear ${safeName},</p>
          <p style="font-size: 14px; line-height: 1.5; color: #334155;">
            Excellent news! Your manual bKash payment has been manually verified and approved by the PTC IELTS Admin panel.
            Your premium subscription has been successfully unlocked for your account.
          </p>

          <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 18px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #166534; font-size: 15px; font-weight: 700;">Unlocked Package Details</h3>
            <table style="width: 100%; border-collapse: collapse; font-size: 13px; line-height: 1.5;">
              <tr>
                <td style="padding: 6px 0; font-weight: bold; color: #166534; width: 140px;">Plan:</td>
                <td style="padding: 6px 0; color: #14532d; font-weight: 800; text-transform: uppercase;">${safePlanName}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; font-weight: bold; color: #166534;">Amount Paid:</td>
                <td style="padding: 6px 0; color: #14532d; font-weight: bold;">${amount} ৳ BDT</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; font-weight: bold; color: #166534;">Transaction ID:</td>
                <td style="padding: 6px 0; color: #14532d; font-family: monospace;">${safeTxn}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; font-weight: bold; color: #166534;">Status:</td>
                <td style="padding: 6px 0; color: #10b981; font-weight: 800;">ACTIVE / UNRESTRICTED</td>
              </tr>
            </table>
          </div>

          <p style="font-size: 14px; line-height: 1.5; color: #334155;">
            Please log into your dashboard and refresh the page to start utilizing all unlocked interactive full-length mock practice folders. We wish you the absolute best on your IELTS journey!
          </p>

          <p style="font-size: 14px; line-height: 1.5; color: #334155; margin-top: 25px;">
            Warm regards,<br>
            <strong>PTC IELTS Team</strong>
          </p>
        </div>
      `;

      const smtp = deps.getSmtpTransporter();
      if (smtp) {
        const { transporter, user: smtpUser } = smtp;
        transporter
          .sendMail({
            from: `"PTC IELTS Support" <${smtpUser}>`,
            to: studentEmail,
            subject: "🎉 Premium Access Unlocked! bKash Payment Approved",
            html: studentEmailHtml,
          })
          .then(() => {
            console.log(`[Approval Notification] Sent email to student ${studentEmail}`);
          })
          .catch((err: any) => {
            console.warn("[Approval Notification] Error sending email to student (ignored):", err?.message || err);
          });
      }
    } catch (err: any) {
      console.warn("[Approval Notification] Error initializing email transporter (ignored):", err?.message || err);
    }
  }

  return res.json({
    success: true,
    status: "approved",
    message: "Payment successfully approved and subscription granted!",
  });
}

export async function handleManualReject(
  req: express.Request,
  res: express.Response,
  deps: BillingServerDeps
) {
  const auth = await deps.authenticateAdmin(req);
  if (!auth.authenticated) {
    return res.status(auth.status).json({
      error: auth.error || "Unauthorized. Admin privileges required.",
    });
  }

  const adminSb = deps.getAdminClient();
  if (!adminSb) {
    return res.status(503).json({
      error: "Server configuration error: SUPABASE_SERVICE_ROLE_KEY is required.",
    });
  }

  const { paymentId, transactionId } = req.body || {};
  const rawPaymentId = paymentId !== undefined && paymentId !== null ? String(paymentId).trim() : "";
  const parsedPaymentId = /^\d+$/.test(rawPaymentId) ? Number(rawPaymentId) : null;
  const cleanTrxId = typeof transactionId === "string" ? transactionId.trim() : "";

  if (parsedPaymentId === null && !cleanTrxId) {
    return res.status(400).json({ error: "Missing paymentId or transactionId parameter" });
  }

  let dbPayment: any = null;
  try {
    if (parsedPaymentId !== null) {
      const { data, error } = await adminSb
        .from("payments")
        .select("id, transaction_id, status")
        .eq("id", parsedPaymentId)
        .maybeSingle();
      if (error) {
        return res.status(500).json({ error: "Failed to load payment record." });
      }
      dbPayment = data;
    }

    if (!dbPayment && cleanTrxId) {
      const { data, error } = await adminSb
        .from("payments")
        .select("id, transaction_id, status")
        .eq("transaction_id", cleanTrxId)
        .maybeSingle();
      if (error) {
        return res.status(500).json({ error: "Failed to load payment record." });
      }
      dbPayment = data;
    }
  } catch (err: any) {
    console.error("[Manual Reject] Payment lookup error:", err?.message || err);
    return res.status(500).json({ error: "Failed to load payment record." });
  }

  if (!dbPayment) {
    return res.status(404).json({ error: "Manual payment request not found." });
  }

  if (String(dbPayment.status || "").toLowerCase() !== "pending") {
    return res.status(409).json({
      success: false,
      status: "already_processed",
      currentStatus: dbPayment.status,
      error: "Payment request has already been processed.",
    });
  }

  const { data: updatedRow, error: updErr } = await adminSb
    .from("payments")
    .update({ status: "rejected" })
    .eq("id", dbPayment.id)
    .eq("status", "pending")
    .select("id, status")
    .maybeSingle();

  if (updErr) {
    return res.status(500).json({ error: "Failed to reject payment request." });
  }
  if (!updatedRow) {
    return res.status(409).json({
      success: false,
      status: "already_processed",
      error: "Payment request has already been processed.",
    });
  }

  return res.json({
    success: true,
    status: "rejected",
    message: "Payment request successfully rejected.",
  });
}
