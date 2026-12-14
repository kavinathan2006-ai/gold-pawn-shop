import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { randomUUID } from "node:crypto";
import { getSupabaseAdmin, getSupabaseAuth } from "./config/supabase.js";
import { requireAuth, requireRole } from "./middleware/auth.js";
import { monthlyInterest, sendInterestReminder } from "./services/whatsapp.js";

dotenv.config();
const app = express();
const port = Number(process.env.PORT) || 5000;
const allowedOrigins = ["http://localhost:5173", "http://127.0.0.1:5173", process.env.CLIENT_URL].filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "1mb" }));

const validEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ""));
const validPassword = (password) => typeof password === "string" && password.length >= 8;
const mapUser = (user) => ({ id: user.id, shopId: user.shop_id, name: user.full_name, email: user.email, role: user.role });
const mapProfile = (shop) => ({
  shopName: shop.name || "", ownerName: shop.owner_name || "", phone: shop.phone || "",
  alternatePhone: shop.alternate_phone || "", email: shop.email || "", address: shop.address || "",
  gstNumber: shop.gst_license_number || "", defaultInterestRate: shop.default_interest_rate ?? "",
  loanMaturityMonths: shop.default_maturity_months ?? "", whatsappReminders: Boolean(shop.whatsapp_reminders_enabled),
});
const dateKey = (value) => new Date(value).toISOString().slice(0, 10);
const nextMonth = (date) => {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCMonth(value.getUTCMonth() + 1);
  return dateKey(value);
};
const loanNumber = () => `LN-${Date.now()}-${randomUUID().slice(0, 6).toUpperCase()}`;
const transactionNumber = () => `TXN-${Date.now()}-${randomUUID().slice(0, 6).toUpperCase()}`;

function mapLoan(row) {
  const customer = Array.isArray(row.customers) ? row.customers[0] : row.customers;
  const loanType = Array.isArray(row.loan_types) ? row.loan_types[0] : row.loan_types;
  const item = Array.isArray(row.pledged_items) ? row.pledged_items[0] : row.pledged_items;
  return {
    id: row.id, loanNumber: row.loan_number || `LOAN-${String(row.id).slice(0, 8).toUpperCase()}`, customerName: customer?.full_name || "", customerImage: customer?.customer_photo_url || "",
    mobile: customer?.mobile || "", whatsapp: customer?.whatsapp_number || "", whatsappOptIn: Boolean(customer?.whatsapp_opt_in), loanType: loanType?.name || "",
    purity: item?.purity || "", itemType: item?.item_type || "", weight: Number(item?.weight_grams || 0),
    goldRate: Number(item?.rate_per_gram || 0), loanAmount: Number(row.principal_amount || 0),
    interestRate: Number(row.interest_rate_monthly || 0), loanDate: row.loan_date,
    principalBalance: Number(row.principal_balance || 0), pendingInterest: Number(row.pending_interest || 0),
    totalPaid: Number(row.total_paid || 0), lastInterestDate: row.last_interest_accrual_date,
    nextInterestDueDate: row.next_interest_due_date, status: row.status?.[0] + row.status?.slice(1).toLowerCase(),
    description: row.notes || "", ledger: (row.loan_transactions || [])
      .slice().sort((a, b) => String(a.transaction_date).localeCompare(String(b.transaction_date)))
      .map((entry) => ({
        date: entry.transaction_date,
        type: entry.transaction_type === "LOAN_DISBURSEMENT" ? "Loan"
          : entry.transaction_type === "INTEREST_ACCRUAL" ? "Interest"
          : entry.transaction_type === "PAYMENT" ? `Payment (${entry.payment_scope || "Both"})`
          : entry.transaction_type,
        payment: Number(entry.payment_amount || 0),
        interestAdded: Number(entry.interest_added || 0),
        interestPaid: Number(entry.interest_paid || 0),
        principalPaid: Number(entry.principal_paid || 0),
        balance: Number(entry.principal_balance_after || 0),
        pendingInterestAfter: Number(entry.pending_interest_after || 0),
      })),
  };
}

