import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import express from "express";
import {
  BILLING_PLANS,
  canAccessTestNumber,
  evaluateProfileEntitlement,
} from "../src/lib/billing";
import {
  buildUserEntitlementsFromProfile,
  buildUserSubscriptionFromProfile,
  subscriptionService,
} from "../src/services/subscription";
import {
  BillingServerDeps,
  getStrictSupabaseAdminClient,
  handleManualApprove,
  handleManualList,
  handleManualReject,
  handleManualStatus,
  handleManualSubmit,
  verifyAdminFromJwtCore,
  verifyListeningEntitlementCore,
  verifyResourceEntitlementCore,
  verifySubscriptionFromSupabase,
} from "../server/billing";

interface MockPaymentRow {
  id: number;
  user_id: string | null;
  amount: number;
  payment_method: string;
  transaction_id: string | null;
  sender_number: string | null;
  plan: string;
  status: string;
  screenshot_url: string | null;
  created_at: string;
}

interface MockProfileRow {
  id: string;
  email: string;
  full_name: string;
  role: string;
  plan: string;
  subscription_status: string;
  subscription_start: string | null;
  subscription_end: string | null;
  unlocked_test_id: number;
  updated_at?: string;
}

function createMockSupabase(initialState?: {
  profiles?: MockProfileRow[];
  payments?: MockPaymentRow[];
  forceDuplicateCheckError?: boolean;
}) {
  const profiles = new Map<string, MockProfileRow>();
  for (const p of initialState?.profiles || []) {
    profiles.set(p.id, { ...p });
  }
  const payments: MockPaymentRow[] = (initialState?.payments || []).map((p) => ({ ...p }));
  let nextPaymentId =
    payments.reduce((max, row) => (row.id > max ? row.id : max), 100) + 1;

  // Serialize RPC execution per payment to mirror PostgreSQL SELECT ... FOR UPDATE row locking
  let rpcLock: Promise<void> = Promise.resolve();

  function applyFilters(rows: any[], filters: Array<(row: any) => boolean>) {
    return rows.filter((row) => filters.every((fn) => fn(row)));
  }

  function makeBuilder(table: "profiles" | "payments") {
    let op: "select" | "insert" | "update" = "select";
    let insertPayload: any = null;
    let updatePayload: any = null;
    const filters: Array<(row: any) => boolean> = [];
    let orderCfg: { col: string; ascending: boolean } | null = null;
    let limitCount: number | null = null;
    let wantsSingle = false;

    const execute = async () => {
      await Promise.resolve();

      if (table === "payments" && op === "select" && initialState?.forceDuplicateCheckError) {
        return { data: null, error: { message: "Simulated database outage" } };
      }

      if (table === "payments") {
        if (op === "insert") {
          const row: MockPaymentRow = {
            id: nextPaymentId++,
            user_id: insertPayload.user_id ?? null,
            amount: Number(insertPayload.amount),
            payment_method: insertPayload.payment_method || "bkash",
            transaction_id: insertPayload.transaction_id ?? null,
            sender_number: insertPayload.sender_number ?? null,
            plan: insertPayload.plan || "Free",
            status: insertPayload.status || "pending",
            screenshot_url: insertPayload.screenshot_url ?? null,
            created_at: new Date().toISOString(),
          };
          payments.push(row);
          return { data: wantsSingle ? { ...row } : [{ ...row }], error: null };
        }

        if (op === "update") {
          const matched = applyFilters(payments, filters);
          for (const row of matched) {
            Object.assign(row, updatePayload);
          }
          const copy = matched.map((r) => ({ ...r }));
          return { data: wantsSingle ? copy[0] || null : copy, error: null };
        }

        let matched = applyFilters(payments, filters).map((r) => ({ ...r }));
        if (orderCfg) {
          const { col, ascending } = orderCfg;
          matched.sort((a: any, b: any) => {
            if (a[col] === b[col]) return 0;
            return (a[col] < b[col] ? -1 : 1) * (ascending ? 1 : -1);
          });
        }
        if (limitCount !== null) {
          matched = matched.slice(0, limitCount);
        }
        return { data: wantsSingle ? matched[0] || null : matched, error: null };
      }

      // table === "profiles"
      const list = Array.from(profiles.values());
      if (op === "update") {
        const matched = applyFilters(list, filters);
        for (const row of matched) {
          Object.assign(row, updatePayload);
        }
        const copy = matched.map((r) => ({ ...r }));
        return { data: wantsSingle ? copy[0] || null : copy, error: null };
      }

      let matched = applyFilters(list, filters).map((r) => ({ ...r }));
      if (limitCount !== null) {
        matched = matched.slice(0, limitCount);
      }
      return { data: wantsSingle ? matched[0] || null : matched, error: null };
    };

    const builder: any = {
      select() {
        return builder;
      },
      insert(payload: any) {
        op = "insert";
        insertPayload = payload;
        return builder;
      },
      update(payload: any) {
        op = "update";
        updatePayload = payload;
        return builder;
      },
      eq(col: string, val: any) {
        filters.push((row) => row[col] === val);
        return builder;
      },
      neq(col: string, val: any) {
        filters.push((row) => row[col] !== val);
        return builder;
      },
      ilike(col: string, val: string) {
        const needle = String(val || "").toLowerCase();
        filters.push((row) => String(row[col] || "").toLowerCase() === needle);
        return builder;
      },
      in(col: string, vals: any[]) {
        const set = new Set(vals);
        filters.push((row) => set.has(row[col]));
        return builder;
      },
      order(col: string, opts?: { ascending?: boolean }) {
        orderCfg = { col, ascending: opts?.ascending !== false };
        return builder;
      },
      limit(n: number) {
        limitCount = n;
        return builder;
      },
      maybeSingle() {
        wantsSingle = true;
        return execute();
      },
      then(resolve: any, reject: any) {
        return execute().then(resolve, reject);
      },
    };

    return builder;
  }

  return {
    profiles,
    payments,
    client: {
      from(table: "profiles" | "payments") {
        return makeBuilder(table);
      },
      async rpc(fnName: string, args: { p_payment_id?: number | null; p_transaction_id?: string | null }) {
        if (fnName !== "approve_manual_payment") {
          return { data: null, error: { message: `Unknown RPC: ${fnName}` } };
        }

        const runCriticalSection = async () => {
          // Small yield simulates concurrent DB contention while holding row lock
          await new Promise((r) => setTimeout(r, 15));

          let target: MockPaymentRow | undefined;
          if (args.p_payment_id !== undefined && args.p_payment_id !== null) {
            target = payments.find((p) => p.id === args.p_payment_id);
          } else if (args.p_transaction_id) {
            const norm = args.p_transaction_id.trim().toLowerCase();
            target = payments.find(
              (p) => (p.transaction_id || "").trim().toLowerCase() === norm
            );
          }

          if (!target) {
            return { data: { outcome: "not_found" }, error: null };
          }
          if (String(target.status || "").toLowerCase() !== "pending") {
            return {
              data: {
                outcome: "already_processed",
                status: target.status,
                payment_id: target.id,
              },
              error: null,
            };
          }

          const planMap: Record<string, { amount: number; days: number }> = {
            practice_1_month_699: { amount: 699, days: 30 },
            complete_1_month_999: { amount: 999, days: 30 },
            complete_3_months_2199: { amount: 2199, days: 90 },
          };
          const cfg = planMap[target.plan];
          if (!cfg || Number(target.amount) !== cfg.amount || !target.user_id) {
            return {
              data: null,
              error: { message: "Stored plan/amount/user_id invalid" },
            };
          }

          const profile = profiles.get(target.user_id);
          if (!profile) {
            return { data: null, error: { message: "Target profile not found" } };
          }

          const now = new Date();
          const end = new Date(now.getTime() + cfg.days * 86400000);
          profile.subscription_status = "active";
          profile.plan = target.plan;
          profile.subscription_start = now.toISOString();
          profile.subscription_end = end.toISOString();
          profile.unlocked_test_id = 10;
          profile.updated_at = now.toISOString();
          target.status = "approved";

          return {
            data: {
              outcome: "approved",
              status: "approved",
              payment_id: target.id,
              user_id: target.user_id,
              plan: target.plan,
              subscription_start: profile.subscription_start,
              subscription_end: profile.subscription_end,
            },
            error: null,
          };
        };

        const resultPromise = rpcLock.then(runCriticalSection, runCriticalSection);
        rpcLock = resultPromise.then(
          () => undefined,
          () => undefined
        );
        return resultPromise;
      },
    },
  };
}

