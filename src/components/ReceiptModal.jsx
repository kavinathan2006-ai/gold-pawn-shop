import { useRef, useState } from "react";
import { downloadElementAsPdf } from "../utils/receiptPdf";

// title/filename identify the receipt; children is the actual receipt
// content (LoanReceiptContent or PaymentReceiptContent).
function ReceiptModal({ title, filename, onClose, children }) {
  const receiptRef = useRef(null);
  const [downloading, setDownloading] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      await downloadElementAsPdf(receiptRef.current, filename);
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("Could not generate the PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        background: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          background: "#fff",
          color: "#000",
          borderRadius: "10px",
          maxWidth: "600px",
          width: "90%",
          maxHeight: "90vh",
          overflowY: "auto",
        }}
      >
        <div
          className="no-print"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "15px 20px",
            borderBottom: "1px solid #ddd",
          }}
        >
          <h3 style={{ margin: 0, color: "#000" }}>{title}</h3>
          <button
            onClick={onClose}
            style={{
              border: "none",
              background: "transparent",
              fontSize: "20px",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>

        {/* Only this element (and its children) survives the print stylesheet */}
        <div className="receipt-printable" ref={receiptRef}>
          {children}
        </div>

        <div
          className="no-print"
          style={{
            display: "flex",
            gap: "10px",
            padding: "15px 20px",
            borderTop: "1px solid #ddd",
          }}
        >
          <button
            onClick={handlePrint}
            style={{
              flex: 1,
              padding: "12px",
              background: "#007bff",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            Print
          </button>

          <button
            onClick={handleDownloadPdf}
            disabled={downloading}
            style={{
              flex: 1,
              padding: "12px",
              background: downloading ? "#94d3a2" : "#28a745",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: downloading ? "default" : "pointer",
              fontWeight: "bold",
            }}
          >
            {downloading ? "Generating…" : "Download PDF"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReceiptModal;