import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Content-Type": "application/json",
};

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: corsHeaders });

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ success: false, error: "Method not allowed." }, 405);

  try {
    const authHeader = req.headers.get("Authorization");
    const token = authHeader?.replace(/^Bearer\s+/i, "").trim();
    if (!token) return json({ success: false, error: "Sign in again to continue." }, 401);

    let body: { confirmation?: string };
    try {
      body = await req.json();
    } catch {
      return json({ success: false, error: "Invalid request." }, 400);
    }
    if (body.confirmation !== "DELETE") return json({ success: false, error: "Deletion confirmation is required." }, 400);

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) {
      console.error("Account deletion is missing Supabase service configuration.");
      return json({ success: false, error: "Account deletion is temporarily unavailable. Please contact support." }, 500);
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
    const { data: userData, error: userError } = await admin.auth.getUser(token);
    if (userError || !userData.user) return json({ success: false, error: "Your session could not be verified. Sign in again." }, 401);

    // getUser validates the token signature. Also require an authentication event
    // within the last ten minutes to prevent deletion with a stale stolen session.
    const payloadSegment = token.split(".")[1];
    if (!payloadSegment) return json({ success: false, error: "Sign in again to verify your identity." }, 401);
    const base64 = payloadSegment.replace(/-/g, "+").replace(/_/g, "/");
    const claims = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")));
    const authTime = Number(claims.auth_time);
    const now = Math.floor(Date.now() / 1000);
    if (!Number.isFinite(authTime) || authTime > now + 60 || now - authTime > 600) {
      return json({ success: false, error: "For your security, verify your identity again before deleting your account." }, 401);
    }

    // Staff accounts can hold operational access and must be handled by an
    // administrator to avoid orphaning access or interrupting operations.
    const { data: staffProfile, error: staffError } = await admin
      .from("admin_users")
      .select("id")
      .eq("user_id", userData.user.id)
      .maybeSingle();
    if (staffError) {
      console.error("Could not verify staff status before account deletion:", staffError);
      return json({ success: false, error: "We could not safely verify this account. Please contact support." }, 500);
    }
    if (staffProfile) return json({ success: false, error: "Staff accounts must be deleted by an administrator. Please contact support." }, 403);

    const { error: deletionError } = await admin.auth.admin.deleteUser(userData.user.id);
    if (deletionError) {
      console.error("Account deletion failed:", deletionError);
      return json({ success: false, error: "We could not delete your account. Please contact support." }, 500);
    }

    return json({ success: true });
  } catch (error) {
    console.error("Account deletion request failed:", error);
    return json({ success: false, error: "We could not delete your account. Please contact support." }, 500);
  }
});
