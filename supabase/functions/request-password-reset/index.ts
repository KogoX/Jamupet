import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[character] ?? character));

const json = (body: Record<string, unknown>, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json" },
});

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const payload = await req.json();
    const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
    const redirectTo = typeof payload.redirectTo === "string" ? payload.redirectTo : "";
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: "Enter a valid email address." }, 400);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    const appUrl = "https://jamupettransit.com";
    if (!supabaseUrl || !serviceRoleKey || !resendApiKey) {
      console.error("Password reset email is missing server configuration.");
      return json({ error: "Password reset email is temporarily unavailable. Please try again shortly." }, 500);
    }

    let safeRedirect = `${appUrl}/reset-password`;
    try {
      const requested = new URL(redirectTo);
      const allowed = new URL(appUrl);
      if (requested.origin === allowed.origin && requested.pathname === "/reset-password") {
        safeRedirect = requested.toString();
      }
    } catch { /* Use the configured app URL when the requested URL is invalid. */ }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data, error } = await admin.auth.admin.generateLink({
      type: "recovery",
      email,
      options: { redirectTo: safeRedirect },
    });
    // Keep the response generic for unknown addresses and provider errors.
    if (error || !data?.properties?.action_link) {
      if (error) console.info("Password reset link was not generated:", error.message);
      return json({ success: true });
    }

    const recoveryToken = data.properties.hashed_token;
    const actionUrl = recoveryToken
      ? `${appUrl}/reset-password?token_hash=${encodeURIComponent(recoveryToken)}&type=recovery`
      : data.properties.action_link;
    const safeEmail = escapeHtml(email);
    const safeActionUrl = escapeHtml(actionUrl);
    const subject = "Reset your Jamupet Transit password";
    const text = `We received a request to reset the password for your Jamupet Transit account (${email}).\n\nReset your password: ${actionUrl}\n\nWarning: This link expires 1 hour after it was sent and can only be used once. If it expires, request a new reset link. If you didn’t request this, you can ignore this email or contact support@jamupettransit.com.`;
    const html = `<!doctype html><html><body style="margin:0;background:#f5f4f2;color:#211d1a;font-family:Arial,Helvetica,sans-serif"><div style="max-width:680px;margin:0 auto;padding:36px 20px 28px"><div style="margin:0 auto 24px;max-width:600px"><a href="https://www.jamupettransit.com" style="text-decoration:none;color:#211d1a;font-weight:700;letter-spacing:2px;font-size:14px"><img src="https://www.jamupettransit.com/jamupet-favicon.svg" width="38" height="38" alt="" style="vertical-align:middle;margin-right:10px">JAMUPET TRANSIT</a></div><main style="max-width:600px;margin:0 auto;background:#fff;border-radius:14px;padding:42px 40px;box-sizing:border-box"><p style="margin:0 0 10px;color:#9b512f;font-size:12px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase">Account security</p><h1 style="margin:0 0 24px;font-size:34px;line-height:1.15;letter-spacing:-1px">Reset your password</h1><p style="font-size:17px;line-height:1.65;margin:0 0 26px">We received a request to reset the password for your Jamupet Transit account <a href="mailto:${safeEmail}" style="color:#9b512f">${safeEmail}</a>. Use the button below to choose a new password.</p><p style="margin:0 0 28px"><a href="${safeActionUrl}" style="display:inline-block;background:#B35A38;color:#fff;text-decoration:none;font-weight:700;font-size:16px;padding:16px 28px;border-radius:8px">Reset password</a></p><p style="font-size:16px;line-height:1.65;margin:0 0 22px;padding:14px 16px;border-radius:8px;background:#fff8e8;color:#7a5e2a"><strong>Warning:</strong> This link expires 1 hour after it was sent and can only be used once. If it expires, request a new reset link.</p><p style="font-size:16px;line-height:1.65;margin:0 0 30px">If you didn’t request this, you can ignore this email or contact us at <a href="mailto:support@jamupettransit.com" style="color:#9b512f">support@jamupettransit.com</a>.</p><p style="font-size:13px;line-height:1.6;color:#78716c;margin:0 0 6px">Button not working? Copy this link into your browser:</p><a href="${safeActionUrl}" style="font-size:13px;line-height:1.6;color:#9b512f;word-break:break-all">${safeActionUrl}</a></main><footer style="max-width:600px;margin:28px auto 0;text-align:center;color:#78716c;font-size:13px;line-height:1.7"><p style="margin:0 0 8px">Travel with confidence across Kenya.</p><p style="margin:0">You received this email because a password reset was requested for a Jamupet Transit account.</p><p style="margin:6px 0 0">Jamupet Transit · Nairobi, Kenya · <a href="https://www.jamupettransit.com" style="color:#78716c">jamupettransit.com</a></p></footer></div></body></html>`;

    const delivery = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${resendApiKey}` },
      body: JSON.stringify({
        from: "Jamupet Transit <booking@jamupettransit.com>",
        to: [email], subject, html, text,
      }),
    });
    if (!delivery.ok) {
      console.error("Password reset email delivery failed:", await delivery.text());
      return json({ error: "Password reset email is temporarily unavailable. Please try again shortly." }, 500);
    }
    return json({ success: true });
  } catch (error) {
    console.error("Password reset request failed:", error);
    return json({ error: "Unable to send a reset link right now. Please try again shortly." }, 500);
  }
});