async function loadLoans(shopId) {
  const { data, error } = await getSupabaseAdmin().from("loans")
    .select("*, customers(full_name,mobile,whatsapp_number,whatsapp_opt_in,customer_photo_url), loan_types(name), pledged_items(purity,item_type,weight_grams,rate_per_gram), loan_transactions(transaction_date,transaction_type,payment_scope,payment_amount,interest_added,interest_paid,principal_paid,principal_balance_after,pending_interest_after,created_at)")
    .eq("shop_id", shopId).order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(mapLoan);
}

const roundMoney = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;
const interestAmount = (loan) => roundMoney(Number(loan.principal_balance || 0) * Number(loan.interest_rate_monthly || 0) / 100);

async function accrueLoanInterest(admin, loan, userId, today = dateKey(new Date())) {
  let dueDate = loan.next_interest_due_date;
  let pending = Number(loan.pending_interest || 0);
  let lastDate = loan.last_interest_accrual_date;
  let changed = false;
  while (loan.status === "ACTIVE" && dueDate && dueDate <= today) {
    const added = interestAmount(loan);
    pending = roundMoney(pending + added);
    const { error: transactionError } = await admin.from("loan_transactions").insert({
      loan_id: loan.id, transaction_number: transactionNumber(), transaction_date: dueDate,
      transaction_type: "INTEREST_ACCRUAL", interest_added: added,
      principal_balance_after: Number(loan.principal_balance || 0), pending_interest_after: pending,
      created_by_user_id: userId,
    });
    if (transactionError) throw transactionError;
    lastDate = dueDate;
    dueDate = nextMonth(dueDate);
    changed = true;
  }
  if (changed) {
    const { error } = await admin.from("loans").update({
      pending_interest: pending, last_interest_accrual_date: lastDate,
      next_interest_due_date: dueDate, updated_at: new Date().toISOString(),
    }).eq("id", loan.id).eq("shop_id", loan.shop_id);
    if (error) throw error;
  }
  return changed;
}

app.get("/api/health", (_req, res) => {
  res.status(200).json({ success: true, message: "Gold Pawn Shop API is running" });
});

// Read-only connection check. It proves the backend credentials can access
// the Supabase database without exposing any project credentials.
app.get("/api/health/supabase", async (_req, res) => {
  try {
    const { error } = await getSupabaseAdmin().from("loan_types").select("id").limit(1);
    if (error) throw error;
    res.status(200).json({ success: true, message: "Supabase database connection is working" });
  } catch (error) {
    console.error(error);
    res.status(503).json({ success: false, message: "Supabase database connection failed. Check backend/.env keys." });
  }
});

// Used by the React app to decide whether to show initial owner setup or sign-in.
app.get("/api/setup/status", async (_req, res, next) => {
  try {
    const { data, error } = await getSupabaseAdmin().from("shops").select("id").limit(1);
    if (error) throw error;
    res.json({ success: true, hasShop: Boolean(data?.length) });
  } catch (error) { next(error); }
});

