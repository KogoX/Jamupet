interface BookingConfirmation {
  booking: {
    id: string;
    pickup_location?: string | null;
    destination_location?: string | null;
    booking_date?: string | null;
    pickup_time?: string | null;
    passengers?: number | null;
    vehicle_type?: string | null;
    service_category?: string | null;
    flight_number?: string | null;
  };
  customerEmail: string;
  customerName?: string | null;
  paymentStage: string;
  paymentMethod: string;
  amountCents: number;
  reference: string;
}

const escapeHtml = (value: unknown) =>
  String(value ?? "—").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character] || character);

export async function sendBookingPaymentConfirmation({
  booking,
  customerEmail,
  customerName,
  paymentStage,
  paymentMethod,
  amountCents,
  reference
}: BookingConfirmation) {
  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  if (!resendApiKey) throw new Error("RESEND_API_KEY is not configured");
  if (!customerEmail) throw new Error("Booking customer has no email address");

  const isFinalPayment = paymentStage === "final";
  const bookingId = String(booking.id);
  const shortId = bookingId.slice(0, 8);
  const displayName = escapeHtml(customerName || "there");
  const paymentLabel = isFinalPayment ? "Final balance" : "Reservation payment";
  const heading = isFinalPayment ? "Booking fully paid" : "Booking reserved and payment received";
  const formattedDate = booking.booking_date
    ? new Date(`${booking.booking_date}T00:00:00`).toLocaleDateString("en-KE", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric"
      })
    : "To be confirmed";
  const formattedAmount = new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 2
  }).format(Number(amountCents || 0) / 100);
  const details = [
    ["Booking", `#${shortId}`],
    ["Service", booking.service_category || "Transport"],
    ["Pickup", booking.pickup_location],
    ["Destination", booking.destination_location],
    ["Date and time", `${formattedDate} · ${booking.pickup_time || "To be confirmed"}`],
    ["Passengers", booking.passengers ?? "—"],
    ["Vehicle", booking.vehicle_type || "To be confirmed"],
    ...(booking.flight_number ? [["Flight", booking.flight_number]] : []),
    [paymentLabel, formattedAmount],
    ["Payment method", paymentMethod],
    ["Payment reference", reference]
  ];
  const rows = details.map(([label, value]) =>
    `<tr><td style="padding:8px 12px;border-bottom:1px solid #eee;color:#666">${escapeHtml(label)}</td><td style="padding:8px 12px;border-bottom:1px solid #eee;color:#111">${escapeHtml(value)}</td></tr>`
  ).join("");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${resendApiKey}`,
      "Idempotency-Key": `booking-${bookingId}-${paymentStage}-${reference}`
    },
    body: JSON.stringify({
      from: "Jamupet Transit <booking@jamupettransit.com>",
      to: customerEmail,
      reply_to: "support@jamupettransit.com",
      subject: `${heading} — Booking #${shortId}`,
      text: `Hello ${customerName || "there"},\n\n${heading}.\nBooking: #${shortId}\n${paymentLabel}: ${formattedAmount}\nPayment method: ${paymentMethod}\nPayment reference: ${reference}\nPickup: ${booking.pickup_location || "—"}\nDestination: ${booking.destination_location || "—"}\nDate and time: ${formattedDate} ${booking.pickup_time || ""}\n\nManage your booking at https://jamupettransit.com/bookings.`,
      html: `<div style="font-family:Arial,sans-serif;background:#f9fafb;padding:24px;color:#111"><div style="max-width:600px;margin:auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #eee"><div style="background:#B35A38;color:#fff;padding:20px 24px"><h1 style="margin:0;font-size:21px">${heading}</h1></div><div style="padding:24px"><p>Hello ${displayName},</p><p>${isFinalPayment ? "Your final payment was verified and your trip is fully paid." : "Your payment was verified and your booking reservation is confirmed."}</p><table style="width:100%;border-collapse:collapse;font-size:14px">${rows}</table><p style="margin:20px 0"><a href="https://jamupettransit.com/bookings" style="background:#B35A38;color:#fff;text-decoration:none;padding:10px 16px;border-radius:6px">Manage booking</a></p><p style="font-size:12px;color:#777">Questions? Contact support@jamupettransit.com</p></div></div></div>`
    })
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`Resend API error (${response.status}): ${JSON.stringify(result)}`);
  }
  return result;
}
