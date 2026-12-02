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
  const reservationGuidanceText = isFinalPayment
    ? ""
    : "To revise your reservation, open My Bookings and select Revise Booking. If you need to cancel, submit your cancellation from My Bookings within 24 hours of your reservation payment. For help, reply to this email or contact support@jamupettransit.com.";
  const reservationGuidanceHtml = isFinalPayment
    ? ""
    : `<div style="margin:20px 0;padding:12px;border:1px solid #ead9b2;border-radius:8px;background:#fffaf0;overflow-wrap:anywhere;word-break:break-word"><h2 style="margin:0 0 8px;font-size:16px;color:#5f4820">Need to make a change?</h2><p style="margin:0 0 8px;line-height:1.6">To revise your reservation, open <a href="https://jamupettransit.com/bookings" style="color:#9b512f;overflow-wrap:anywhere">My Bookings</a> and select <strong>Revise Booking</strong>.</p><p style="margin:0;line-height:1.6">If you need to cancel, submit your cancellation from My Bookings within <strong>24 hours of your reservation payment</strong>. For help, reply to this email or contact <a href="mailto:support@jamupettransit.com" style="color:#9b512f;overflow-wrap:anywhere">support@jamupettransit.com</a>.</p></div>`;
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
    `<tr><td colspan="2" style="padding:10px 12px;border-bottom:1px solid #eee;overflow-wrap:anywhere;word-break:break-word"><span style="display:block;margin-bottom:3px;color:#666;font-size:12px">${escapeHtml(label)}</span><span style="display:block;color:#111;font-size:14px;line-height:1.5;overflow-wrap:anywhere;word-break:break-word">${escapeHtml(value)}</span></td></tr>`
  ).join("");
  const textBody = `Hello ${customerName || "there"},\n\nThank you for choosing Jamupet Transit. ${isFinalPayment ? "Your final payment was verified and your trip is fully paid." : "Your reservation payment was verified and your booking is confirmed."}\n\nBooking: #${shortId}\nService: ${booking.service_category || "Transport"}\nPickup: ${booking.pickup_location || "To be confirmed"}\nDestination: ${booking.destination_location || "To be confirmed"}\nDate and time: ${formattedDate} ${booking.pickup_time || "To be confirmed"}\nPassengers: ${booking.passengers ?? "To be confirmed"}\nVehicle: ${booking.vehicle_type || "To be confirmed"}${booking.flight_number ? `\nFlight: ${booking.flight_number}` : ""}\n${paymentLabel}: ${formattedAmount}\nPayment method: ${paymentMethod}\nPayment reference: ${reference}\n\n${reservationGuidanceText}\n\nManage your booking at https://jamupettransit.com/bookings.`;
  const htmlBody = `<html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#f9fafb;color:#111;font-family:Arial,sans-serif"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;background:#f9fafb"><tr><td align="center" style="padding:12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;border:1px solid #eee;border-radius:12px;overflow:hidden;background:#fff"><tr><td style="background:#B35A38;color:#fff;padding:18px 16px"><h1 style="margin:0;font-size:21px;line-height:1.3;overflow-wrap:anywhere">${heading}</h1></td></tr><tr><td style="padding:16px;font-size:14px;line-height:1.6"><p style="margin:0 0 12px">Hello ${displayName},</p><p style="margin:0 0 16px">Thank you for choosing Jamupet Transit. ${isFinalPayment ? "Your final payment was verified and your trip is fully paid." : "Your reservation payment was verified and your booking is confirmed."}</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;table-layout:fixed;border-collapse:collapse">${rows}</table><p style="margin:20px 0"><a href="https://jamupettransit.com/bookings" style="display:inline-block;max-width:100%;box-sizing:border-box;background:#B35A38;color:#fff;text-decoration:none;padding:12px 16px;border-radius:6px;font-weight:bold;overflow-wrap:anywhere">Manage booking</a></p>${reservationGuidanceHtml}<p style="margin:16px 0 0;font-size:12px;line-height:1.5;color:#777;overflow-wrap:anywhere">Questions? Contact <a href="mailto:support@jamupettransit.com" style="color:#9b512f">support@jamupettransit.com</a></p></td></tr></table></td></tr></table></body></html>`;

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
      text: textBody,
      html: htmlBody
    })
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`Resend API error (${response.status}): ${JSON.stringify(result)}`);
  }
  return result;
}