// This creates a new independent pawn-shop workspace and its OWNER account.
// Supabase Dashboard controls whether email confirmation is required.
app.post("/api/auth/signup", async (req, res, next) => {
  try {
    const fullName = String(req.body.fullName || "").trim();
    const shopName = String(req.body.shopName || "").trim();
    const phone = String(req.body.phone || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = req.body.password;
    if (!fullName || !shopName || !validEmail(email) || !validPassword(password)) {
      return res.status(400).json({ success: false, message: "Provide a name, shop name, valid email, and password of at least 8 characters." });
    }

    const { data: signUp, error: signUpError } = await getSupabaseAuth().auth.signUp({
      email, password, options: { data: { full_name: fullName }, emailRedirectTo: process.env.CLIENT_URL },
    });
    if (signUpError || !signUp.user) return res.status(400).json({ success: false, message: signUpError?.message || "Could not create account." });

    const admin = getSupabaseAdmin();
    const { data: existing } = await admin.from("users").select("id").eq("id", signUp.user.id).maybeSingle();
    if (existing) return res.status(409).json({ success: false, message: "This account already has a pawn-shop workspace." });

    const { data: shop, error: shopError } = await admin.from("shops").insert({ name: shopName, owner_name: fullName, phone: phone || null, email }).select("id").single();
    if (shopError) throw shopError;
    const { data: user, error: userError } = await admin
      .from("users")
      .insert({ id: signUp.user.id, shop_id: shop.id, full_name: fullName, email, role: "OWNER" })
      .select("id, shop_id, full_name, email, role")
      .single();
    if (userError) throw userError;

    res.status(201).json({
      success: true,
      message: signUp.session ? "Account created." : "Account created. Check your email to confirm it before signing in.",
      user: mapUser(user), session: signUp.session,
    });
  } catch (error) { next(error); }
});

app.post("/api/auth/signin", async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = req.body.password;
    if (!validEmail(email) || typeof password !== "string") return res.status(400).json({ success: false, message: "Enter your email and password." });

    const { data, error } = await getSupabaseAuth().auth.signInWithPassword({ email, password });
    if (error || !data.session) return res.status(401).json({ success: false, message: error?.message || "Email or password is incorrect." });

    const admin = getSupabaseAdmin();
    const { data: user, error: profileError } = await admin.from("users").select("id, shop_id, full_name, email, role, is_active").eq("id", data.user.id).single();
    if (profileError || !user?.is_active) return res.status(403).json({ success: false, message: "Your account is not ready or is inactive." });

    await admin.from("users").update({ last_login_at: new Date().toISOString() }).eq("id", user.id);
    res.json({ success: true, user: mapUser(user), session: data.session });
  } catch (error) { next(error); }
});

app.post("/api/auth/forgot-password", async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    if (!validEmail(email)) return res.status(400).json({ success: false, message: "Enter a valid email." });
    const { error } = await getSupabaseAuth().auth.resetPasswordForEmail(email, { redirectTo: `${process.env.CLIENT_URL}/reset-password` });
    if (error) throw error;
    res.json({ success: true, message: "If the account exists, a password-reset email has been sent." });
  } catch (error) { next(error); }
});

app.post("/api/auth/reset-password", async (req, res, next) => {
  try {
    const accessToken = String(req.body.accessToken || req.body.token || "");
    const password = req.body.password;
    if (!accessToken || !validPassword(password)) return res.status(400).json({ success: false, message: "A valid reset link and password of at least 8 characters are required." });
    const { data, error } = await getSupabaseAuth().auth.getUser(accessToken);
    if (error || !data?.user) return res.status(401).json({ success: false, message: "This reset link is invalid or expired." });
    const { error: updateError } = await getSupabaseAdmin().auth.admin.updateUserById(data.user.id, { password });
    if (updateError) throw updateError;
    res.json({ success: true, message: "Password updated. You can sign in now." });
  } catch (error) { next(error); }
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  getSupabaseAdmin().from("shops").select("*").eq("id", req.user.shopId).single()
    .then(({ data, error }) => {
      if (error) throw error;
      res.json({ success: true, user: mapUser({ id: req.user.id, shop_id: req.user.shopId, full_name: req.user.name, email: req.user.email, role: req.user.role }), profile: mapProfile(data) });
    })
    .catch((error) => res.status(500).json({ success: false, message: error.message || "Could not load shop profile." }));
});

app.get("/api/loans", requireAuth, async (req, res, next) => {
  try { res.json({ success: true, loans: await loadLoans(req.user.shopId) }); }
  catch (error) { next(error); }
});

app.post("/api/loans/accrue-interest", requireAuth, requireRole("OWNER", "MANAGER", "STAFF"), async (req, res, next) => {
  try {
    const admin = getSupabaseAdmin();
    const { data: loans, error } = await admin.from("loans").select("*")
      .eq("shop_id", req.user.shopId).eq("status", "ACTIVE");
    if (error) throw error;
    for (const loan of loans || []) await accrueLoanInterest(admin, loan, req.user.id);
    res.json({ success: true, loans: await loadLoans(req.user.shopId) });
  } catch (error) { next(error); }
});