async function startTestApp(options?: {
  initialState?: Parameters<typeof createMockSupabase>[0];
  adminKeyPresent?: boolean;
  nowMs?: () => number;
}) {
  const db = createMockSupabase(options?.initialState);
  const tokens = new Map<string, { id: string; email: string; user_metadata?: any }>([
    [
      "student-token",
      {
        id: "11111111-1111-4111-8111-111111111111",
        email: "student@example.com",
        user_metadata: { full_name: "Real Student" },
      },
    ],
    [
      "other-student-token",
      {
        id: "22222222-2222-4222-8222-222222222222",
        email: "other@example.com",
        user_metadata: { full_name: "Other Student" },
      },
    ],
    [
      "admin-token",
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        email: "ieltsptcofficial@gmail.com",
        user_metadata: { full_name: "Admin User" },
      },
    ],
  ]);

  const telegramMessages: string[] = [];
  const emailMessages: Array<{ subject: string; html: string }> = [];
  let adminEnabled = options?.adminKeyPresent !== false;

  const authenticateUser = async (req: express.Request) => {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!token) {
      return {
        authenticated: false,
        status: 401,
        error: "Unauthorized. Missing Supabase Bearer token.",
      };
    }
    const user = tokens.get(token);
    if (!user) {
      return {
        authenticated: false,
        status: 401,
        error: "Unauthorized. Invalid or expired session token.",
      };
    }
    return { authenticated: true, status: 200, user };
  };

  const getAdminClient = () => (adminEnabled ? db.client : null);

  const deps: BillingServerDeps = {
    getAdminClient,
    authenticateUser,
    authenticateAdmin: (req) =>
      verifyAdminFromJwtCore(req, authenticateUser, getAdminClient, [
        "ieltsptcofficial@gmail.com",
      ]),
    sendTelegramNotification: async (text: string) => {
      telegramMessages.push(text);
    },
    sendEmailNotification: async (subject: string, html: string) => {
      emailMessages.push({ subject, html });
    },
    getSmtpTransporter: () => null,
    escapeHtml: (str: string) =>
      String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;"),
    formatDhakaTime: () => "16 Dec 2026, 12:00 PM BDT",
    sanitizeNotificationField: (val: any, maxLen = 60) =>
      String(val ?? "").trim().slice(0, maxLen),
    adminEmails: ["ieltsptcofficial@gmail.com"],
    now: options?.nowMs,
  };

  const app = express();
  app.use(express.json());
  app.post("/api/payments/manual-submit", (req, res) => handleManualSubmit(req, res, deps));
  app.get("/api/payments/manual-status", (req, res) => handleManualStatus(req, res, deps));
  app.get("/api/payments/manual-list", (req, res) => handleManualList(req, res, deps));
  app.post("/api/payments/manual-approve", (req, res) => handleManualApprove(req, res, deps));
  app.post("/api/payments/manual-reject", (req, res) => handleManualReject(req, res, deps));

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
  const address = server.address() as { port: number };
  const baseUrl = `http://127.0.0.1:${address.port}`;

  return {
    baseUrl,
    db,
    deps,
    telegramMessages,
    emailMessages,
    setAdminEnabled: (val: boolean) => {
      adminEnabled = val;
    },
    close: () => new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve()))),
  };
}

