import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const env = (name: string) => {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing required function secret: ${name}`);
  return value;
};
const isoDateInKolkata = (daysAhead: number) => {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const read = (type: string) => Number(parts.find((item) => item.type === type)?.value);
  const date = new Date(Date.UTC(read("year"), read("month") - 1, read("day") + daysAhead));
  return date.toISOString().slice(0, 10);
};

Deno.serve(async (request) => {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const supabase = createClient(env("SUPABASE_URL"), env("SUPABASE_SECRET_KEY"), { auth: { persistSession: false } });
    const { data: shops, error: shopsError } = await supabase.from("shops")
      .select("id, name, phone, reminder_days_before, timezone")
      .eq("reminder_automation_enabled", true);
    if (shopsError) throw shopsError;

    const results: Array<{ shopId: string; sent: number; skipped: number; failed: number }> = [];
    for (const shop of shops || []) {
      // This project uses Asia/Kolkata by default. A later version can calculate
      // each shop's date from shop.timezone when supporting multiple regions.
      const dueDate = isoDateInKolkata(Number(shop.reminder_days_before || 3));
      const { data: loans, error: loansError } = await supabase.from("loans")
        .select("id, loan_number, principal_balance, interest_rate_monthly, next_interest_due_date, customers!inner(id, full_name, mobile, whatsapp_number, whatsapp_opt_in)")
        .eq("shop_id", shop.id).eq("status", "ACTIVE").eq("next_interest_due_date", dueDate).eq("customers.whatsapp_opt_in", true);
      if (loansError) throw loansError;

      const summary = { shopId: shop.id, sent: 0, skipped: 0, failed: 0 };
      for (const loan of loans || []) {
        const customer = Array.isArray(loan.customers) ? loan.customers[0] : loan.customers;
        const amount = Number((Number(loan.principal_balance) * Number(loan.interest_rate_monthly) / 100).toFixed(2));
        const deduplicationKey = `PRE_DUE:${loan.id}:${dueDate}`;
        const { data: reminder, error: reminderError } = await supabase.from("whatsapp_reminders")
          .insert({ shop_id: shop.id, customer_id: customer.id, loan_id: loan.id, reminder_type: "PRE_DUE", due_date: dueDate, monthly_interest_amount: amount, status: "PROCESSING", deduplication_key: deduplicationKey })
          .select("id").single();
        if (reminderError) { summary.skipped += 1; continue; } // Already sent/claimed for this due date.

        try {
          const phone = String(customer.whatsapp_number || customer.mobile || "").replace(/\D/g, "");
          if (phone.length < 8 || phone.length > 15) throw new Error("Invalid customer WhatsApp number.");
          const response = await fetch(`https://graph.facebook.com/${Deno.env.get("WHATSAPP_GRAPH_API_VERSION") || "v27.0"}/${env("WHATSAPP_PHONE_NUMBER_ID")}/messages`, {
            method: "POST", headers: { Authorization: `Bearer ${env("WHATSAPP_ACCESS_TOKEN")}`, "Content-Type": "application/json" },
            body: JSON.stringify({ messaging_product: "whatsapp", to: phone, type: "template", template: { name: env("WHATSAPP_REMINDER_TEMPLATE"), language: { code: Deno.env.get("WHATSAPP_TEMPLATE_LANGUAGE") || "en_US" }, components: [{ type: "body", parameters: [
              { type: "text", text: customer.full_name }, { type: "text", text: shop.name }, { type: "text", text: loan.loan_number },
              { type: "text", text: dueDate }, { type: "text", text: `₹${amount.toFixed(2)}` }, { type: "text", text: shop.phone || "" },
            ] }] } }),
          });
          const message = await response.json().catch(() => ({}));
          if (!response.ok) throw new Error(message?.error?.message || "Meta rejected the message.");
          await supabase.from("whatsapp_reminders").update({ status: "SENT", provider_message_id: message?.messages?.[0]?.id || null, sent_at: new Date().toISOString() }).eq("id", reminder.id);
          summary.sent += 1;
        } catch (error) {
          await supabase.from("whatsapp_reminders").update({ status: "FAILED", error_message: error instanceof Error ? error.message : "Unknown send failure" }).eq("id", reminder.id);
          summary.failed += 1;
        }
      }
      results.push(summary);
    }
    return json({ success: true, results });
  } catch (error) {
    console.error(error);
    return json({ success: false, message: error instanceof Error ? error.message : "Reminder job failed." }, 500);
  }
});
