import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

function config() {
  const url = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !publishableKey || !secretKey) {
    throw new Error("Supabase is not configured. Add SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, and SUPABASE_SECRET_KEY to backend/.env.");
  }
  return { url, publishableKey, secretKey };
}

export function getSupabaseAuth() {
  const { url, publishableKey } = config();
  return createClient(url, publishableKey, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } });
}

// Backend-only: its secret key bypasses RLS. Never import this in React.
export function getSupabaseAdmin() {
  const { url, secretKey } = config();
  return createClient(url, secretKey, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } });
}
