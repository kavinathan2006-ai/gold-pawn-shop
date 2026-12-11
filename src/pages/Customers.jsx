import { useContext, useEffect, useState } from "react";
import { PawnContext } from "../context/PawnContextObject";

import CustomerTable from "../components/CustomerTable";
import Search from "../components/Search";
import CustomerFilters from "../components/CustomerFilters";
import GoldForm from "../components/GoldForm";
import PaymentForm from "../components/PaymentForm";
import ReceiptModal from "../components/ReceiptModal";
import PaymentReceiptContent from "../components/PaymentReceiptContent";

function Customers() {
  const { customers, shopProfile, refreshLoans, makePayment: savePayment, updateLoan: saveLoan, accrueInterest } = useContext(PawnContext);

  const [search, setSearch] = useState("");
  const [metalTypeFilter, setMetalTypeFilter] = useState("All");
  const [purityFilter, setPurityFilter] = useState("All");
  const [itemTypeFilter, setItemTypeFilter] = useState("All");
  const [editCustomerId, setEditCustomerId] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showPaymentReceipt, setShowPaymentReceipt] = useState(null);

  // Re-fetch whenever this route is opened. This prevents a first-render race
  // where the page displayed an empty list until another loan was created.
  useEffect(() => {
    refreshLoans().catch(() => {
      // The app-level connection screen handles initial connection failures.
      // Keep the last known list visible if a later refresh is temporarily unavailable.
    });
  }, [refreshLoans]);

  // -----------------------------
  // Search + Filters
  // -----------------------------
  const filteredCustomers = customers.filter((customer) => {
    const matchesSearch =
      (customer.customerName || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (customer.mobile || "").includes(search);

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
  // Edit
  // -----------------------------
  const editCustomer = (id) => {
  setEditCustomerId(id);
};

  const updateCustomer = async (updatedCustomer) => {
    await saveLoan(updatedCustomer.id, updatedCustomer);
    setEditCustomerId(null);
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
