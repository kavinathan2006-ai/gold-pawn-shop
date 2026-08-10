import { useContext, useState } from "react";
import { motion } from "framer-motion";
import {
  Store,
  Percent,
  Bell,
  Download,
  Info,
  AlertTriangle,
  Lock,
  ShieldCheck,
  Database,
  Save,
} from "lucide-react";
import { PawnContext } from "../context/PawnContextObject";
import { exportBackupToExcel } from "../utils/exportBackup";
import { toastSuccess, toastError } from "../utils/toast";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import Toggle from "../components/ui/Toggle";
import Modal from "../components/ui/Modal";

function SettingsSection({ icon: Icon, title, description, children, danger = false, className = "" }) {
  return (
    <Card className={`p-5 sm:p-6 ${className}`}>
      <div className="flex items-start gap-4 mb-5 pb-5 border-b border-slate-100">
        <div
          className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center ${
            danger
              ? "bg-danger/10 text-danger"
              : "bg-gold/10 text-gold-dark"
          }`}
        >
          <Icon size={18} />
        </div>
        <div>
          <h2 className="text-base font-bold text-navy">{title}</h2>
          {description && (
            <p className="text-sm text-slate-500 mt-0.5">{description}</p>
          )}
        </div>
      </div>

      {children}
    </Card>
  );
}

function Settings() {
  const { customers, shopProfile, setShopProfile } = useContext(PawnContext);

  // Local draft state so typing doesn't commit to context (and localStorage)
  // on every keystroke — same "edit locally, commit on Save" pattern used
  // in GoldForm.
  const [draft, setDraft] = useState(shopProfile);
  const [pinDraft, setPinDraft] = useState("");
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinAttempt, setPinAttempt] = useState("");
  const [pinError, setPinError] = useState("");

  const handleChange = (field) => (e) => {
    setDraft({ ...draft, [field]: e.target.value });
  };

  const handleSaveProfile = () => {
    if (!draft.shopName.trim()) {
      toastError("Shop Name is required.");
      return;
    }

    setShopProfile(draft);
    toastSuccess("Shop profile saved.");
  };

  // Notifications/Appearance toggles commit immediately (no separate Save
  // button) since they're single boolean choices, not a multi-field form.
  const handleToggle = (field) => (value) => {
    const updated = { ...draft, [field]: value };
    setDraft(updated);
    setShopProfile(updated);
  };

  const handleSavePin = () => {
    if (!/^\d{4,6}$/.test(pinDraft.trim())) {
      toastError("PIN must contain 4 to 6 digits.");
      return;
    }

    const updated = { ...draft, adminPin: pinDraft.trim() };
    setDraft(updated);
    setShopProfile(updated);
    setPinDraft("");
    toastSuccess("Admin PIN set.");
  };

  const handleExportBackup = () => {
    if (customers.length === 0) {
      toastError("There are no customers to back up yet.");
      return;
    }

    exportBackupToExcel(customers, shopProfile);
    toastSuccess("Backup downloaded.");
  };

  // Step 1 of clearing data: require the correct Admin PIN before even
  // showing the destructive-action confirmations below.
  const handleClearAllDataClick = () => {
    if (!shopProfile.adminPin) {
      toastError("Set an Admin PIN above first — it's required before data can be cleared.");
      return;
    }

    setPinAttempt("");
    setPinError("");
    setShowPinModal(true);
  };

  const handleConfirmPin = () => {
    if (pinAttempt !== shopProfile.adminPin) {
      setPinError("Incorrect PIN.");
      return;
    }

    setShowPinModal(false);
    runClearAllData();
  };

  // Step 2: the actual destructive action, only reachable after the PIN
  // above was entered correctly.
  const runClearAllData = () => {
    const confirmed = window.confirm(
      `This will permanently delete all ${customers.length} customer, loan, and payment records from this device.\n\nThis CANNOT be undone. Consider exporting a backup first.\n\nAre you absolutely sure you want to continue?`
    );

    if (!confirmed) return;

    // Second confirmation for a genuinely irreversible action.
    const doubleConfirmed = window.confirm(
      "Last check — this really cannot be undone. Delete everything?"
    );

    if (!doubleConfirmed) return;

    localStorage.removeItem("pawnshop_customers");
    window.location.reload();
  };

  const activeLoans = customers.filter((c) => c.status !== "Closed").length;
  const closedLoans = customers.filter((c) => c.status === "Closed").length;
  const storageKB = (
    (JSON.stringify(customers).length + JSON.stringify(shopProfile).length) /
    1024
  ).toFixed(1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mt-6 max-w-6xl pb-10"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-dark">Workspace settings</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-navy">Settings</h1>
          <p className="mt-1 text-sm text-slate-500">Manage your shop details, defaults, data, and local access controls.</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-success/10 px-3 py-1.5 text-xs font-semibold text-success">
          <ShieldCheck size={15} />
          Data stored on this device
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

      <SettingsSection
        icon={Store}
        title="Shop Profile"
        description="Identifies your shop on receipts and reports."
        className="lg:col-span-2"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Shop Name *"
            value={draft.shopName}
            onChange={handleChange("shopName")}
          />
          <Input
            label="Owner Name"
            value={draft.ownerName}
            onChange={handleChange("ownerName")}
          />
          <Input
            label="Phone Number"
            value={draft.phone}
            onChange={handleChange("phone")}
          />
          <Input
            label="Alternate Phone"
            value={draft.alternatePhone}
            onChange={handleChange("alternatePhone")}
          />
          <Input
            label="Email"
            type="email"
            value={draft.email}
            onChange={handleChange("email")}
          />
          <Input
            label="GST / License Number"
            value={draft.gstNumber}
            onChange={handleChange("gstNumber")}
          />
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-500 mb-1.5">
              Address
            </label>
            <textarea
              value={draft.address}
              onChange={handleChange("address")}
              rows={3}
              className="w-full px-3.5 py-2.5 text-sm bg-white text-navy border border-slate-200 rounded-btn outline-none transition-shadow focus:ring-4 focus:ring-gold/25 focus:border-gold resize-y"
            />
          </div>
        </div>

        <Button variant="primary" className="mt-5" onClick={handleSaveProfile}>
          <Save size={16} />
          Save Profile
        </Button>
      </SettingsSection>

      <SettingsSection
        icon={Percent}
        title="Loan Defaults"
        description="Pre-fills new loan entries so staff don't retype your standard terms every time."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Default Interest Rate (per ₹100/month)"
            type="number"
            value={draft.defaultInterestRate}
            onChange={handleChange("defaultInterestRate")}
          />
          <Input
            label="Loan Maturity Period (months)"
            type="number"
            value={draft.loanMaturityMonths}
            onChange={handleChange("loanMaturityMonths")}
          />
        </div>
        <p className="text-xs text-slate-400 mt-3">
          Interest rate applies to new loans immediately. Maturity period is
          saved for when due-date tracking is added — it doesn't affect
          anything yet.
        </p>

        <Button variant="primary" className="mt-4" onClick={handleSaveProfile}>
          <Save size={16} />
          Save Loan Defaults
        </Button>
      </SettingsSection>

      <SettingsSection
        icon={Bell}
        title="Notifications"
        description="Your preference for WhatsApp reminders."
      >
        <Toggle
          checked={draft.whatsappReminders}
          onChange={handleToggle("whatsappReminders")}
          label="WhatsApp Reminders"
          description="Saves your preference now. The automatic reminder system itself hasn't been built yet — this doesn't send anything yet."
        />
      </SettingsSection>

      <SettingsSection
        icon={Database}
        title="Data Backup"
        description={`${customers.length} customer${customers.length === 1 ? "" : "s"} currently saved on this device.`}
      >
        <p className="text-sm text-slate-500 mb-4">
          Download an Excel file containing every customer, loan, and payment
          record. All data currently lives only in this browser — keep this
          backup somewhere safe.
        </p>
        <Button variant="success" onClick={handleExportBackup}>
          Export Backup (Excel)
        </Button>
      </SettingsSection>

      <SettingsSection icon={Info} title="About">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-navy">{customers.length}</p>
            <p className="text-xs text-slate-500 mt-1">Total Customers</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-navy">{activeLoans}</p>
            <p className="text-xs text-slate-500 mt-1">Active Loans</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-navy">{closedLoans}</p>
            <p className="text-xs text-slate-500 mt-1">Closed Loans</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-navy">{storageKB} KB</p>
            <p className="text-xs text-slate-500 mt-1">Storage Used</p>
          </div>
        </div>
      </SettingsSection>

      <SettingsSection
        icon={ShieldCheck}
        title="Security & Data Controls"
        description="Irreversible actions — proceed with caution."
        className="lg:col-span-2"
      >
        <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
          <p className="flex items-center gap-2 text-sm font-semibold text-navy mb-1">
            <Lock size={16} className="text-gold-dark" />
            Admin PIN
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${shopProfile.adminPin ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>
              {shopProfile.adminPin ? "Protected" : "Not set"}
            </span>
          </p>
          <p className="text-xs text-slate-500 mb-3">
            Required before "Clear All Data" can run. This is a local
            safeguard against accidental clicks, stored in this browser —
            it is <strong>not</strong> real security. Once you add a real
            backend, access control belongs there.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Input
              label="4 to 6 digit PIN"
              type="password"
              inputMode="numeric"
              maxLength={6}
              autoComplete="new-password"
              value={pinDraft}
              onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, ""))}
              className="w-full sm:max-w-xs"
            />
            <Button variant="secondary" onClick={handleSavePin}>
              <Lock size={16} />
              {shopProfile.adminPin ? "Update PIN" : "Set PIN"}
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-xl border border-danger/20 bg-danger/5 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-navy">
              <AlertTriangle size={17} className="text-danger" />
              Delete all local data
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Permanently deletes every customer, loan, and payment record. Export a backup first.
            </p>
          </div>
          <Button variant="danger" onClick={handleClearAllDataClick} className="shrink-0">
            <AlertTriangle size={16} />
            Clear All Data
          </Button>
        </div>
      </SettingsSection>

      </div>

      <Modal
        open={showPinModal}
        onClose={() => setShowPinModal(false)}
        title="Confirm Admin PIN"
        maxWidth="max-w-sm"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 shrink-0 rounded-btn bg-danger/10 text-danger flex items-center justify-center">
            <Lock size={18} />
          </div>
          <p className="text-sm text-slate-500">
            Enter your Admin PIN to proceed with clearing all data.
          </p>
        </div>

        <Input
          label="Admin PIN"
          type="password"
          inputMode="numeric"
          maxLength={6}
          autoComplete="current-password"
          value={pinAttempt}
          onChange={(e) => {
            setPinAttempt(e.target.value.replace(/\D/g, ""));
            setPinError("");
          }}
          error={pinError}
        />

        <div className="flex gap-3 mt-5">
          <Button variant="danger" className="flex-1" onClick={handleConfirmPin}>
            Confirm
          </Button>
          <Button variant="outline" className="flex-1" onClick={() => setShowPinModal(false)}>
            Cancel
          </Button>
        </div>
      </Modal>
    </motion.div>
  );
}

export default Settings;
