import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json"
};

const respond = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: corsHeaders });

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return respond({ success: false, error: "Method not allowed." }, 405);

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !serviceKey) return respond({ success: false, error: "Server credentials are not configured." }, 500);

    const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "").trim();
    if (!token) return respond({ success: false, error: "Sign in is required." }, 401);

    const db = createClient(url, serviceKey);
    const { data: authData, error: authError } = await db.auth.getUser(token);
    const actor = authData?.user;
    if (authError || !actor) return respond({ success: false, error: "Your session is invalid. Sign in again." }, 401);

    const { data: adminUser, error: roleError } = await db.from("admin_users")
      .select("id, role, is_active")
      .eq("user_id", actor.id)
      .maybeSingle();
    if (roleError || !adminUser?.is_active || !["super_admin", "booking_agent"].includes(adminUser.role)) {
      return respond({ success: false, error: "Only active admin staff can make booking adjustments." }, 403);
    }

    const { action, bookingId, status, reason } = await req.json();
    if (!bookingId || typeof reason !== "string" || reason.trim().length < 5 || reason.length > 500) {
      return respond({ success: false, error: "A booking ID and a reason of 5–500 characters are required." }, 400);
    }

    const { data: booking, error: bookingError } = await db.from("bookings").select("*").eq("id", bookingId).maybeSingle();
    if (bookingError || !booking) return respond({ success: false, error: "Booking not found." }, 404);

    const now = new Date().toISOString();
    const audit = { actor_user_id: actor.id, actor_admin_id: adminUser.id, actor_role: adminUser.role, reason: reason.trim(), at: now };

    if (action === "update_status") {
      const validStatuses = ["pending", "confirmed", "assigned", "en_route", "completed", "cancelled"];
      if (!validStatuses.includes(status)) return respond({ success: false, error: "Choose a valid booking status." }, 400);
      if (status === booking.status) return respond({ success: true, booking, message: "Booking already has that status." });
      const history = Array.isArray(booking.admin_action_history) ? booking.admin_action_history : [];
      const patch: Record<string, unknown> = {
        status,
        admin_action_history: [...history, { ...audit, action: "status_override", from: booking.status, to: status }],
        updated_at: now
      };
      if (status === "cancelled") patch.cancellation_requested_at = now;
      if (status !== "cancelled" && booking.status === "cancelled" && booking.refund_status === "pending") {
        patch.refund_status = "cancelled_by_admin";
      }
      const { data: updated, error } = await db.from("bookings").update(patch).eq("id", bookingId).select("*").single();
      if (error) return respond({ success: false, error: error.message }, 500);
      return respond({ success: true, booking: updated });
    }

    if (action !== "reverse_payment") return respond({ success: false, error: "Unknown admin action." }, 400);
    if (booking.status !== "cancelled") return respond({ success: false, error: "Cancel or mark the booking as not completed before reversing its payment." }, 400);
    if (!["paid", "reservation_paid"].includes(booking.payment_status)) {
      return respond({ success: false, error: "This booking has no confirmed payment to reverse." }, 400);
    }
    if (["refunded", "refund_pending", "reversed", "cash_repayment_due"].includes(booking.refund_status)) {
      return respond({ success: false, error: "A reversal is already recorded for this booking." }, 409);
    }

    const { data: payments, error: paymentError } = await db.from("payments")
      .select("id, reference, amount, payment_method, payment_stage, status, paystack_response")
      .eq("booking_id", bookingId)
      .eq("status", "completed")
      .order("created_at", { ascending: false });
    if (paymentError) return respond({ success: false, error: paymentError.message }, 500);
    const completedPayments = payments || [];
    if (!completedPayments.length) return respond({ success: false, error: "No completed payment record was found." }, 404);

    const isCashOnly = completedPayments.every((row) => row.payment_method === "cash");
    const refundResults: Array<{ paymentId: string; status: string; reference: string }> = [];
    const secret = Deno.env.get("PAYSTACK_SECRET_KEY");
    if (!isCashOnly && !secret) return respond({ success: false, error: "PAYSTACK_SECRET_KEY is not configured." }, 500);

    for (const payment of completedPayments) {
      let paymentRefundStatus = "cash_repayment_due";
      let paymentRefundReference = `cash-repayment-${bookingId.slice(0, 8)}-${Date.now()}`;
      let providerResponse: unknown = { reason: reason.trim(), manual_cash_repayment: true };

      if (payment.payment_method !== "cash") {
        if (!payment.reference) return respond({ success: false, error: `Payment ${payment.id} has no provider reference.` }, 400);
        const response = await fetch("https://api.paystack.co/refund", {
          method: "POST",
          headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
          body: JSON.stringify({ transaction: payment.reference, amount: payment.amount })
        });
        providerResponse = await response.json().catch(() => null);
        const payload = providerResponse as { status?: boolean; message?: string; data?: { status?: string; reference?: string; id?: number | string } } | null;
        if (!response.ok || !payload?.status) {
          return respond({ success: false, error: payload?.message || "Payment provider could not start the refund. Earlier payment stages may already be processing; review the booking before retrying." }, 502);
        }
        paymentRefundStatus = payload.data?.status === "processed" || payload.data?.status === "success" ? "refunded" : "refund_pending";
        paymentRefundReference = String(payload.data?.reference || payload.data?.id || payment.reference);
      }

      const { error: paymentUpdateError } = await db.from("payments").update({
        status: paymentRefundStatus === "refunded" ? "refunded" : "refund_pending",
        paystack_response: { ...(payment.paystack_response || {}), admin_reversal: providerResponse, reversal_reason: reason.trim() },
        updated_at: now
      }).eq("id", payment.id);
      if (paymentUpdateError) return respond({ success: false, error: paymentUpdateError.message }, 500);
      refundResults.push({ paymentId: payment.id, status: paymentRefundStatus, reference: paymentRefundReference });
    }

    const refundStatus = isCashOnly
      ? "cash_repayment_due"
      : refundResults.every((result) => result.status === "refunded") ? "refunded" : "refund_pending";
    const refundReference = refundResults.map((result) => result.reference).join(", ");
    const existingHistory = Array.isArray(booking.admin_action_history) ? booking.admin_action_history : [];

    const { data: updated, error: updateError } = await db.from("bookings").update({
      status: "cancelled",
      refund_status: refundStatus,
      refund_reference: refundReference,
      refund_processed_at: refundStatus === "refunded" ? now : null,
      cancellation_requested_at: booking.cancellation_requested_at || now,
      payment_status: "unpaid",
      admin_action_history: [...existingHistory, { ...audit, action: "payment_reversal", payments: refundResults, refund_status: refundStatus, previous_status: booking.status }],
      updated_at: now
    }).eq("id", bookingId).select("*").single();
    if (updateError) return respond({ success: false, error: updateError.message }, 500);
    return respond({ success: true, booking: updated, refundStatus, refundReference, message: isCashOnly ? "Cash repayment recorded as due. Repay the customer outside the system and retain the receipt." : "Provider refund request submitted." });
  } catch (error) {
    return respond({ success: false, error: error instanceof Error ? error.message : "Unexpected admin action error." }, 500);
  }
});
