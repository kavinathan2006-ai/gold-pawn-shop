// Compatibility export for backend code that imports the database module.
// Supabase manages PostgreSQL, so use its client rather than a MySQL pool.
export { getSupabaseAdmin as default } from "./supabase.js";
