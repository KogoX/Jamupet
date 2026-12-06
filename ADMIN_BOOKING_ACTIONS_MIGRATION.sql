-- Admin booking status overrides and payment reversal audit trail.
-- Run this migration in Supabase SQL Editor before deploying admin-booking-action.
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS admin_action_history JSONB NOT NULL DEFAULT '[]'::jsonb;
