import { useEffect, useState } from "react";
import { PawnContext } from "./PawnContextObject";

const CUSTOMERS_KEY = "pawnshop_customers";
const PROFILE_KEY = "pawnshop_profile";

const DEFAULT_PROFILE = {
  shopName: "",
  ownerName: "",
  phone: "",
  alternatePhone: "",
  email: "",
  address: "",
  gstNumber: "",
  // Loan Defaults — pre-fill new loan entries in GoldForm so staff don't
  // re-type the shop's standard rate/term on every single loan.
  defaultInterestRate: "",
  loanMaturityMonths: "",
  // Notifications — captured now for the upcoming WhatsApp reminder system;
  // not consumed anywhere yet.
  whatsappReminders: true,
  // Appearance — saved as a preference, but full dark-mode styling across
  // every page hasn't been built yet. See Settings.jsx for the disclosed
  // limitation shown next to this toggle.
  // Local safeguard against accidental "Clear All Data" clicks. This is
  // NOT real security — it's stored in plain text in this browser's
  // localStorage and anyone with dev tools access can read or bypass it.
  // Genuine access control needs a real backend, which isn't built yet.
  adminPin: "",
};

// Read once on load. If localStorage is empty, unavailable, or corrupted,
// fall back to an empty list rather than crashing the app.
function loadCustomers() {
  try {
    const saved = localStorage.getItem(CUSTOMERS_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (err) {
    console.error("Failed to load saved customer data:", err);
    return [];
  }
}

// Same pattern as loadCustomers, but for the shop profile object.
// Merges with DEFAULT_PROFILE so any newly added fields still have a
// defined value even if an older saved profile predates them.
function loadShopProfile() {
  try {
    const saved = localStorage.getItem(PROFILE_KEY);
    return saved
      ? { ...DEFAULT_PROFILE, ...JSON.parse(saved) }
      : DEFAULT_PROFILE;
  } catch (err) {
    console.error("Failed to load saved shop profile:", err);
    return DEFAULT_PROFILE;
  }
}

export function PawnProvider({ children }) {
  const [customers, setCustomers] = useState(loadCustomers);
  const [shopProfile, setShopProfile] = useState(loadShopProfile);

  // Persist on every change so data survives refresh/close.
  useEffect(() => {
    try {
      localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(customers));
    } catch (err) {
      console.error("Failed to save customer data:", err);
    }
  }, [customers]);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(shopProfile));
    } catch (err) {
      console.error("Failed to save shop profile:", err);
    }
  }, [shopProfile]);

  useEffect(() => {
    document.documentElement.classList.remove("dark");
  }, []);

  return (
    <PawnContext.Provider
      value={{
        customers,
        setCustomers,
        shopProfile,
        setShopProfile,
      }}
    >
      {children}
    </PawnContext.Provider>
  );
}