function defaultProfiles(): MockProfileRow[] {
  return [
    {
      id: "11111111-1111-4111-8111-111111111111",
      email: "student@example.com",
      full_name: "Real Student",
      role: "student",
      plan: "Free",
      subscription_status: "free",
      subscription_start: null,
      subscription_end: null,
      unlocked_test_id: 1,
    },
    {
      id: "22222222-2222-4222-8222-222222222222",
      email: "other@example.com",
      full_name: "Other Student",
      role: "student",
      plan: "Free",
      subscription_status: "free",
      subscription_start: null,
      subscription_end: null,
      unlocked_test_id: 1,
    },
    {
      id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      email: "ieltsptcofficial@gmail.com",
      full_name: "Admin User",
      role: "admin",
      plan: "Free",
      subscription_status: "active",
      subscription_start: null,
      subscription_end: null,
      unlocked_test_id: 10,
    },
  ];
}

test("unauthenticated manual-submit is rejected with 401", async () => {
  const ctx = await startTestApp({ initialState: { profiles: defaultProfiles() } });
  try {
    const res = await fetch(`${ctx.baseUrl}/api/payments/manual-submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        planId: "practice_1_month_699",
        transactionId: "TRXUNAUTH1",
        senderNumber: "01711111111",
      }),
    });
    assert.equal(res.status, 401);
    assert.equal(ctx.db.payments.length, 0);
  } finally {
    await ctx.close();
  }
});

test("manual-submit ignores client price/identity spoofing and sends exact notifications", async () => {
  const ctx = await startTestApp({ initialState: { profiles: defaultProfiles() } });
  try {
    const res = await fetch(`${ctx.baseUrl}/api/payments/manual-submit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer student-token",
      },
      body: JSON.stringify({
        userId: "22222222-2222-4222-8222-222222222222",
        candidateEmail: "spoofed@attacker.test",
        planId: "complete_1_month_999",
        planName: "Free Override Hack",
        amount: 1,
        transactionId: "TRXSAFE999",
        senderNumber: "01712345678",
      }),
    });
    const body: any = await res.json();
    assert.equal(res.status, 200);
    assert.deepEqual(body, {
      success: true,
      message: "Manual payment request submitted successfully as 'Pending'.",
    });

    assert.equal(ctx.db.payments.length, 1);
    const saved = ctx.db.payments[0];
    assert.equal(saved.user_id, "11111111-1111-4111-8111-111111111111");
    assert.equal(saved.plan, "complete_1_month_999");
    assert.equal(saved.amount, BILLING_PLANS.complete_1_month_999.amount);
    assert.equal(saved.status, "pending");
    assert.equal(saved.transaction_id, "TRXSAFE999");

    assert.equal(ctx.telegramMessages.length, 1);
    assert.match(ctx.telegramMessages[0], /student@example\.com/);
    assert.doesNotMatch(ctx.telegramMessages[0], /spoofed@attacker\.test/);

    assert.equal(ctx.emailMessages.length, 1);
    assert.equal(
      ctx.emailMessages[0].subject,
      "🔔 Purchase Request — 1 Month Complete + Course — TrxID: TRXSAFE999"
    );
  } finally {
    await ctx.close();
  }
});

