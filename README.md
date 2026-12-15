# Roam Kenya

Roam Kenya is a React + Vite booking platform for airport transfers and travel services in Kenya. It offers instant quotes, reservations with partial payments, real-time flight tracking, and admin/agent workflows for dispatch and customer support. Payments are handled via Paystack and M-Pesa (Daraja), with optional cash pay‑later confirmation.

## What it offers

- Multi‑service booking (airport, hotel, intercity, wedding travel, safari tours)
- Pricing and reservation flow with partial payments
- M‑Pesa STK push and Paystack card/bank payments
- Cash pay‑later with admin confirmation
- Real‑time flight tracking updates
- Admin dashboards for bookings, drivers, and agents

## Conceptual diagram

```mermaid
flowchart LR
  Customer[Customer Web App] -->|Book + Pay| Payments[Paystack / M-Pesa / Cash]
  Customer -->|Booking details| Supabase[(Supabase DB)]
  Payments -->|Verify & Update| Edge[Supabase Edge Functions]
  Edge --> Supabase
  Supabase -->|Realtime updates| Customer
  Admin[Admin & Agent Portal] -->|Manage bookings| Supabase
```

## Development

```bash
npm install
npm run dev
```

## Google sign-in and One Tap

Google One Tap uses Google Identity Services to return an ID token, which is exchanged directly for a Supabase session. It does not need Google API scopes or the OAuth implicit grant. To enable it:

1. Create a Google OAuth **Web application** client in Google Cloud Console and add the app's local and production hostnames as authorized JavaScript origins.
2. Enable the Google provider in Supabase Authentication and configure it with that OAuth client ID and client secret. Add the Supabase callback URL shown in the provider settings to the Google client's authorized redirect URIs.
3. Set `VITE_GOOGLE_CLIENT_ID` to the same Google client ID in the Vite environment, then restart/redeploy the app.

The Google button is rendered as a fallback whenever browser settings suppress the One Tap prompt. If the Google client ID is not configured in Vite, the app keeps its existing Supabase OAuth redirect sign-in button.

## Booking payment confirmation emails

Paid booking confirmations are sent server-side after Paystack or M-Pesa payment verification. Configure `RESEND_API_KEY` as a Supabase Edge Function secret, verify `jamupettransit.com` in Resend, and ensure the `booking@jamupettransit.com` sender is authorized. Deploy the `verify-payment`, `mpesa-stk-callback`, and `mpesa-verify-receipt` Edge Functions after changing their code. Email delivery failures are logged and do not reverse a verified payment; the Paystack flow also reports when the email could not be sent.

## Support form email delivery

The `/support` form sends requests through the `support-request` Supabase Edge Function and Resend. To configure or repair delivery:

1. In Resend, verify the `jamupettransit.com` sending domain and confirm `booking@jamupettransit.com` is an authorized sender. The support mailbox `support@jamupettransit.com` must also be able to receive mail.
2. Set the Resend API key as a Supabase Edge Function secret (do not add it to a `VITE_*` frontend variable): `supabase secrets set RESEND_API_KEY=re_...`.
3. Deploy the function: `supabase functions deploy support-request`.
4. Submit the support form and check the browser Network panel for the `support-request` response if it fails. Supabase function logs and the Resend email log show the provider-side reason.

The function sends to `support@jamupettransit.com` with the visitor's address as `Reply-To`. A success message is shown only after Resend accepts the message. For local Supabase development, set the same secret for the local Edge Function runtime and run the function stack; local email delivery still depends on reaching Resend.

## Password reset email

Password reset requests are handled by the `request-password-reset` Supabase Edge Function. It creates a single-use recovery link through Supabase Auth and sends a Jamupet Transit branded email through Resend. The recovery destination is pinned to `https://jamupettransit.com/reset-password`. Configure `RESEND_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` as Edge Function secrets (never expose the service role key to the browser), deploy with `supabase functions deploy request-password-reset`, and add `https://jamupettransit.com/**` to the production Supabase project's Auth URL Configuration redirect allow list (also add `https://www.jamupettransit.com/**` if the `www` host is used). Supabase Auth's configured recovery-link expiry determines how long each link remains valid.

## Build

```bash
npm run build
```

## Search indexing

See [docs/google-search-console.md](docs/google-search-console.md) for the page keyword map, sitemap and image indexing, and Google Search Console workflow.
