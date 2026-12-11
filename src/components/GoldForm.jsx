import { useContext, useState } from "react";
import { fileToCompressedDataURL } from "../utils/imageUtils";
import { PawnContext } from "../context/PawnContextObject";
import ReceiptModal from "./ReceiptModal";
import LoanReceiptContent from "./LoanReceiptContent";
import { getPurityOptions, getItemTypeOptions } from "../utils/metalOptions";
import Card from "./ui/Card";
import Input from "./ui/Input";
import Select from "./ui/Select";
import Button from "./ui/Button";

function GoldForm({
  loanType,
  addCustomer,
  editData,
  updateCustomer,
}) {
  const { shopProfile } = useContext(PawnContext);

  // The metal type (Gold/Silver) a customer belongs to never changes after
  // creation — Gold and Silver loans live on separate pages precisely so
  // this doesn't need to be a user-editable dropdown. When editing, this
  // must come from the customer's own saved loanType, NOT the loanType
  // prop: the edit form is rendered without a loanType prop at all (see
  // Customers.jsx), so relying on the prop alone previously meant editing
  // ANY customer silently wiped their loanType to undefined on save. That
  // bug is fixed below alongside this same field.
  const effectiveMetalType = editData?.loanType || loanType;

  const [customerName, setCustomerName] = useState(editData?.customerName || "");
  const [customerImage, setCustomerImage] = useState(editData?.customerImage || "");
  const [imageProcessing, setImageProcessing] = useState(false);
  const [mobile, setMobile] = useState(editData?.mobile || "");
  const [whatsapp, setWhatsapp] = useState(editData?.whatsapp || "");
  const [whatsappOptIn, setWhatsappOptIn] = useState(Boolean(editData?.whatsappOptIn));
  const [aadhaar, setAadhaar] = useState(editData?.aadhaar || "");
  const [purity, setPurity] = useState(editData?.purity || "");
  const [itemType, setItemType] = useState(editData?.itemType || "");
  const [weight, setWeight] = useState(editData?.weight || "");
  const [goldRate, setGoldRate] = useState(editData?.goldRate || "");
  const [loanAmount, setLoanAmount] = useState(editData?.loanAmount || "");
  const [interest, setInterest] = useState(
    editData?.interestRate || shopProfile?.defaultInterestRate || ""
  );
  const [date, setDate] = useState(editData?.loanDate || "");
  const [description, setDescription] = useState(editData?.description || "");

  // Tracks which editData object the fields above were last loaded from.
  const [loadedEditData, setLoadedEditData] = useState(editData);

  // Holds the just-saved customer while the loan receipt modal is open
  // (null when no receipt is showing). Only used for new loans, not edits.
  const [showLoanReceipt, setShowLoanReceipt] = useState(null);

  // Re-sync fields when editData changes to a different object (e.g. the
  // user opens/edit-switches to a different customer, or the customer's
  // record changes elsewhere while this form is open). Calling setState
  // directly during render — guarded by the comparison above — is React's
  // recommended replacement for doing this in a useEffect: React re-renders
  // with the new values immediately, before the browser paints, instead of
  // committing the old values first and then re-rendering a moment later.
  if (editData !== loadedEditData) {
    setLoadedEditData(editData);

    setCustomerName(editData?.customerName || "");
    setCustomerImage(editData?.customerImage || "");
    setMobile(editData?.mobile || "");
    setWhatsapp(editData?.whatsapp || "");
    setWhatsappOptIn(Boolean(editData?.whatsappOptIn));
    setAadhaar(editData?.aadhaar || "");
    setPurity(editData?.purity || "");
    setItemType(editData?.itemType || "");
    setWeight(editData?.weight || "");
    setGoldRate(editData?.goldRate || "");
    setLoanAmount(editData?.loanAmount || "");
    setInterest(editData?.interestRate || "");
    setDate(editData?.loanDate || "");
    setDescription(editData?.description || "");
  }

  const handleSave = async () => {
    if (
      !customerName ||
      !mobile ||
      !purity ||
      !itemType ||
      !weight ||
      !goldRate ||
      !loanAmount ||
      !interest ||
      !date
    ) {
      alert("Please fill all required fields.");
      return;
    }

    const customer = {
      id: editData?.id || crypto.randomUUID(),

      customerName,
      customerImage,
      mobile,
      whatsapp,
      aadhaar,

      // Fixed: previously used the raw `loanType` prop, which is undefined
      // during edits (see effectiveMetalType above) — every edit was
      // silently erasing this field. Now preserves the customer's actual
      // metal type on edit, same as every other preserved field below.
      loanType: effectiveMetalType,

      purity,
      itemType,
      weight: Number(weight),
      goldRate: Number(goldRate),

      loanAmount: Number(loanAmount),
      interestRate: Number(interest),
      loanDate: date,

      principalBalance:
        editData?.principalBalance ?? Number(loanAmount),

      pendingInterest:
        editData?.pendingInterest ?? 0,

      totalPaid:
        editData?.totalPaid ?? 0,

      lastInterestDate:
        editData?.lastInterestDate ?? date,

      ledger:
        editData?.ledger || [
          {
            date,
            type: "Loan",
            principal: Number(loanAmount),
            payment: 0,
            interestAdded: 0,
            interestPaid: 0,
            principalPaid: 0,
            balance: Number(loanAmount),
          },
        ],

      status: editData?.status || "Active",

      description,
    };

    if (editData) {
      try {
        await updateCustomer(customer);
        alert("Customer updated successfully.");
      } catch (err) {
        alert(err.message || "Could not update the customer.");
        return;
      }
    } else {
      try {
        await addCustomer(customer);
        setShowLoanReceipt(customer);
      } catch (err) {
        alert(err.message || "Could not save the loan.");
        return;
      }
    }

    // Reset Form
    setCustomerName("");
    setCustomerImage("");
    setMobile("");
    setWhatsapp("");
    setWhatsappOptIn(false);
    setAadhaar("");
    setPurity("");
    setItemType("");
    setWeight("");
    setGoldRate("");
    setLoanAmount("");
    setInterest("");
    setDate("");
    setDescription("");
  };
    return (
    <>
    <Card className="mt-6">
      <h2 className="text-lg font-semibold text-navy mb-5">
        {editData
          ? `Edit ${effectiveMetalType} Customer`
          : `${effectiveMetalType} Loan Entry`}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Input
          label="Customer Name"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
        />

        {/* Customer Photo — kept as a custom control since file inputs
            don't fit the text-input floating-label pattern. */}
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">
            Customer Photo
          </label>

          <input
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files[0];
              if (!file) return;

              setImageProcessing(true);

              try {
                // Resizes + re-encodes as compressed JPEG, then returns a
                // base64 data URL. Unlike URL.createObjectURL(), this is
                // real, self-contained image data — it survives being
                // written to and read back from localStorage, and stays
                // small enough that a few dozen customer photos won't
                // blow through localStorage's ~5-10MB quota.
                const dataUrl = await fileToCompressedDataURL(file);
                setCustomerImage(dataUrl);
              } catch (err) {
                console.error("Image processing failed:", err);
                alert("Could not process the selected photo. Please try a different image.");
              } finally {
                setImageProcessing(false);
                e.target.value = "";
              }
            }}
            className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-btn file:border-0 file:bg-gold/10 file:text-gold-dark file:font-semibold hover:file:bg-gold/20 file:cursor-pointer cursor-pointer border border-slate-200 rounded-btn"
          />

          {imageProcessing && (
            <p className="text-sm text-slate-500 mt-1.5">Processing photo…</p>
          )}
          {customerImage && (
            <img
              src={customerImage}
              alt="Preview"
              className="w-28 h-28 object-cover rounded-card border border-slate-200 mt-2.5"
            />
          )}
        </div>

        <Input
          label="Mobile Number"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
        />

        <Input
          label="WhatsApp Number"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
        />

        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={whatsappOptIn}
            onChange={(e) => setWhatsappOptIn(e.target.checked)}
            className="h-4 w-4 accent-gold"
          />
          Customer consented to manual WhatsApp reminders
        </label>

        <Input
          label="Aadhaar Number"
          value={aadhaar}
          onChange={(e) => setAadhaar(e.target.value)}
        />

        <Select
          label="Purity *"
          value={purity}
          onChange={(e) => setPurity(e.target.value)}
          options={getPurityOptions(effectiveMetalType)}
          placeholder="Select Purity"
        />

        <Select
          label="Item Type *"
          value={itemType}
          onChange={(e) => setItemType(e.target.value)}
          options={getItemTypeOptions(effectiveMetalType)}
          placeholder="Select Item Type"
        />

        <Input
          label={`${effectiveMetalType} Weight (g)`}
          type="number"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
        />

        <Input
          label={`${effectiveMetalType} Rate`}
          type="number"
          value={goldRate}
          onChange={(e) => setGoldRate(e.target.value)}
        />

        <Input
          label="Loan Amount (₹)"
          type="number"
          value={loanAmount}
          onChange={(e) => setLoanAmount(e.target.value)}
        />

        <Input
          label="Interest (% / Month)"
          type="number"
          value={interest}
          onChange={(e) => setInterest(e.target.value)}
        />

        <Input
          label="Loan Date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      {/* Description / Notes */}
      <div className="mt-5">
        <label className="block text-xs font-medium text-slate-500 mb-1.5">
          Description / Notes
        </label>

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Any additional notes about this loan or item (optional)"
          rows={3}
          className="w-full px-3.5 py-2.5 text-sm bg-white text-navy border border-slate-200 rounded-btn outline-none transition-shadow duration-150 focus:ring-4 focus:ring-gold/25 focus:border-gold resize-y"
        />
      </div>

      <Button
        onClick={handleSave}
        variant={effectiveMetalType === "Gold" ? "primary" : "secondary"}
        className="w-full mt-6"
      >
        {editData ? "Update Customer" : `Save ${effectiveMetalType} Loan`}
      </Button>
    </Card>

      {showLoanReceipt && (
        <ReceiptModal
          title="Loan Receipt"
          filename={`Loan_Receipt_${showLoanReceipt.customerName}_${showLoanReceipt.loanDate}.pdf`}
          onClose={() => setShowLoanReceipt(null)}
        >
          <LoanReceiptContent
            shopProfile={shopProfile}
            customer={showLoanReceipt}
          />
        </ReceiptModal>
      )}
    </>
  );
}

export default GoldForm;
