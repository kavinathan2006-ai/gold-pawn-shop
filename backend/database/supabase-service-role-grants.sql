-- Run once in Supabase Dashboard > SQL Editor.
-- This fixes: permission denied for table loan_types (code 42501).
-- It grants access only to the server-side service_role, whose secret key must
-- never be sent to the browser or committed to Git.

grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
