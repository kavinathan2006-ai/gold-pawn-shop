import { useContext, useState } from "react";
import { PawnContext } from "../context/PawnContextObject";

export default function Login({ mode }) {
  const { setup, login, requestPasswordReset, resetPassword, authReady } = useContext(PawnContext);
  const isSetup = mode === "setup";
  const resetToken = new URLSearchParams(window.location.search).get("reset") || new URLSearchParams(window.location.hash.replace(/^#/, "")).get("access_token");
  const [view, setView] = useState(resetToken ? "reset" : "login");
  const [form, setForm] = useState({ shopName: "", ownerName: "", phone: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (isSetup) {
        const result = await setup(form);
        if (!result.session) setError(result.message || "Account created. Check your email to confirm it, then sign in.");
      }
      else await login({ email: form.email, password: form.password });
    } catch (err) { setError(err.message || "Unable to continue."); }
    finally { setSubmitting(false); }
  };
  const submitForgot = async (event) => {
    event.preventDefault(); setError(""); setSubmitting(true);
    try { const result = await requestPasswordReset(form.email); setError(result.message); }
    catch (err) { setError(err.message || "Unable to request a reset link."); }
    finally { setSubmitting(false); }
  };
  const submitReset = async (event) => {
    event.preventDefault(); setError(""); setSubmitting(true);
    try { const result = await resetPassword(resetToken, form.password); setError(result.message); setView("login"); window.history.replaceState({}, "", window.location.pathname); }
    catch (err) { setError(err.message || "Unable to reset password."); }
    finally { setSubmitting(false); }
  };
  if (!authReady) return <p className="p-8">Loading workspace…</p>;
  const isForgot = view === "forgot";
  const isReset = view === "reset";
  const handler = isForgot ? submitForgot : isReset ? submitReset : submit;
  const title = isForgot ? "Reset your password" : isReset ? "Choose a new password" : isSetup ? "Set up your shop" : "Sign in";
  return <main className="min-h-screen grid place-items-center bg-app-bg p-5"><form onSubmit={handler} className="w-full max-w-md rounded-card bg-white p-7 shadow-soft space-y-4"><h1 className="text-2xl font-bold text-navy">{title}</h1><p className="text-sm text-slate-500">{isForgot ? "Enter your account email and we will send a reset link if it matches an active account." : isReset ? "Use a new password with at least 8 characters." : isSetup ? "Enter your shop details to create the first owner account." : "Use your owner or staff account to access the workspace."}</p>{isSetup && <><input required placeholder="Shop name" value={form.shopName} onChange={update("shopName")} className="w-full border p-3 rounded-btn" /><input required placeholder="Shopkeeper name" value={form.ownerName} onChange={update("ownerName")} className="w-full border p-3 rounded-btn" /><input required type="tel" autoComplete="tel" placeholder="Mobile number" value={form.phone} onChange={update("phone")} className="w-full border p-3 rounded-btn" /></>}{!isReset && <input required type="email" autoComplete="email" placeholder="Email address" value={form.email} onChange={update("email")} className="w-full border p-3 rounded-btn" />}{!isForgot && <input required type="password" minLength="8" autoComplete={isSetup || isReset ? "new-password" : "current-password"} placeholder={isSetup || isReset ? "New password (8+ characters)" : "Password"} value={form.password} onChange={update("password")} className="w-full border p-3 rounded-btn" />}{error && <p className="text-danger text-sm">{error}</p>}<button disabled={submitting} className="w-full rounded-btn bg-gold-dark p-3 font-semibold text-white disabled:opacity-60">{submitting ? "Please wait…" : isForgot ? "Send reset link" : isReset ? "Update password" : isSetup ? "Create owner account" : "Sign in"}</button>{!isSetup && !isReset && <button type="button" onClick={() => { setError(""); setView(isForgot ? "login" : "forgot"); }} className="w-full text-sm text-navy underline">{isForgot ? "Back to sign in" : "Forgot password?"}</button>}</form></main>;
}