app.put("/api/shop-profile", requireAuth, requireRole("OWNER", "MANAGER"), async (req, res, next) => {
  try {
    const p = req.body || {};
    const updates = {
      name: String(p.shopName || "").trim(), owner_name: String(p.ownerName || "").trim() || null,
      phone: String(p.phone || "").trim() || null, alternate_phone: String(p.alternatePhone || "").trim() || null,
      email: String(p.email || "").trim() || null, address: String(p.address || "").trim() || null,
      gst_license_number: String(p.gstNumber || "").trim() || null,
      default_interest_rate: p.defaultInterestRate === "" ? null : Number(p.defaultInterestRate),
      default_maturity_months: p.loanMaturityMonths === "" ? null : Number(p.loanMaturityMonths),
      whatsapp_reminders_enabled: Boolean(p.whatsappReminders), updated_at: new Date().toISOString(),
    };
    if (!updates.name) return res.status(400).json({ success: false, message: "Shop Name is required." });
    const { data, error } = await getSupabaseAdmin().from("shops").update(updates)
      .eq("id", req.user.shopId).select("*").single();
    if (error) throw error;
    res.json({ success: true, profile: mapProfile(data) });
  } catch (error) { next(error); }
});

app.post("/api/loans/:loanId/payments", requireAuth, requireRole("OWNER", "MANAGER", "STAFF"), async (req, res, next) => {
  try {
    const amount = roundMoney(req.body.amount);
    const paymentType = String(req.body.paymentType || "Both");
    if (!(amount > 0) || !["Interest", "Principal", "Both"].includes(paymentType)) {
      return res.status(400).json({ success: false, message: "Enter a valid payment amount and payment type." });
    }
    const admin = getSupabaseAdmin();
    const { data: loan, error: loanError } = await admin.from("loans").select("*")
      .eq("id", req.params.loanId).eq("shop_id", req.user.shopId).single();
    if (loanError || !loan) return res.status(404).json({ success: false, message: "Loan not found." });
    if (loan.status !== "ACTIVE") return res.status(409).json({ success: false, message: "This loan is not active." });
    await accrueLoanInterest(admin, loan, req.user.id);
    const { data: current, error: currentError } = await admin.from("loans").select("*").eq("id", loan.id).single();
    if (currentError) throw currentError;
    const pending = roundMoney(current.pending_interest);
    const principal = roundMoney(current.principal_balance);
    const maximum = paymentType === "Interest" ? pending : paymentType === "Principal" ? principal : roundMoney(pending + principal);
    if (amount > maximum) return res.status(400).json({ success: false, message: `Payment cannot exceed ₹${maximum.toFixed(2)}.` });
    const interestPaid = paymentType === "Principal" ? 0 : Math.min(amount, pending);
    const principalPaid = paymentType === "Interest" ? 0 : roundMoney(amount - interestPaid);
    if (principalPaid > principal) return res.status(400).json({ success: false, message: "Principal payment exceeds the balance." });
    const nextPending = roundMoney(pending - interestPaid);
    const nextPrincipal = roundMoney(principal - principalPaid);
    const nextTotalPaid = roundMoney(Number(current.total_paid || 0) + amount);
    const nextStatus = nextPrincipal === 0 && nextPending === 0 ? "CLOSED" : "ACTIVE";
    const { error: transactionError } = await admin.from("loan_transactions").insert({
      loan_id: current.id, transaction_number: transactionNumber(), transaction_date: dateKey(new Date()),
      transaction_type: "PAYMENT", payment_scope: paymentType.toUpperCase(), payment_amount: amount,
      interest_paid: interestPaid, principal_paid: principalPaid, principal_balance_after: nextPrincipal,
      pending_interest_after: nextPending, created_by_user_id: req.user.id,
    });
    if (transactionError) throw transactionError;
    const { error: updateError } = await admin.from("loans").update({
      principal_balance: nextPrincipal, pending_interest: nextPending, total_paid: nextTotalPaid,
      status: nextStatus, closed_at: nextStatus === "CLOSED" ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    }).eq("id", current.id).eq("shop_id", req.user.shopId);
    if (updateError) throw updateError;
    res.json({
      success: true,
      payment: { date: dateKey(new Date()), payment: amount, interestPaid, principalPaid, principalBalanceAfter: nextPrincipal, pendingInterestAfter: nextPending },
      loans: await loadLoans(req.user.shopId),
    });
  } catch (error) { next(error); }
});

