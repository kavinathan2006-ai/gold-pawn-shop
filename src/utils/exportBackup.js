import * as XLSX from "xlsx";

// Flattens each customer's core fields into one row per customer.
// This is the "summary" sheet — current state, no history.
function buildCustomersSheetRows(customers) {
  return customers.map((c) => ({
    "Customer ID": c.id,
    "Customer Name": c.customerName,
    "Mobile": c.mobile,
    "WhatsApp": c.whatsapp,
    "Aadhaar": c.aadhaar,
    "Metal Type": c.loanType,
    "Purity": c.purity || c.goldType || "",
    "Item Type": c.itemType || "",
    "Weight (g)": c.weight,
    "Rate": c.goldRate,
    "Loan Amount": c.loanAmount,
    "Interest Rate (per ₹100/month)": c.interestRate,
    "Loan Date": c.loanDate,
    "Principal Balance": c.principalBalance,
    "Pending Interest": c.pendingInterest,
    "Total Paid": c.totalPaid,
    "Status": c.status,
  }));
}

// Flattens every ledger entry across all customers into one row per entry,
// tagged with which customer it belongs to. This is the full history —
// loans, monthly interest accrual, and every payment ever made.
function buildLedgerSheetRows(customers) {
  const rows = [];

  customers.forEach((c) => {
    (c.ledger || []).forEach((entry) => {
      rows.push({
        "Customer ID": c.id,
        "Customer Name": c.customerName,
        "Date": entry.date,
        "Entry Type": entry.type,
        "Payment": entry.payment || 0,
        "Interest Added": entry.interestAdded || 0,
        "Interest Paid": entry.interestPaid || 0,
        "Principal Paid": entry.principalPaid || 0,
        "Balance After": entry.balance,
      });
    });
  });

  return rows;
}

function buildProfileSheetRows(shopProfile) {
  return [
    { Field: "Shop Name", Value: shopProfile.shopName },
    { Field: "Owner Name", Value: shopProfile.ownerName },
    { Field: "Phone", Value: shopProfile.phone },
    { Field: "Alternate Phone", Value: shopProfile.alternatePhone },
    { Field: "Email", Value: shopProfile.email },
    { Field: "Address", Value: shopProfile.address },
    { Field: "GST / License Number", Value: shopProfile.gstNumber },
    { Field: "Backup Generated On", Value: new Date().toLocaleString() },
  ];
}

/**
 * Builds an .xlsx workbook with three sheets (Shop Profile, Customers,
 * Ledger) from current app state and triggers a browser download.
 * Read-only export — does not modify app state.
 */
export function exportBackupToExcel(customers, shopProfile) {
  const workbook = XLSX.utils.book_new();

  const profileSheet = XLSX.utils.json_to_sheet(
    buildProfileSheetRows(shopProfile)
  );
  XLSX.utils.book_append_sheet(workbook, profileSheet, "Shop Profile");

  const customersSheet = XLSX.utils.json_to_sheet(
    buildCustomersSheetRows(customers)
  );
  XLSX.utils.book_append_sheet(workbook, customersSheet, "Customers");

  const ledgerSheet = XLSX.utils.json_to_sheet(
    buildLedgerSheetRows(customers)
  );
  XLSX.utils.book_append_sheet(workbook, ledgerSheet, "Ledger");

  const datePart = new Date().toISOString().split("T")[0];
  const shopPart = shopProfile.shopName
    ? shopProfile.shopName.replace(/[^a-zA-Z0-9]+/g, "_")
    : "PawnShop";

  XLSX.writeFile(workbook, `${shopPart}_Backup_${datePart}.xlsx`);
}