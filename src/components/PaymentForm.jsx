import { useState } from "react";

function PaymentForm({ customer, onPayment, onClose }) {
  const [amount, setAmount] = useState("");
  const [paymentType, setPaymentType] = useState("Both");
  const [saving, setSaving] = useState(false);

  const pendingInterest = Number(customer.pendingInterest || 0);
  const principalBalance = Number(customer.principalBalance || 0);

  // Amount due depends on which payment type is selected
  const amountDue =
    paymentType === "Interest"
      ? pendingInterest
      : paymentType === "Principal"
      ? principalBalance
      : principalBalance + pendingInterest;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payment = Number(amount);

    if (payment <= 0) {
      alert("Enter a valid amount");
      return;
    }

    if (paymentType === "Interest" && pendingInterest <= 0) {
      alert("There is no pending interest to pay.");
      return;
    }

    if (paymentType === "Principal" && principalBalance <= 0) {
      alert("There is no principal balance to pay.");
      return;
    }

    if (payment > amountDue) {
      const label =
        paymentType === "Interest"
          ? "pending interest"
          : paymentType === "Principal"
          ? "principal balance"
          : "total payable amount";
      alert(`Payment cannot exceed the ${label} (₹${amountDue}).`);
      return;
    }

    setSaving(true);
    try {
      await onPayment(customer.id, payment, paymentType);
      setAmount("");
      onClose();
    } catch {
      // The page shows the server error and leaves this form open for retry.
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        background: "white",
        color: "#0f172a",
        padding: "25px",
        borderRadius: "10px",
        boxShadow: "0 0 15px rgba(0,0,0,0.3)",
        minWidth: "400px",
        zIndex: 1000,
      }}
    >
      <h2>Receive Payment</h2>

      <hr />

      <p>
        <b>Customer :</b> {customer.customerName}
      </p>

      <p>
        <b>Loan Amount :</b> ₹{customer.loanAmount}
      </p>

      <p>
        <b>Principal Balance :</b> ₹{customer.principalBalance}
      </p>

      <p>
        <b>Pending Interest :</b> ₹{customer.pendingInterest}
      </p>

      <p>
        <b>Total Paid :</b> ₹{customer.totalPaid}
      </p>

      <h3>
        Total Payable :
        ₹
        {customer.principalBalance + customer.pendingInterest}
      </h3>

      <form onSubmit={handleSubmit}>
        {/* Payment Type Selector */}
        <div style={{ marginBottom: "15px" }}>
          <label style={{ display: "block", marginBottom: "8px" }}>
            <b>Payment Type</b>
          </label>

          <div style={{ display: "flex", gap: "15px", flexWrap: "wrap" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              <input
                type="radio"
                name="paymentType"
                value="Both"
                checked={paymentType === "Both"}
                onChange={(e) => setPaymentType(e.target.value)}
              />
              Both (Interest + Principal)
            </label>

            <label style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              <input
                type="radio"
                name="paymentType"
                value="Interest"
                checked={paymentType === "Interest"}
                onChange={(e) => setPaymentType(e.target.value)}
              />
              Interest Only
            </label>

            <label style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              <input
                type="radio"
                name="paymentType"
                value="Principal"
                checked={paymentType === "Principal"}
                onChange={(e) => setPaymentType(e.target.value)}
              />
              Principal Only
            </label>
          </div>

          <p style={{ marginTop: "8px", marginBottom: 0 }}>
            <b>Amount Due ({paymentType === "Both" ? "Interest + Principal" : paymentType + " Only"}) :</b>{" "}
            ₹{amountDue}
          </p>
        </div>

        <input
          type="number"
          placeholder="Enter Payment Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="bg-white text-navy border border-slate-200"
          style={{
            width: "100%",
            padding: "10px",
            fontSize: "16px",
            borderRadius: "8px",
            boxSizing: "border-box",
          }}
        />

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "20px",
          }}
        >
          <button
            type="submit"
            disabled={saving}
            style={{
              background: "green",
              color: "white",
              border: "none",
              padding: "10px 20px",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            {saving ? "Saving..." : "Save Payment"}
          </button>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: "red",
              color: "white",
              border: "none",
              padding: "10px 20px",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default PaymentForm;
