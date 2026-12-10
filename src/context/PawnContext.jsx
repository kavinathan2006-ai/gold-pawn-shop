import { useCallback, useEffect, useState } from "react";
import { PawnContext } from "./PawnContextObject";
import { api } from "../utils/api";

const DEFAULT_PROFILE = { shopName: "", ownerName: "", phone: "", alternatePhone: "", email: "", address: "", gstNumber: "", defaultInterestRate: "", loanMaturityMonths: "", whatsappReminders: true };

export function PawnProvider({ children }) {
  const [customers, setCustomers] = useState([]);
  const [shopProfile, setShopProfile] = useState(DEFAULT_PROFILE);
  const [authReady, setAuthReady] = useState(false);
  const [hasShop, setHasShop] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [startupError, setStartupError] = useState("");
  const getToken = () => localStorage.getItem("pawn_access_token");
  const refreshLoans = useCallback(async () => { const result = await api("/loans", { token: getToken() }); setCustomers(result.loans); }, []);
  // Always replace the local loans with the server result after an accrual.
  // This keeps the balance shown in customer details and the payment dialog in
  // sync with the audited interest entries that were just created.
  const accrueInterest = useCallback(async () => { const result = await api("/loans/accrue-interest", { token: getToken(), method: "POST" }); setCustomers(result.loans); return result.loans; }, []);
  const loadWorkspace = useCallback(async () => { setAuthReady(false); setStartupError(""); try { const result = await api("/setup/status"); setHasShop(result.hasShop); if (result.hasShop && getToken()) { try { const auth = await api("/auth/me", { token: getToken() }); setCurrentUser(auth.user); setShopProfile({ ...DEFAULT_PROFILE, ...auth.profile }); setIsAuthenticated(true); } catch { localStorage.removeItem("pawn_access_token"); setIsAuthenticated(false); setCurrentUser(null); } } } catch (error) { setStartupError(error.message || "The backend could not be reached."); } finally { setAuthReady(true); } }, []);
  useEffect(() => { loadWorkspace(); }, [loadWorkspace]);
  const completeAuthentication = async (result) => {
    const token = result.session?.access_token;
    setHasShop(true);
    if (!token) return result;
    localStorage.setItem("pawn_access_token", token);
    const auth = await api("/auth/me", { token });
    setCurrentUser(auth.user);
    setShopProfile({ ...DEFAULT_PROFILE, ...auth.profile });
    setIsAuthenticated(true);
    return result;
  };
  const setup = async (details) => completeAuthentication(await api("/auth/signup", { method: "POST", body: { fullName: details.ownerName, shopName: details.shopName, phone: details.phone, email: details.email, password: details.password } }));
  const login = async (details) => completeAuthentication(await api("/auth/signin", { method: "POST", body: details }));
  const requestPasswordReset = (email) => api("/auth/forgot-password", { method: "POST", body: { email } });
  const resetPassword = (token, password) => api("/auth/reset-password", { method: "POST", body: { token, password } });
  const logout = () => { localStorage.removeItem("pawn_access_token"); setCustomers([]); setCurrentUser(null); setIsAuthenticated(false); };
  const saveShopProfile = async (profile) => { const result = await api("/shop-profile", { token: getToken(), method: "PUT", body: profile }); setShopProfile({ ...DEFAULT_PROFILE, ...result.profile }); };
  const createLoan = async (loan) => { const result = await api("/loans", { token: getToken(), method: "POST", body: { ...loan, maturityMonths: shopProfile.loanMaturityMonths } }); setCustomers(result.loans); };
  const makePayment = async (id, amount, paymentType) => { const result = await api(`/loans/${id}/payments`, { token: getToken(), method: "POST", body: { amount, paymentType } }); setCustomers(result.loans); return result.payment; };
  const voidLoan = async (id, reason) => { const result = await api(`/loans/${id}/void`, { token: getToken(), method: "POST", body: { reason } }); setCustomers(result.loans); };
  const adjustLoan = async (id, adjustment) => { const result = await api(`/loans/${id}/adjustments`, { token: getToken(), method: "POST", body: adjustment }); setCustomers(result.loans); };
  const sendManualReminder = (loanId) => api(`/loans/${loanId}/reminders/manual`, { token: getToken(), method: "POST" });
  return <PawnContext.Provider value={{ customers, setCustomers, shopProfile, authReady, hasShop, isAuthenticated, currentUser, startupError, loadWorkspace, setup, login, requestPasswordReset, resetPassword, logout, saveShopProfile, refreshLoans, createLoan, makePayment, voidLoan, adjustLoan, accrueInterest, sendManualReminder }}>{children}</PawnContext.Provider>;
}
