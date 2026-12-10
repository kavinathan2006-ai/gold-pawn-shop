import { useContext, useState } from "react";
import { PawnContext } from "../context/PawnContextObject";

import CustomerTable from "../components/CustomerTable";
import Search from "../components/Search";
import CustomerFilters from "../components/CustomerFilters";
import GoldForm from "../components/GoldForm";
import PaymentForm from "../components/PaymentForm";
import ReceiptModal from "../components/ReceiptModal";
import PaymentReceiptContent from "../components/PaymentReceiptContent";

function Customers() {
  const { customers, shopProfile, makePayment: savePayment, voidLoan: saveVoidLoan, adjustLoan: saveAdjustment, accrueInterest } = useContext(PawnContext);

  const [search, setSearch] = useState("");
  const [metalTypeFilter, setMetalTypeFilter] = useState("All");
  const [purityFilter, setPurityFilter] = useState("All");
  const [itemTypeFilter, setItemTypeFilter] = useState("All");
  const [editCustomerId, setEditCustomerId] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showPaymentReceipt, setShowPaymentReceipt] = useState(null);

  // -----------------------------
  // Search + Filters
  // -----------------------------
  const filteredCustomers = customers.filter((customer) => {
    const matchesSearch =
      customer.customerName
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      customer.mobile.includes(search);

    const matchesMetalType =
      metalTypeFilter === "All" || customer.loanType === metalTypeFilter;

    const matchesPurity =
      purityFilter === "All" ||
      (customer.purity || customer.goldType) === purityFilter;

    const matchesItemType =
      itemTypeFilter === "All" || customer.itemType === itemTypeFilter;

    return (
      matchesSearch && matchesMetalType && matchesPurity && matchesItemType
    );
  });

  // -----------------------------
// Delete
// -----------------------------
  const voidLoan = async (customer) => {
    const reason = window.prompt(`Void loan for ${customer.customerName}? This preserves the loan and adds an audit entry. Enter reason:`);
    if (reason === null) return;
    try {
      await saveVoidLoan(customer.id, reason);
      alert("Loan voided and audit entry recorded.");
    } catch (error) {
      alert(error.message || "Could not void the loan.");
    }
  };

  const adjustLoan = async (customer) => {
    const reason = window.prompt(`Adjustment for ${customer.customerName}. Explain the correction:`);
    if (reason === null) return;
    const principalInput = window.prompt("Principal adjustment (use - to reduce, + to increase):", "0");
    if (principalInput === null) return;
    const interestInput = window.prompt("Interest adjustment (use - to reduce, + to increase):", "0");
    if (interestInput === null) return;
    try {
      await saveAdjustment(customer.id, { reason, principalDelta: Number(principalInput), interestDelta: Number(interestInput) });
      alert("Adjustment recorded in the audit ledger.");
    } catch (error) {
      alert(error.message || "Could not record the adjustment.");
    }
  };

  // -----------------------------
  // Edit
  // -----------------------------
  const editCustomer = (id) => {
  setEditCustomerId(id);
};

  const updateCustomer = (updatedCustomer) => {
  void updatedCustomer;
  setEditCustomerId(null);
  alert("Direct loan editing is disabled in the secure ledger. Record corrections through an audited adjustment workflow.");
};

  // -----------------------------
  // Payment Popup
  // -----------------------------
  const paymentCustomer = async (customer) => {
    try {
      const refreshedCustomers = await accrueInterest();
      setSelectedCustomer(refreshedCustomers.find((entry) => entry.id === customer.id) || customer);
    } catch (error) {
      alert(error.message || "Could not refresh the pending interest.");
    }
  };

  // -----------------------------
  // Payment Logic
  // -----------------------------
  const makePayment = async (customerId, amount, paymentType = "Both") => {
    if (!customers.some((customer) => customer.id === customerId)) return;
    try {
      const savedPayment = await savePayment(customerId, amount, paymentType);
      const customer = customers.find((entry) => entry.id === customerId);
      const typeLabel = paymentType === "Both" ? "Interest + Principal" : `${paymentType} Only`;
      setSelectedCustomer(null);
      setShowPaymentReceipt({
        customer,
        payment: {
          receiptNo: `PAY-${customer.id.slice(0, 8).toUpperCase()}`,
          date: savedPayment.date,
          paymentType: typeLabel,
          amount: savedPayment.payment,
          interestPaid: savedPayment.interestPaid,
          principalPaid: savedPayment.principalPaid,
          principalBalanceAfter: savedPayment.principalBalanceAfter,
          pendingInterestAfter: savedPayment.pendingInterestAfter,
        },
      });
    } catch (err) {
      alert(err.message || "Could not save payment.");
      throw err;
    }
  };

  return (
    <>
      <h1>Customers</h1>

      <Search
        search={search}
        setSearch={setSearch}
      />

      <CustomerFilters
        metalTypeFilter={metalTypeFilter}
        setMetalTypeFilter={setMetalTypeFilter}
        purityFilter={purityFilter}
        setPurityFilter={setPurityFilter}
        itemTypeFilter={itemTypeFilter}
        setItemTypeFilter={setItemTypeFilter}
      />

     {editCustomerId && (
  <GoldForm
    editData={customers.find(
      (customer) => customer.id === editCustomerId
    )}
    updateCustomer={updateCustomer}
    addCustomer={() => {}}
  />
)}

      <CustomerTable
        customers={filteredCustomers}
        voidLoan={voidLoan}
        adjustLoan={adjustLoan}
        editCustomer={editCustomer}
        paymentCustomer={paymentCustomer}
      />

      {selectedCustomer && (
        <PaymentForm
          customer={selectedCustomer}
          onPayment={makePayment}
          onClose={() => setSelectedCustomer(null)}
        />
      )}

      {showPaymentReceipt && (
        <ReceiptModal
          title="Payment Receipt"
          filename={`Payment_Receipt_${showPaymentReceipt.customer.customerName}_${showPaymentReceipt.payment.date}.pdf`}
          onClose={() => setShowPaymentReceipt(null)}
        >
          <PaymentReceiptContent
            shopProfile={shopProfile}
            customer={showPaymentReceipt.customer}
            payment={showPaymentReceipt.payment}
          />
        </ReceiptModal>
      )}
    </>
  );
}

export default Customers;
