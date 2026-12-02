import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, LoaderCircle, Send } from "lucide-react";
import { supabase } from "../lib/supabase";
import SEO from "../components/SEO";

const initialForm = { name: "", email: "", phone: "", requestType: "general", bookingReference: "", message: "" };

export default function SupportPage() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setStatus("submitting");
    setError("");
    try {
      const { data, error: submitError } = await supabase.functions.invoke("support-request", {
        body: {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          requestType: form.requestType,
          bookingReference: form.bookingReference.trim(),
          message: form.message.trim(),
        },
      });
      if (submitError) {
        // Edge Functions often return a structured { error } body alongside the
        // invocation error. Surface that message so configuration failures are
        // actionable instead of looking like a generic form failure.
        let responseMessage = "";
        const response = submitError.context;
        if (response && typeof response.clone === "function") {
          try {
            const responseBody = await response.clone().json();
            responseMessage = responseBody?.error || "";
          } catch { /* non-JSON response */ }
        } else if (response && typeof response === "object") {
          responseMessage = response.body?.error || "";
        }
        throw new Error(responseMessage || submitError.message || "Unable to send your request.");
      }
      if (!data?.success) throw new Error(data?.error || "The email service did not confirm delivery.");
      setStatus("success");
      setForm(initialForm);
    } catch (submitFailure) {
      console.error("Support request submission failed:", submitFailure);
      setError(submitFailure instanceof Error && submitFailure.message
        ? submitFailure.message
        : "We couldn't submit your request right now. Please try again in a moment.");
      setStatus("idle");
    }
  };

  const fieldClass = "mt-2 w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-[#B35A38] focus:ring-2 focus:ring-[#B35A38]/15";

  return (
    <main className="min-h-screen bg-[#FDFCFB] px-4 pb-20 pt-32 text-stone-800 sm:px-6 sm:pt-36">
      <SEO title="Contact Support | Jamupet Transit" description="Submit a booking question, complaint or service request to Jamupet Transit support." canonical="https://www.jamupettransit.com/support" />
      <section className="mx-auto max-w-3xl rounded-2xl border border-stone-200 bg-white px-6 py-8 shadow-sm sm:px-12 sm:py-12">
        <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-[#9b512f]"><ArrowLeft size={16} /> Back to Jamupet Transit</Link>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9b512f]">Jamupet Transit Solutions · Kenya</p>
        <h1 className="mt-3 font-serif text-3xl font-semibold text-stone-950 sm:text-4xl">How can we help?</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-600">Send us a question, complaint or request. Our support team will review your message and reply to the email address you provide.</p>

        {status === "success" ? (
          <div role="status" className="mt-8 rounded-xl border border-green-200 bg-green-50 p-6 text-green-900">
            <CheckCircle2 className="mb-3" size={28} />
            <h2 className="text-lg font-semibold">Your request has been sent</h2>
            <p className="mt-1 text-sm leading-6">Thank you for contacting Jamupet Transit. We’ll respond to the email address you provided.</p>
            <button onClick={() => setStatus("idle")} className="mt-4 text-sm font-semibold underline underline-offset-4">Send another request</button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-semibold text-stone-700">Your name<input className={fieldClass} name="name" autoComplete="name" value={form.name} onChange={update} maxLength={120} required /></label>
              <label className="block text-sm font-semibold text-stone-700">Email address<input className={fieldClass} name="email" type="email" autoComplete="email" value={form.email} onChange={update} maxLength={254} required /></label>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-semibold text-stone-700">Phone number <span className="font-normal text-stone-400">(optional)</span><input className={fieldClass} name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={update} maxLength={40} /></label>
              <label className="block text-sm font-semibold text-stone-700">What is this about?<select className={fieldClass} name="requestType" value={form.requestType} onChange={update}><option value="general">General question</option><option value="booking">Booking or trip</option><option value="payment">Payment or refund</option><option value="complaint">Complaint or feedback</option><option value="privacy">Privacy or personal data</option><option value="other">Other request</option></select></label>
            </div>
            <label className="block text-sm font-semibold text-stone-700">Booking reference <span className="font-normal text-stone-400">(optional)</span><input className={fieldClass} name="bookingReference" value={form.bookingReference} onChange={update} maxLength={80} /></label>
            <label className="block text-sm font-semibold text-stone-700">How can we help?<textarea className={`${fieldClass} min-h-36 resize-y`} name="message" value={form.message} onChange={update} maxLength={5000} required /></label>
            <p className="text-xs leading-5 text-stone-500">Please avoid including passwords, payment PINs or full card details. We’ll use your contact details to respond to this request. See our <Link to="/privacy" className="text-[#9b512f] underline">Privacy Policy</Link>.</p>
            {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
            <button type="submit" disabled={status === "submitting"} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#B35A38] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#914426] disabled:cursor-wait disabled:opacity-60">
              {status === "submitting" ? <><LoaderCircle className="animate-spin" size={17} /> Sending…</> : <><Send size={16} /> Submit request</>}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
