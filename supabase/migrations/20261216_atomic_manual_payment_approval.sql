-- ============================================================================
-- Atomic Manual Payment Approval RPC (Non-destructive & Idempotent)
-- Compatible with harden_user_billing_writes and existing public.payments schema:
--   payments.id             bigint
--   payments.user_id        uuid (nullable)
--   payments.transaction_id text (nullable)
--   payments.amount         numeric
--   payments.plan           text
--   payments.status         text
--
-- IMPORTANT:
-- Do NOT execute blind unique index creation before verifying live data has
-- zero duplicate non-rejected transaction_id values. See pre-check query below.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.approve_manual_payment(
  p_payment_id bigint DEFAULT NULL,
  p_transaction_id text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_payment public.payments%ROWTYPE;
  v_plan text;
  v_duration_days integer;
  v_now timestamptz := NOW();
  v_end timestamptz;
BEGIN
  IF p_payment_id IS NULL AND NULLIF(BTRIM(COALESCE(p_transaction_id, '')), '') IS NULL THEN
    RAISE EXCEPTION 'Payment identifier (p_payment_id or p_transaction_id) is required';
  END IF;

  IF p_payment_id IS NOT NULL THEN
    SELECT *
    INTO v_payment
    FROM public.payments
    WHERE id = p_payment_id
    FOR UPDATE;
  ELSE
    SELECT *
    INTO v_payment
    FROM public.payments
    WHERE LOWER(BTRIM(transaction_id)) = LOWER(BTRIM(p_transaction_id))
    ORDER BY id DESC
    LIMIT 1
    FOR UPDATE;
  END IF;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('outcome', 'not_found');
  END IF;

  IF LOWER(COALESCE(v_payment.status, '')) <> 'pending' THEN
    RETURN jsonb_build_object(
      'outcome', 'already_processed',
      'status', COALESCE(v_payment.status, 'processed'),
      'payment_id', v_payment.id
    );
  END IF;

  IF v_payment.user_id IS NULL THEN
    RAISE EXCEPTION 'Stored payment % is missing user_id', v_payment.id;
  END IF;

  v_plan := BTRIM(COALESCE(v_payment.plan, ''));

  IF v_plan = 'practice_1_month_699' AND v_payment.amount = 699 THEN
    v_duration_days := 30;
  ELSIF v_plan = 'complete_1_month_999' AND v_payment.amount = 999 THEN
    v_duration_days := 30;
  ELSIF v_plan = 'complete_3_months_2199' AND v_payment.amount = 2199 THEN
    v_duration_days := 90;
  ELSE
    RAISE EXCEPTION 'Stored plan (%) or amount (%) is invalid for payment %',
      v_payment.plan, v_payment.amount, v_payment.id;
  END IF;

  v_end := v_now + make_interval(days => v_duration_days);

  UPDATE public.profiles
  SET
    subscription_status = 'active',
    plan = v_plan,
    subscription_start = v_now,
    subscription_end = v_end,
    unlocked_test_id = 10,
    updated_at = v_now
  WHERE id = v_payment.user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profile % not found for payment %', v_payment.user_id, v_payment.id;
  END IF;

  UPDATE public.payments
  SET status = 'approved'
  WHERE id = v_payment.id
    AND LOWER(COALESCE(status, '')) = 'pending';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Payment % could not transition from pending to approved', v_payment.id;
  END IF;

  RETURN jsonb_build_object(
    'outcome', 'approved',
    'status', 'approved',
    'payment_id', v_payment.id,
    'user_id', v_payment.user_id,
    'plan', v_plan,
    'subscription_start', v_now,
    'subscription_end', v_end
  );
END;
$$;

REVOKE ALL ON FUNCTION public.approve_manual_payment(bigint, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.approve_manual_payment(bigint, text) TO service_role;

-- ============================================================================
-- Optional Race-Safe Duplicate Protection (Run Pre-Check First!)
-- Before adding a unique index on non-rejected transaction_id values, check:
--
--   SELECT LOWER(BTRIM(transaction_id)) AS norm_trx, COUNT(*)
--   FROM public.payments
--   WHERE transaction_id IS NOT NULL
--     AND LOWER(COALESCE(status, '')) <> 'rejected'
--   GROUP BY LOWER(BTRIM(transaction_id))
--   HAVING COUNT(*) > 1;
--
-- Only if 0 rows are returned, create a follow-up migration with:
--   CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS idx_payments_unique_active_trx
--   ON public.payments (LOWER(BTRIM(transaction_id)))
--   WHERE transaction_id IS NOT NULL AND LOWER(COALESCE(status, '')) <> 'rejected';
-- ============================================================================
