const graphVersion = () => process.env.WHATSAPP_GRAPH_API_VERSION || "v27.0";

function configuration() {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const templateName = process.env.WHATSAPP_REMINDER_TEMPLATE;
  if (!phoneNumberId || !accessToken || !templateName) {
    throw Object.assign(new Error("WhatsApp is not configured. Add WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_ACCESS_TOKEN, and WHATSAPP_REMINDER_TEMPLATE to backend/.env."), { status: 503 });
  }
  return { phoneNumberId, accessToken, templateName, language: process.env.WHATSAPP_TEMPLATE_LANGUAGE || "en_US" };
}

export function normalizeWhatsAppNumber(value) {
  const phone = String(value || "").replace(/\D/g, "");
  // Meta expects an international number without +, spaces, or leading zero.
  return phone.length >= 8 && phone.length <= 15 ? phone : null;
}

export function monthlyInterest(loan) {
  return Number((Number(loan.principal_balance || 0) * Number(loan.interest_rate_monthly || 0) / 100).toFixed(2));
}

export async function sendInterestReminder({ phone, customerName, shopName, shopPhone, loanNumber, dueDate, amount }) {
  const destination = normalizeWhatsAppNumber(phone);
  if (!destination) throw Object.assign(new Error("Customer does not have a valid international WhatsApp number."), { status: 400 });
  const { phoneNumberId, accessToken, templateName, language } = configuration();
  const response = await fetch(`https://graph.facebook.com/${graphVersion()}/${phoneNumberId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: destination,
      type: "template",
      template: {
        name: templateName,
        language: { code: language },
        // Your approved Meta template must use these six body parameters in this order.
        components: [{ type: "body", parameters: [
          { type: "text", text: customerName }, { type: "text", text: shopName },
          { type: "text", text: loanNumber }, { type: "text", text: dueDate },
          { type: "text", text: `₹${Number(amount).toFixed(2)}` }, { type: "text", text: shopPhone || "" },
        ] }],
      },
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(result?.error?.message || "WhatsApp message was rejected by Meta."), { status: 502 });
  return result?.messages?.[0]?.id || null;
}