app.put("/api/loans/:loanId", requireAuth, requireRole("OWNER", "MANAGER", "STAFF"), async (req, res, next) => {
  try {
    const p = req.body || {};
    const admin = getSupabaseAdmin();
    const customerName = String(p.customerName || "").trim();
    const mobile = String(p.mobile || "").trim();
    const amount = Number(p.loanAmount);
    const rate = Number(p.interestRate);
    const weight = Number(p.weight);
    const itemRate = Number(p.goldRate);
    const typeCode = String(p.loanType || "").trim().toUpperCase();
    if (!customerName || !mobile || !["GOLD", "SILVER"].includes(typeCode) || !p.purity || !p.itemType || !p.loanDate || !(amount > 0) || rate < 0 || !(weight > 0) || itemRate < 0) {
      return res.status(400).json({ success: false, message: "Complete valid customer, loan, and pledged-item details are required." });
    }
    const { data: loan, error: loanError } = await admin.from("loans")
      .select("id, customer_id, principal_amount, pending_interest, total_paid, loan_date")
      .eq("id", req.params.loanId).eq("shop_id", req.user.shopId).single();
    if (loanError || !loan) return res.status(404).json({ success: false, message: "Loan not found." });
    const hasPayments = Number(loan.total_paid || 0) > 0;
    if (hasPayments && amount !== Number(loan.principal_amount)) {
      return res.status(409).json({ success: false, message: "Loan amount cannot be changed after a payment has been recorded." });
    }
    const { error: customerError } = await admin.from("customers").update({
      full_name: customerName, mobile,
        whatsapp_number: String(p.whatsapp || "").trim() || null, whatsapp_opt_in: Boolean(p.whatsappOptIn), whatsapp_opt_in_at: p.whatsappOptIn ? new Date().toISOString() : null, customer_photo_url: p.customerImage || null, updated_at: new Date().toISOString(),
    }).eq("id", loan.customer_id);
    if (customerError) throw customerError;
    const loanUpdates = {
      loan_date: p.loanDate, interest_rate_monthly: rate,
      notes: String(p.description || "").trim() || null,
      next_interest_due_date: Number(loan.pending_interest || 0) === 0 && loan.loan_date !== p.loanDate ? nextMonth(p.loanDate) : undefined,
      updated_at: new Date().toISOString(),
    };
    if (!hasPayments) {
      loanUpdates.principal_amount = amount;
      loanUpdates.principal_balance = amount;
    }
    Object.keys(loanUpdates).forEach((key) => loanUpdates[key] === undefined && delete loanUpdates[key]);
    const { error: loanUpdateError } = await admin.from("loans").update(loanUpdates).eq("id", loan.id);
    if (loanUpdateError) throw loanUpdateError;
    const { error: itemError } = await admin.from("pledged_items").update({
      metal_type: typeCode, purity: String(p.purity).trim(), item_type: String(p.itemType).trim(),
      weight_grams: weight, rate_per_gram: itemRate,
      description: String(p.description || "").trim() || null, updated_at: new Date().toISOString(),
    }).eq("loan_id", loan.id);
    if (itemError) throw itemError;
    res.json({ success: true, loans: await loadLoans(req.user.shopId) });
  } catch (error) { next(error); }
});

