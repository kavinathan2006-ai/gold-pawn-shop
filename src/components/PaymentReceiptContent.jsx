function Row({ label, value }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}>
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}

function PaymentReceiptContent({ shopProfile, customer, payment }) {
  return (
    <div
      style={{
        background: "#fff",
        color: "#000",
        padding: "25px",
        fontFamily: "Arial, sans-serif",
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      {/* Letterhead */}
      <div style={{ textAlign: "center", borderBottom: "2px solid #000", paddingBottom: "10px" }}>
        <h2 style={{ margin: 0 }}>{shopProfile.shopName || "Pawn Shop"}</h2>
        {shopProfile.address && <p style={{ margin: "4px 0" }}>{shopProfile.address}</p>}
        <p style={{ margin: "4px 0" }}>
          {[shopProfile.phone, shopProfile.email].filter(Boolean).join(" | ")}
        </p>
      </div>

      <h3 style={{ textAlign: "center", margin: "15px 0", textDecoration: "underline" }}>
        PAYMENT RECEIPT
      </h3>

      <Row label="Receipt No." value={payment.receiptNo} />
      <Row label="Date" value={payment.date} />

      <h4 style={{ borderBottom: "1px solid #000", paddingBottom: "4px", marginTop: "20px" }}>
        Customer Details
      </h4>
      <Row label="Name" value={customer.customerName} />
      <Row label="Mobile" value={customer.mobile} />

      <h4 style={{ borderBottom: "1px solid #000", paddingBottom: "4px", marginTop: "20px" }}>
        Payment Details
      </h4>
      <Row label="Payment Type" value={payment.paymentType} />
      <Row label="Amount Received" value={`₹${payment.amount}`} />
      <Row label="  - Towards Interest" value={`₹${payment.interestPaid}`} />
      <Row label="  - Towards Principal" value={`₹${payment.principalPaid}`} />

      <h4 style={{ borderBottom: "1px solid #000", paddingBottom: "4px", marginTop: "20px" }}>
        Balance After This Payment
      </h4>
      <Row label="Principal Balance" value={`₹${payment.principalBalanceAfter}`} />
      {payment.pendingInterestAfter !== undefined && payment.pendingInterestAfter !== null ? (
        <>
          <Row label="Pending Interest" value={`₹${payment.pendingInterestAfter}`} />
          <Row
            label="Total Payable"
            value={`₹${payment.principalBalanceAfter + payment.pendingInterestAfter}`}
          />
        </>
      ) : (
        <p style={{ fontSize: "12px", color: "#666", marginTop: "6px" }}>
          Pending interest at time of payment wasn't recorded for this older
          transaction — showing principal balance only.
        </p>
      )}

      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "50px" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ borderTop: "1px solid #000", width: "180px", paddingTop: "5px" }}>
            Authorized Signatory
          </div>
        </div>
      </div>
    </div>
  );
}

export default PaymentReceiptContent;