test("manual-submit rejects unknown/legacy planId and duplicate transaction_id", async () => {
  const ctx = await startTestApp({ initialState: { profiles: defaultProfiles() } });
  try {
    const legacyRes = await fetch(`${ctx.baseUrl}/api/payments/manual-submit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer student-token",
      },
      body: JSON.stringify({
        planId: "premium_1_month_499",
        transactionId: "TRXOLD499",
        senderNumber: "01712345678",
      }),
    });
    assert.equal(legacyRes.status, 400);

    const firstRes = await fetch(`${ctx.baseUrl}/api/payments/manual-submit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer student-token",
      },
      body: JSON.stringify({
        planId: "practice_1_month_699",
        transactionId: "TRXDUP123",
        senderNumber: "01712345678",
      }),
    });
    assert.equal(firstRes.status, 200);

    const dupRes = await fetch(`${ctx.baseUrl}/api/payments/manual-submit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer other-student-token",
      },
      body: JSON.stringify({
        planId: "practice_1_month_699",
        transactionId: "trxdup123",
        senderNumber: "01812345678",
      }),
    });
    assert.equal(dupRes.status, 400);
    assert.equal(ctx.db.payments.length, 1);
  } finally {
    await ctx.close();
  }
});

test("admin payment endpoints reject unauthenticated (401) and student (403) callers", async () => {
  const ctx = await startTestApp({
    initialState: {
      profiles: defaultProfiles(),
      payments: [
        {
          id: 501,
          user_id: "11111111-1111-4111-8111-111111111111",
          amount: 699,
          payment_method: "bkash",
          transaction_id: "TRXADM501",
          sender_number: "01712345678",
          plan: "practice_1_month_699",
          status: "pending",
          screenshot_url: null,
          created_at: new Date().toISOString(),
        },
      ],
    },
  });

  try {
    for (const [method, url, body] of [
      ["GET", "/api/payments/manual-list", undefined],
      ["POST", "/api/payments/manual-approve", { paymentId: 501 }],
      ["POST", "/api/payments/manual-reject", { paymentId: 501 }],
    ] as const) {
      const unauth = await fetch(`${ctx.baseUrl}${url}`, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      assert.equal(unauth.status, 401);

      const student = await fetch(`${ctx.baseUrl}${url}`, {
        method,
        headers: {
          Authorization: "Bearer student-token",
          ...(body ? { "Content-Type": "application/json" } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
      });
      assert.equal(student.status, 403);
    }

    assert.equal(ctx.db.payments[0].status, "pending");
  } finally {
    await ctx.close();
  }
});

test("manual-approve ignores client payload overrides, enforces atomic concurrency, and refuses duplicate approvals", async () => {
  const ctx = await startTestApp({
    initialState: {
      profiles: defaultProfiles(),
      payments: [
        {
          id: 700,
          user_id: "11111111-1111-4111-8111-111111111111",
          amount: 2199,
          payment_method: "bkash",
          transaction_id: "TRX2199CONC",
          sender_number: "01712345678",
          plan: "complete_3_months_2199",
          status: "pending",
          screenshot_url: null,
          created_at: new Date().toISOString(),
        },
      ],
    },
  });

  try {
    // Fire two concurrent admin approvals, with client trying to spoof target user/plan/amount
    const [resA, resB] = await Promise.all([
      fetch(`${ctx.baseUrl}/api/payments/manual-approve`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer admin-token",
        },
        body: JSON.stringify({
          paymentId: 700,
          userId: "22222222-2222-4222-8222-222222222222",
          planId: "practice_1_month_699",
          amount: 1,
        }),
      }),
      fetch(`${ctx.baseUrl}/api/payments/manual-approve`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer admin-token",
        },
        body: JSON.stringify({
          paymentId: 700,
        }),
      }),
    ]);

    const statuses = [resA.status, resB.status].sort((a, b) => a - b);
    assert.deepEqual(statuses, [200, 409]);

    const bodyA: any = await resA.json();
    const bodyB: any = await resB.json();
    const conflictBody = resA.status === 409 ? bodyA : bodyB;
    assert.equal(conflictBody.status, "already_processed");

    const studentProfile = ctx.db.profiles.get("11111111-1111-4111-8111-111111111111")!;
    const otherProfile = ctx.db.profiles.get("22222222-2222-4222-8222-222222222222")!;
    assert.equal(studentProfile.plan, "complete_3_months_2199");
    assert.equal(studentProfile.subscription_status, "active");
    assert.equal(studentProfile.unlocked_test_id, 10);
    assert.equal(otherProfile.plan, "Free");
    assert.equal(otherProfile.subscription_status, "free");

    const savedEnd = studentProfile.subscription_end;
    const savedStart = studentProfile.subscription_start;
    assert.ok(savedStart && savedEnd);
    const diffDays = Math.round(
      (new Date(savedEnd!).getTime() - new Date(savedStart!).getTime()) / 86400000
    );
    assert.equal(diffDays, 90);

    // Subsequent approval attempt must return 409 and NOT modify dates
    const repeatRes = await fetch(`${ctx.baseUrl}/api/payments/manual-approve`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer admin-token",
      },
      body: JSON.stringify({ paymentId: 700 }),
    });
    assert.equal(repeatRes.status, 409);
    const repeatBody: any = await repeatRes.json();
    assert.equal(repeatBody.status, "already_processed");
    assert.equal(studentProfile.subscription_end, savedEnd);
    assert.equal(studentProfile.subscription_start, savedStart);
  } finally {
    await ctx.close();
  }
});

test("manual-reject rejects pending payments without granting access and prevents re-processing", async () => {
  const ctx = await startTestApp({
    initialState: {
      profiles: defaultProfiles(),
      payments: [
        {
          id: 800,
          user_id: "11111111-1111-4111-8111-111111111111",
          amount: 699,
          payment_method: "bkash",
          transaction_id: "TRXREJ800",
          sender_number: "01712345678",
          plan: "practice_1_month_699",
          status: "pending",
          screenshot_url: null,
          created_at: new Date().toISOString(),
        },
      ],
    },
  });

  try {
    const res = await fetch(`${ctx.baseUrl}/api/payments/manual-reject`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer admin-token",
      },
      body: JSON.stringify({ paymentId: 800 }),
    });
    assert.equal(res.status, 200);
    assert.equal(ctx.db.payments[0].status, "rejected");

    const studentProfile = ctx.db.profiles.get("11111111-1111-4111-8111-111111111111")!;
    assert.equal(studentProfile.plan, "Free");
    assert.equal(studentProfile.subscription_status, "free");

    const approveAfterReject = await fetch(`${ctx.baseUrl}/api/payments/manual-approve`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer admin-token",
      },
      body: JSON.stringify({ paymentId: 800 }),
    });
    assert.equal(approveAfterReject.status, 409);
  } finally {
    await ctx.close();
  }
});

test("expired subscription is denied consistently even if unlocked_test_id is 10", async () => {
  const fixedNow = Date.UTC(2026, 11, 20, 12, 0, 0);
  const expiredIso = new Date(fixedNow - 60_000).toISOString();
  const expiredProfile: MockProfileRow = {
    id: "11111111-1111-4111-8111-111111111111",
    email: "student@example.com",
    full_name: "Expired Student",
    role: "student",
    plan: "complete_1_month_999",
    subscription_status: "active",
    subscription_start: new Date(fixedNow - 31 * 86400_000).toISOString(),
    subscription_end: expiredIso,
    unlocked_test_id: 10,
  };

  const entitlement = evaluateProfileEntitlement(expiredProfile, fixedNow);
  assert.equal(entitlement.isPremium, false);
  assert.equal(entitlement.isExpired, true);
  assert.equal(entitlement.status, "expired");
  assert.deepEqual(entitlement.unlockedTestIds, [1]);
  assert.equal(canAccessTestNumber(entitlement, 1), true);
  assert.equal(canAccessTestNumber(entitlement, 2), false);
  assert.equal(canAccessTestNumber(entitlement, 10), false);

  const subObj = buildUserSubscriptionFromProfile(expiredProfile.id, expiredProfile, fixedNow);
  assert.equal(subObj.isActive, false);
  assert.equal(subObj.status, "expired");

  const entObj = buildUserEntitlementsFromProfile(expiredProfile.id, expiredProfile, fixedNow);
  assert.equal(entObj.isPremium, false);
  assert.deepEqual(entObj.unlockedTestIds, [1]);

  const ctx = await startTestApp({
    initialState: { profiles: [expiredProfile] },
    nowMs: () => fixedNow,
  });

  try {
    const subRes = await verifySubscriptionFromSupabase(
      expiredProfile.id,
      expiredProfile.email,
      ctx.deps
    );
    assert.equal(subRes.isPremium, false);

    const req = {
      headers: { authorization: "Bearer student-token" },
    } as any;
    const listenTest1 = await verifyListeningEntitlementCore(req, 1, ctx.deps);
    const listenTest2 = await verifyListeningEntitlementCore(req, 2, ctx.deps);
    const listenTest10 = await verifyListeningEntitlementCore(req, 10, ctx.deps);
    assert.equal(listenTest1.entitled, true);
    assert.equal(listenTest2.entitled, false);
    assert.equal(listenTest2.status, 403);
    assert.equal(listenTest10.entitled, false);
    assert.equal(listenTest10.status, 403);

    const resourceRes = await verifyResourceEntitlementCore(req, ctx.deps);
    assert.equal(resourceRes.entitled, false);
    assert.equal(resourceRes.status, 403);

    const statusRes = await fetch(`${ctx.baseUrl}/api/payments/manual-status`, {
      headers: { Authorization: "Bearer student-token" },
    });
    const statusJson: any = await statusRes.json();
    assert.equal(statusRes.status, 200);
    assert.equal(statusJson.status, "expired");
    assert.equal(statusJson.unlocked_test_id, 1);
  } finally {
    await ctx.close();
  }
});

test("missing SUPABASE_SERVICE_ROLE_KEY fails closed with null admin client and HTTP 503", async () => {
  const prevKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  try {
    assert.equal(getStrictSupabaseAdminClient(), null);
  } finally {
    if (prevKey !== undefined) {
      process.env.SUPABASE_SERVICE_ROLE_KEY = prevKey;
    }
  }

  const ctx = await startTestApp({
    initialState: { profiles: defaultProfiles() },
    adminKeyPresent: false,
  });

  try {
    const submitRes = await fetch(`${ctx.baseUrl}/api/payments/manual-submit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer student-token",
      },
      body: JSON.stringify({
        planId: "practice_1_month_699",
        transactionId: "TRXNOKEY1",
        senderNumber: "01712345678",
      }),
    });
    assert.equal(submitRes.status, 503);

    const statusRes = await fetch(`${ctx.baseUrl}/api/payments/manual-status`, {
      headers: { Authorization: "Bearer student-token" },
    });
    assert.equal(statusRes.status, 503);

    const listRes = await fetch(`${ctx.baseUrl}/api/payments/manual-list`, {
      headers: { Authorization: "Bearer admin-token" },
    });
    assert.equal(listRes.status, 503);

    const approveRes = await fetch(`${ctx.baseUrl}/api/payments/manual-approve`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer admin-token",
      },
      body: JSON.stringify({ paymentId: 1 }),
    });
    assert.equal(approveRes.status, 503);

    const rejectRes = await fetch(`${ctx.baseUrl}/api/payments/manual-reject`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer admin-token",
      },
      body: JSON.stringify({ paymentId: 1 }),
    });
    assert.equal(rejectRes.status, 503);
  } finally {
    await ctx.close();
  }
});

test("legacy client-side billing write helpers are disabled and never mutate database", async () => {
  const upgradeOk = await subscriptionService.upgradeUserPlan(
    "11111111-1111-4111-8111-111111111111",
    "complete_1_month_999",
    30
  );
  const recordOk = await subscriptionService.recordPayment(
    "11111111-1111-4111-8111-111111111111",
    999,
    "bkash",
    "TRXCLIENT999",
    "01712345678",
    "complete_1_month_999",
    "approved"
  );
  assert.equal(upgradeOk, false);
  assert.equal(recordOk, false);
});