// Creates the customer, loan, collateral item, and opening ledger transaction.
// The backend service role is used only after the signed-in user's shop is verified.
app.post("/api/loans", requireAuth, requireRole("OWNER", "MANAGER", "STAFF"), async (req, res, next) => {
  let customerId = null;
  let createdCustomer = false;
  let loanId = null;
  try {
    const p = req.body;
    const customerName = String(p.customerName || "").trim();
    const mobile = String(p.mobile || "").trim();
    const typeCode = String(p.loanType || "").trim().toUpperCase();
    const amount = Number(p.loanAmount);
    const rate = Number(p.interestRate);
    const weight = Number(p.weight);
    const itemRate = Number(p.goldRate);
    if (!customerName || !mobile || !["GOLD", "SILVER"].includes(typeCode) || !p.purity || !p.itemType || !p.loanDate || !(amount > 0) || rate < 0 || !(weight > 0) || itemRate < 0) {
      return res.status(400).json({ success: false, message: "Complete valid customer, loan, and pledged-item details are required." });
    }

    const admin = getSupabaseAdmin();
    const { data: type, error: typeError } = await admin.from("loan_types").select("id").eq("code", typeCode).single();
    if (typeError || !type) return res.status(400).json({ success: false, message: "Unsupported loan type." });

    const { data: existingCustomer, error: findError } = await admin.from("customers").select("id")
      .eq("shop_id", req.user.shopId).eq("mobile", mobile).eq("full_name", customerName).is("deleted_at", null).maybeSingle();
    if (findError) throw findError;
    customerId = existingCustomer?.id;
    if (!customerId) {
      const { data: customer, error: customerError } = await admin.from("customers").insert({
        shop_id: req.user.shopId, full_name: customerName, mobile,
      whatsapp_number: String(p.whatsapp || "").trim() || null, whatsapp_opt_in: Boolean(p.whatsappOptIn), whatsapp_opt_in_at: p.whatsappOptIn ? new Date().toISOString() : null, customer_photo_url: p.customerImage || null,
      }).select("id").single();
      if (customerError) throw customerError;
      customerId = customer.id;
      createdCustomer = true;
    }

    const { data: loan, error: loanError } = await admin.from("loans").insert({
      shop_id: req.user.shopId, customer_id: customerId, loan_type_id: type.id, loan_number: loanNumber(),
      loan_date: p.loanDate, principal_amount: amount, interest_rate_monthly: rate,
      principal_balance: amount, pending_interest: 0, total_paid: 0, last_interest_accrual_date: p.loanDate,
      next_interest_due_date: nextMonth(p.loanDate), notes: String(p.description || "").trim() || null,
    }).select("id").single();
    if (loanError) throw loanError;
    loanId = loan.id;

    const { error: itemError } = await admin.from("pledged_items").insert({
      loan_id: loanId, metal_type: typeCode, purity: p.purity, item_type: p.itemType,
      weight_grams: weight, rate_per_gram: itemRate, description: String(p.description || "").trim() || null,
    });
    if (itemError) throw itemError;
    const { error: transactionError } = await admin.from("loan_transactions").insert({
      loan_id: loanId, transaction_number: transactionNumber(), transaction_date: p.loanDate,
      transaction_type: "LOAN_DISBURSEMENT", principal_disbursed: amount,
      principal_balance_after: amount, pending_interest_after: 0, created_by_user_id: req.user.id,
    });
    if (transactionError) throw transactionError;

    res.status(201).json({ success: true, loans: await loadLoans(req.user.shopId) });
  } catch (error) {
    // Best-effort cleanup prevents a partially-created loan after an unexpected error.
    const admin = getSupabaseAdmin();
    if (loanId) await admin.from("loans").delete().eq("id", loanId);
    if (createdCustomer && customerId) await admin.from("customers").delete().eq("id", customerId);
    next(error);
  }
});

app.get("/api/reminder-settings", requireAuth, requireRole("OWNER", "MANAGER"), async (req, res, next) => {
  try {
    const { data, error } = await getSupabaseAdmin().from("shops")
      .select("whatsapp_reminders_enabled, reminder_automation_enabled, reminder_days_before, timezone")
      .eq("id", req.user.shopId).single();
    if (error) throw error;
    res.json({ success: true, settings: data });
  } catch (error) { next(error); }
});

app.put("/api/reminder-settings", requireAuth, requireRole("OWNER", "MANAGER"), async (req, res, next) => {
  try {
    const days = Number(req.body.reminderDaysBefore);
    if (!Number.isInteger(days) || days < 0 || days > 30) {
      return res.status(400).json({ success: false, message: "Reminder days must be a whole number between 0 and 30." });
    }
    const updates = {
      whatsapp_reminders_enabled: Boolean(req.body.whatsappRemindersEnabled),
      reminder_automation_enabled: Boolean(req.body.reminderAutomationEnabled),
      reminder_days_before: days,
      timezone: "Asia/Kolkata",
    };
    const { data, error } = await getSupabaseAdmin().from("shops").update(updates).eq("id", req.user.shopId).select().single();
    if (error) throw error;
    res.json({ success: true, settings: data });
  } catch (error) { next(error); }
});

