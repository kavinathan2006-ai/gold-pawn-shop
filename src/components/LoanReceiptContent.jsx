function Row({ label, value }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}>
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}

function LoanReceiptContent({ shopProfile, customer }) {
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
        {shopProfile.gstNumber && (
          <p style={{ margin: "4px 0" }}>GST/License No: {shopProfile.gstNumber}</p>
        )}
      </div>

      <h3 style={{ textAlign: "center", margin: "15px 0", textDecoration: "underline" }}>
        PLEDGE RECEIPT
      </h3>

      <Row label="Receipt No." value={customer.id} />
      <Row label="Date" value={customer.loanDate} />

      <h4 style={{ borderBottom: "1px solid #000", paddingBottom: "4px", marginTop: "20px" }}>
        Customer Details
      </h4>
      <Row label="Name" value={customer.customerName} />
      <Row label="Mobile" value={customer.mobile} />
      {customer.aadhaar && <Row label="Aadhaar No." value={customer.aadhaar} />}

      <h4 style={{ borderBottom: "1px solid #000", paddingBottom: "4px", marginTop: "20px" }}>
        Pledged Item
      </h4>
      <Row label="Metal Type" value={customer.loanType} />
      <Row label="Purity" value={customer.purity || customer.goldType || "-"} />
      <Row label="Item Type" value={customer.itemType || "-"} />
      <Row label="Weight" value={`${customer.weight} g`} />
      <Row label="Rate" value={`₹${customer.goldRate}`} />

      <h4 style={{ borderBottom: "1px solid #000", paddingBottom: "4px", marginTop: "20px" }}>
        Loan Details
      </h4>
      <Row label="Loan Amount" value={`₹${customer.loanAmount}`} />
      <Row label="Interest Rate" value={`₹${customer.interestRate} per ₹100 / month`} />

      <p style={{ marginTop: "20px", fontSize: "13px", color: "#333" }}>
        Interest is calculated monthly on the outstanding balance. The
        pledged item will be released only after full repayment of the
        principal amount and all accrued interest.
      </p>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "50px" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ borderTop: "1px solid #000", width: "180px", paddingTop: "5px" }}>
            Customer Signature
          </div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ borderTop: "1px solid #000", width: "180px", paddingTop: "5px" }}>
            Authorized Signatory
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoanReceiptContent;