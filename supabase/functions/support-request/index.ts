import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}[character] ?? character));

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ success: false, error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const payload = await req.json();
    const name = typeof payload.name === "string" ? payload.name.trim() : "";
    const email = typeof payload.email === "string" ? payload.email.trim() : "";
    const phone = typeof payload.phone === "string" ? payload.phone.trim() : "";
    const requestType = typeof payload.requestType === "string" ? payload.requestType : "general";
    const bookingReference = typeof payload.bookingReference === "string" ? payload.bookingReference.trim() : "";
    const message = typeof payload.message === "string" ? payload.message.trim() : "";
    const allowedTypes = ["general", "booking", "payment", "complaint", "privacy", "other"];

    if (name.length < 2 || name.length > 120) throw new Error("Enter a valid name.");
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
    if (phone.length > 40 || bookingReference.length > 80) throw new Error("One of the fields is too long.");
    if (!allowedTypes.includes(requestType)) throw new Error("Select a valid request type.");
    if (message.length < 10 || message.length > 5000) throw new Error("Your message must be between 10 and 5,000 characters.");

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) throw new Error("Support email is temporarily unavailable.");

    const labels: Record<string, string> = {
      general: "General question",
      booking: "Booking or trip",
      payment: "Payment or refund",
      complaint: "Complaint or feedback",
      privacy: "Privacy or personal data",
      other: "Other request",
    };
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safePhone = escapeHtml(phone || "Not provided");
    const safeReference = escapeHtml(bookingReference || "Not provided");
    const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");
    const subject = `[${labels[requestType]}] Website support request`;

    let response: Response;
    try {
      response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${resendApiKey}` },
        body: JSON.stringify({
        from: "Jamupet Transit Support <booking@jamupettransit.com>",
        to: ["support@jamupettransit.com"],
        reply_to: email,
        subject,
        html: `<div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#1c1917"><div style="background:#B35A38;color:#fff;padding:20px 24px"><h1 style="margin:0;font-size:20px">New website support request</h1></div><div style="padding:24px;border:1px solid #e7e5e4"><p><strong>Type:</strong> ${labels[requestType]}</p><p><strong>Name:</strong> ${safeName}</p><p><strong>Email:</strong> ${safeEmail}</p><p><strong>Phone:</strong> ${safePhone}</p><p><strong>Booking reference:</strong> ${safeReference}</p><hr style="border:0;border-top:1px solid #e7e5e4;margin:20px 0"><p style="white-space:normal;line-height:1.6">${safeMessage}</p></div></div>`,
        text: `New website support request\n\nType: ${labels[requestType]}\nName: ${name}\nEmail: ${email}\nPhone: ${phone || "Not provided"}\nBooking reference: ${bookingReference || "Not provided"}\n\nMessage:\n${message}`,
        }),
      });
    } catch (deliveryError) {
      console.error("Support email request could not reach Resend:", deliveryError);
      throw new Error("Our email service could not be reached. Please try again shortly.");
    }
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("Support email delivery failed:", result);
      if (response.status === 401 || response.status === 403) {
        throw new Error("Our support email is not configured correctly. Please contact us at support@jamupettransit.com.");
      }
      if (response.status === 422) {
        throw new Error("Our support email sender is not authorized. Please contact us at support@jamupettransit.com.");
      }
      throw new Error("Support email is temporarily unavailable. Please try again or contact support@jamupettransit.com.");
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to submit your request.";
    const isValidationError = ["Enter a valid", "One of the fields", "Select a valid", "Your message"].some((prefix) => message.startsWith(prefix));
    return new Response(JSON.stringify({ success: false, error: message }), {
      status: isValidationError ? 400 : 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
