import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Receipt as ReceiptIcon } from "lucide-react";
import { PawnContext } from "../context/PawnContextObject";
import { calculateMonthlyInterest } from "../utils/interestCalculator";
import ReceiptModal from "../components/ReceiptModal";
import LoanReceiptContent from "../components/LoanReceiptContent";
import PaymentReceiptContent from "../components/PaymentReceiptContent";
import Card from "../components/ui/Card";
import Table from "../components/ui/Table";
import Button from "../components/ui/Button";
import InfoRow from "../components/ui/InfoRow";
import StatusBadge from "../components/ui/StatusBadge";
import { getInterestDueStatus } from "../utils/interestDueStatus";

function Section({ title, children }) {
  return (
    <Card className="mb-6">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400 mb-2">
        {title}
      </h3>
      {children}
    </Card>
  );
}

function CustomerDetails() {
  const navigate = useNavigate();
  const { id } = useParams();

  const { customers, shopProfile, refreshLoans, accrueInterest } = useContext(PawnContext);
  const [showLoanReceipt, setShowLoanReceipt] = useState(false);
  const [showPaymentReceipt, setShowPaymentReceipt] = useState(null);
  const [loadingCustomer, setLoadingCustomer] = useState(false);

  const customer = customers.find((c) => c.id === id);

  // Interest is stored as a monthly ledger entry. Refresh it when this page is
  // opened so the Pending Interest field always reflects every due month,
  // including when the customer details page has been left open from an older
  // session.
  useEffect(() => {
    let active = true;
    setLoadingCustomer(true);
    (async () => {
      try {
        const latest = await refreshLoans();
        if (active && latest.some((entry) => entry.id === id)) {
          await accrueInterest();
        }
      } catch {
        // Keep the last confirmed balance visible if the server is temporarily unavailable.
      } finally {
        if (active) setLoadingCustomer(false);
      }
    })();
    return () => { active = false; };
  }, [id, refreshLoans, accrueInterest]);

  if (loadingCustomer && !customer) {
    return <div className="p-8 text-slate-500">Loading customer details…</div>;
  }

  if (!customer) {
    return (
      <div className="p-8">
        <h2 className="text-xl font-semibold text-navy mb-4">
          No Customer Data Found
        </h2>
        <Button variant="secondary" onClick={() => navigate("/customers")}>
          Back
        </Button>
      </div>
    );
  }

  // Date Calculation
  const loanDate = new Date(customer.loanDate);
  const today = new Date();

  const daysPassed = Math.floor(
    (today - loanDate) / (1000 * 60 * 60 * 24)
  );

  const months = Math.floor(daysPassed / 30);

  const loanAmount = Number(customer.loanAmount) || 0;
  const interestRate = Number(customer.interestRate) || 0;

  const currentBalance = Number(customer.principalBalance ?? loanAmount);
  const pendingInterest = Number(customer.pendingInterest || 0);

  const currentMonthInterest = calculateMonthlyInterest(
    currentBalance,
    interestRate
  );

  const totalPayable = currentBalance + pendingInterest;
  const dueStatus = getInterestDueStatus(customer.nextInterestDueDate);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mt-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          {customer.customerImage && (
            <img
              src={customer.customerImage}
              alt="Customer"
              className="w-16 h-16 rounded-card object-cover shadow-soft"
            />
          )}
          <div>
            <h1 className="text-2xl font-bold text-navy">
              {customer.customerName}
            </h1>
            <div className="mt-1">
              <StatusBadge status={customer.status} />
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={() => setShowLoanReceipt(true)}
          >
            Loan Receipt
          </Button>
          <Button variant="outline" onClick={() => navigate("/customers")}>
            <ArrowLeft size={16} className="inline -mt-0.5 mr-1" />
            Back
          </Button>
        </div>
      </div>

      <Section title="Personal Details">
        <InfoRow label="Mobile" value={customer.mobile} />
        <InfoRow label="WhatsApp" value={customer.whatsapp || "-"} />
        <InfoRow label="Aadhaar" value={customer.aadhaar || "-"} />
      </Section>

      <Section title="Item Details">
        <InfoRow label="Metal Type" value={customer.loanType} />
        <InfoRow
          label="Purity"
          value={customer.purity || customer.goldType || "Not recorded"}
        />
        <InfoRow
          label="Item Type"
          value={customer.itemType || "Not recorded"}
        />
        <InfoRow label="Weight" value={`${customer.weight} g`} />
        <InfoRow
          label={customer.loanType === "Silver" ? "Silver Rate" : "Gold Rate"}
          value={`₹${customer.goldRate}`}
        />
      </Section>

      <Section title="Loan Details">
        <InfoRow label="Loan Amount" value={`₹${loanAmount}`} />
        <InfoRow
          label="Principal Balance"
          value={`₹${customer.principalBalance}`}
        />
        <InfoRow
          label="Pending Interest"
          value={`₹${pendingInterest.toFixed(2)}`}
        />
        <InfoRow label="Total Paid" value={`₹${customer.totalPaid}`} />
        <InfoRow label="Interest" value={`${interestRate}% / Month`} />
        <InfoRow label="Loan Date" value={customer.loanDate} />
        <InfoRow label="Next Monthly Interest Due" value={customer.nextInterestDueDate || "Not set"} />
        <p className={`mt-3 text-sm font-semibold ${dueStatus.tone}`}>{dueStatus.label}</p>
      </Section>

      <Section title="Description / Notes">
        <p className="text-sm text-navy whitespace-pre-wrap">
          {customer.description || "No notes added for this loan."}
        </p>
      </Section>

      <Section title="Transaction History">
        <Table>
          <Table.Head>
            <Table.TH>Date</Table.TH>
            <Table.TH>Type</Table.TH>
            <Table.TH>Payment</Table.TH>
            <Table.TH>Interest Added</Table.TH>
            <Table.TH>Interest Paid</Table.TH>
            <Table.TH>Principal Paid</Table.TH>
            <Table.TH>Balance</Table.TH>
            <Table.TH>Pending Interest Balance</Table.TH>
            <Table.TH>Receipt</Table.TH>
          </Table.Head>

          <Table.Body>
            {customer.ledger?.length > 0 ? (
              customer.ledger.map((item, index) => (
                <Table.TR key={index}>
                  <Table.TD>{item.date}</Table.TD>
                  <Table.TD>{item.type}</Table.TD>
                  <Table.TD className="whitespace-nowrap">₹{item.payment || 0}</Table.TD>
                  <Table.TD className="whitespace-nowrap">₹{item.interestAdded || 0}</Table.TD>
                  <Table.TD className="whitespace-nowrap">₹{item.interestPaid || 0}</Table.TD>
                  <Table.TD className="whitespace-nowrap">₹{item.principalPaid || 0}</Table.TD>
                  <Table.TD className="whitespace-nowrap">₹{item.balance ?? item.principal ?? 0}</Table.TD>
                  <Table.TD className="whitespace-nowrap">₹{Number(item.pendingInterestAfter || 0).toFixed(2)}</Table.TD>
                  <Table.TD>
                    {String(item.type || "").toUpperCase().startsWith("PAYMENT") && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setShowPaymentReceipt({
                            receiptNo: `PAY-${customer.id.slice(0, 8).toUpperCase()}-${index + 1}`,
                            date: item.date,
                            paymentType: item.type
                              .replace("Payment (", "")
                              .replace(")", ""),
                            amount: item.payment || 0,
                            interestPaid: item.interestPaid || 0,
                            principalPaid: item.principalPaid || 0,
                            principalBalanceAfter: item.balance ?? 0,
                            pendingInterestAfter:
                              item.pendingInterestAfter ?? null,
                          })
                        }
                      >
                        <ReceiptIcon size={14} className="inline -mt-0.5 mr-1" />
                        Receipt
                      </Button>
                    )}
                  </Table.TD>
                </Table.TR>
              ))
            ) : (
              <Table.TR>
                <Table.TD colSpan={9} className="text-center text-slate-400">
                  No Transactions
                </Table.TD>
              </Table.TR>
            )}
          </Table.Body>
        </Table>
      </Section>

      <Section title="Interest Summary">
        <InfoRow label="Days Completed" value={daysPassed} />
        <InfoRow label="Months Completed" value={months} />
        <InfoRow
          label="Current Month Interest"
          value={`₹${currentMonthInterest.toFixed(2)}`}
        />
        <InfoRow
          label="Accrued Pending Interest"
          value={`₹${pendingInterest.toFixed(2)}`}
        />

        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-500">
            Total Payable
          </span>
          <span className="text-2xl font-bold text-success">
            ₹{totalPayable.toFixed(2)}
          </span>
        </div>
      </Section>

      {showLoanReceipt && (
        <ReceiptModal
          title="Loan Receipt"
          filename={`Loan_Receipt_${customer.customerName}_${customer.loanDate}.pdf`}
          onClose={() => setShowLoanReceipt(false)}
        >
          <LoanReceiptContent shopProfile={shopProfile} customer={customer} />
        </ReceiptModal>
      )}

      {showPaymentReceipt && (
        <ReceiptModal
          title="Payment Receipt"
          filename={`Payment_Receipt_${customer.customerName}_${showPaymentReceipt.date}.pdf`}
          onClose={() => setShowPaymentReceipt(null)}
        >
          <PaymentReceiptContent
            shopProfile={shopProfile}
            customer={customer}
            payment={showPaymentReceipt}
          />
        </ReceiptModal>
      )}
    </motion.div>
  );
}

export default CustomerDetails;
