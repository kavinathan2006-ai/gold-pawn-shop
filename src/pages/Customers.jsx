import { useContext, useState, useEffect } from "react";
import { PawnContext } from "../context/PawnContextObject";
import { updateMonthlyInterest } from "../utils/interestCalculator";

import CustomerTable from "../components/CustomerTable";
import Search from "../components/Search";
import CustomerFilters from "../components/CustomerFilters";
import GoldForm from "../components/GoldForm";
import PaymentForm from "../components/PaymentForm";
import ReceiptModal from "../components/ReceiptModal";
import PaymentReceiptContent from "../components/PaymentReceiptContent";

function Customers() {
  const { customers, setCustomers, shopProfile } = useContext(PawnContext);

  const [search, setSearch] = useState("");
  const [metalTypeFilter, setMetalTypeFilter] = useState("All");
  const [purityFilter, setPurityFilter] = useState("All");
  const [itemTypeFilter, setItemTypeFilter] = useState("All");
  const [editCustomerId, setEditCustomerId] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showPaymentReceipt, setShowPaymentReceipt] = useState(null);

  // -----------------------------
  // Auto Interest Update
  // -----------------------------
  useEffect(() => {
    if (!customers || customers.length === 0) return;

    const updatedCustomers = customers.map((customer) =>
      updateMonthlyInterest({
        ...customer,
        ledger: customer.ledger ? [...customer.ledger] : [],
      })
    );

    const changed =
      JSON.stringify(updatedCustomers) !== JSON.stringify(customers);

    if (changed) {
      setCustomers(updatedCustomers);
    }

    // eslint-disable-next-line
  }, []);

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
const deleteCustomer = (id) => {
  const customer = customers.find((c) => c.id === id);

  const confirmDelete = window.confirm(
    `Are you sure you want to delete "${customer.customerName}"?\n\nThis action cannot be undone.`
  );

  if (!confirmDelete) return;

  setCustomers(
    customers.filter((c) => c.id !== id)
  );

  alert("Customer deleted successfully.");
};

  // -----------------------------
  // Edit
  // -----------------------------
  const editCustomer = (id) => {
  setEditCustomerId(id);
};

  const updateCustomer = (updatedCustomer) => {
  const updated = customers.map((customer) =>
    customer.id === updatedCustomer.id
      ? updatedCustomer
      : customer
  );

  setCustomers(updated);
  setEditCustomerId(null);

  alert("Customer Updated Successfully");
};

  // -----------------------------
  // Payment Popup
  // -----------------------------
  const paymentCustomer = (customer) => {
    setSelectedCustomer(customer);
  };

  // -----------------------------
  // Payment Logic
  // -----------------------------
  const makePayment = (customerId, amount, paymentType = "Both") => {
    const payment = Number(amount);

    // Populated inside the map below for the matching customer, then used
    // after setCustomers to open the payment receipt.
    let receiptData = null;

    const updated = customers.map((customer) => {
      if (customer.id !== customerId) return customer;

      let pendingInterest = Number(customer.pendingInterest || 0);
      let principalBalance = Number(customer.principalBalance || 0);
      let totalPaid = Number(customer.totalPaid || 0);

      let interestPaid = 0;
      let principalPaid = 0;

      if (paymentType === "Interest") {
        // Interest Only — never touches principal.
        // Capped at pendingInterest as a safety net (PaymentForm already validates this).
        interestPaid = Math.min(payment, pendingInterest);
        pendingInterest -= interestPaid;
      } else if (paymentType === "Principal") {
        // Principal Only — never touches pending interest.
        principalPaid = Math.min(payment, principalBalance);
        principalBalance -= principalPaid;
      } else {
        // Both — existing behavior: pay off interest first, remainder to principal.
        let remaining = payment;

        if (pendingInterest > 0) {
          if (remaining >= pendingInterest) {
            interestPaid = pendingInterest;
            remaining -= pendingInterest;
            pendingInterest = 0;
          } else {
            interestPaid = remaining;
            pendingInterest -= remaining;
            remaining = 0;
          }
        }

        if (remaining > 0) {
          principalPaid = remaining;
          principalBalance -= remaining;

          if (principalBalance < 0) {
            principalBalance = 0;
          }
        }
      }

      // totalPaid reflects what was actually applied, not the raw entered amount
      // (relevant if a capped Interest/Principal-only payment is ever entered above the due amount).
      const appliedAmount = interestPaid + principalPaid;
      totalPaid += appliedAmount;

      const typeLabel =
        paymentType === "Both" ? "Interest + Principal" : `${paymentType} Only`;

      const entryDate = new Date().toISOString().split("T")[0];

      const ledger = [
        ...(customer.ledger || []),
        {
          // ISO format (YYYY-MM-DD), matching Loan/Interest ledger entries —
          // needed so reports can reliably group entries by date regardless
          // of the browser's locale settings.
          date: entryDate,
          type: `Payment (${typeLabel})`,
          payment: appliedAmount,
          interestPaid,
          principalPaid,
          balance: principalBalance,
          // Recorded at the time of payment so a reprinted receipt shows
          // the balance as it stood right after THIS payment, not today's
          // balance (which keeps changing as later interest/payments happen).
          pendingInterestAfter: pendingInterest,
        },
      ];

      receiptData = {
        customer,
        payment: {
          receiptNo: `PAY-${customer.id.slice(0, 8).toUpperCase()}-${ledger.length}`,
          date: entryDate,
          paymentType: typeLabel,
          amount: appliedAmount,
          interestPaid,
          principalPaid,
          principalBalanceAfter: principalBalance,
          pendingInterestAfter: pendingInterest,
        },
      };

      return {
        ...customer,
        principalBalance,
        pendingInterest,
        totalPaid,
        ledger,
        status:
          principalBalance === 0 && pendingInterest === 0
            ? "Closed"
            : "Active",
      };
    });

    setCustomers(updated);
    setSelectedCustomer(null);
    setShowPaymentReceipt(receiptData);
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
        deleteCustomer={deleteCustomer}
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