# WhatsApp monthly-interest reminders

This feature sends an approved WhatsApp template **three days before** a loan's
`next_interest_due_date`. The automation is off by default and sends only to a
customer who has opted in (`whatsapp_opt_in = true`).

## Before you deploy

1. Create the Supabase project and set `SUPABASE_*` values in `backend/.env`.
2. Run `backend/database/schema.sql` in Supabase SQL Editor. It creates the
   reminder tables and Row Level Security policies.
3. Create a Meta Business portfolio, WhatsApp Business Account, and a Cloud API
   phone number. Collect the phone-number ID and a permanent system-user token.
4. Submit this Meta utility template and wait for approval:

   ```text
   Dear {{1}},

   This is a reminder from {{2}}.
   Loan number: {{3}}
   Monthly interest due date: {{4}}
   Monthly interest amount: {{5}}

   Please pay your monthly interest on or before the due date.
   For assistance, contact {{6}}.
   ```

   Use the exact approved template name as `WHATSAPP_REMINDER_TEMPLATE`.
   The backend and Edge Function send six body parameters in this same order.

5. Add these values to `backend/.env` and to Supabase Edge Function Secrets:

   ```text
   WHATSAPP_GRAPH_API_VERSION=v27.0
   WHATSAPP_PHONE_NUMBER_ID=...
   WHATSAPP_ACCESS_TOKEN=...
   WHATSAPP_REMINDER_TEMPLATE=gold_pawn_interest_reminder
   WHATSAPP_TEMPLATE_LANGUAGE=en_US
   ```

## Deploy the scheduled function

Install the Supabase CLI, sign in, link the project, set the secrets, then deploy:

```powershell
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase secrets set WHATSAPP_PHONE_NUMBER_ID=VALUE WHATSAPP_ACCESS_TOKEN=VALUE WHATSAPP_REMINDER_TEMPLATE=gold_pawn_interest_reminder WHATSAPP_TEMPLATE_LANGUAGE=en_US WHATSAPP_GRAPH_API_VERSION=v27.0
npx supabase functions deploy send-whatsapp-reminders
```

Run `backend/database/whatsapp-reminder-cron.sql` in Supabase SQL Editor after
replacing its placeholders. It schedules the job daily at 9:00 AM India time.

## Admin controls and manual sending

Protected API endpoints:

```text
GET /api/reminder-settings
PUT /api/reminder-settings
POST /api/loans/:loanId/reminders/manual
```

`PUT /api/reminder-settings` accepts:

```json
{
  "whatsappRemindersEnabled": true,
  "reminderAutomationEnabled": true,
  "reminderDaysBefore": 3
}
```

Only `OWNER` and `MANAGER` can change settings; `OWNER`, `MANAGER`, and `STAFF`
can manually send a reminder. Manual sends are written to `whatsapp_reminders`.

## Consent and due-date rules

- Obtain clear customer consent before setting `whatsapp_opt_in` to `true`.
- Store WhatsApp numbers internationally, for example `919876543210`.
- Set `next_interest_due_date` for every active loan.
- Advance that date when the monthly interest is settled; do not calculate it
  from `last_interest_accrual_date`.
- Check reminder history in `whatsapp_reminders` before troubleshooting.
