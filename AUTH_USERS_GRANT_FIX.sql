-- Fix authenticated booking reads/inserts failing with:
-- "permission denied for table users" (SQLSTATE 42501).
-- Run this once in Supabase Dashboard > SQL Editor.
-- This grants SELECT on the Auth table to authenticated requests only;
-- it does not expose auth.users through the public Data API schema.
GRANT SELECT ON TABLE auth.users TO authenticated;