// Sends one approved template immediately and records it in the audit history.
app.post("/api/loans/:loanId/reminders/manual", requireAuth, requireRole("OWNER", "MANAGER", "STAFF"), async (req, res, next) => {
  try {
    const admin = getSupabaseAdmin();
    const { data: loan, error: loanError } = await admin.from("loans")
      .select("id, shop_id, loan_number, principal_balance, interest_rate_monthly, next_interest_due_date, customers!inner(id, full_name, mobile, whatsapp_number, whatsapp_opt_in), shops!inner(name, phone)")
      .eq("id", req.params.loanId).eq("shop_id", req.user.shopId).single();
    if (loanError || !loan) return res.status(404).json({ success: false, message: "Loan not found." });
    const customer = Array.isArray(loan.customers) ? loan.customers[0] : loan.customers;
    const shop = Array.isArray(loan.shops) ? loan.shops[0] : loan.shops;
    if (!customer.whatsapp_opt_in) return res.status(409).json({ success: false, message: "WhatsApp consent is required before sending a reminder." });
    if (!loan.next_interest_due_date) return res.status(409).json({ success: false, message: "Set the loan's next monthly-interest due date first." });

    const amount = monthlyInterest(loan);
    const { data: reminder, error: reminderError } = await admin.from("whatsapp_reminders").insert({
      shop_id: req.user.shopId, customer_id: customer.id, loan_id: loan.id, reminder_type: "MANUAL", due_date: loan.next_interest_due_date,
      monthly_interest_amount: amount, status: "PROCESSING", deduplication_key: `MANUAL:${randomUUID()}`,
    }).select("id").single();
    if (reminderError) throw reminderError;

    try {
      const providerMessageId = await sendInterestReminder({
        phone: customer.whatsapp_number || customer.mobile, customerName: customer.full_name, shopName: shop.name,
        shopPhone: shop.phone, loanNumber: loan.loan_number, dueDate: loan.next_interest_due_date, amount,
      });
      await admin.from("whatsapp_reminders").update({ status: "SENT", provider_message_id: providerMessageId, sent_at: new Date().toISOString() }).eq("id", reminder.id);
      res.json({ success: true, message: "WhatsApp reminder sent.", reminderId: reminder.id });
    } catch (sendError) {
      await admin.from("whatsapp_reminders").update({ status: "FAILED", error_message: sendError.message || "WhatsApp send failed." }).eq("id", reminder.id);
      throw sendError;
    }
  } catch (error) { next(error); }
});

// Owners use this to add staff to their existing shop. The recipient sets a
// password from Supabase's email, then signs in with /api/auth/signin.
app.post("/api/team/invite", requireAuth, requireRole("OWNER"), async (req, res, next) => {
  try {
    const fullName = String(req.body.fullName || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const role = String(req.body.role || "STAFF").toUpperCase();
    if (!fullName || !validEmail(email) || !["MANAGER", "STAFF", "VIEWER"].includes(role)) {
      return res.status(400).json({ success: false, message: "Provide a name, valid email, and a MANAGER, STAFF, or VIEWER role." });
    }

    const admin = getSupabaseAdmin();
    const { data: invitation, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
      data: { full_name: fullName }, redirectTo: `${process.env.CLIENT_URL}/set-password`,
    });
    if (inviteError || !invitation.user) return res.status(400).json({ success: false, message: inviteError?.message || "Could not send invitation." });

    const { error: profileError } = await admin.from("users").insert({
      id: invitation.user.id, shop_id: req.user.shopId, full_name: fullName, email, role,
    });
    if (profileError) throw profileError;

    res.status(201).json({ success: true, message: "Invitation sent. The user must follow the email link and set a password." });
  } catch (error) { next(error); }
});

app.get("/api/admin/example", requireAuth, requireRole("OWNER", "MANAGER"), (_req, res) => {
  res.json({ success: true, message: "This route is restricted to owners and managers." });
});

app.use((req, res) => res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.path}` }));
app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(error.status || 500).json({ success: false, message: error.status ? error.message : "Server error." });
});

app.listen(port, () => console.log(`Gold Pawn Shop API listening on port ${port}`));
