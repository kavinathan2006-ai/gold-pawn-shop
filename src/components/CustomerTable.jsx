import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PawnContext } from "../context/PawnContextObject";
import ReceiptModal from "./ReceiptModal";
import LoanReceiptContent from "./LoanReceiptContent";
import Card from "./ui/Card";
import Table from "./ui/Table";
import Button from "./ui/Button";
import StatusBadge from "./ui/StatusBadge";
import { createWhatsAppReminder, getWhatsAppNumber } from "../utils/whatsappReminder";

function CustomerTable({
  customers = [],
  editCustomer,
  paymentCustomer,
}) {
  const navigate = useNavigate();
  const { shopProfile } = useContext(PawnContext);
  const [showLoanReceipt, setShowLoanReceipt] = useState(null);

  const openWhatsAppChat = (customer) => {
    const phone = getWhatsAppNumber(customer);
    if (!phone) {
      window.alert("Add a valid WhatsApp or mobile number for this customer first.");
      return;
    }
    const message = createWhatsAppReminder(customer, shopProfile);
    // This starts a normal staff-initiated WhatsApp chat. It does not depend
    // on Meta API credentials; staff can review the pre-filled message before sending.
      const whatsappUrl = `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
      // Navigate directly so popup blockers cannot strip the phone/message.
      window.location.assign(whatsappUrl);
  };

  return (
    <Card className="mt-8 p-0 overflow-hidden">
      <h2 className="text-lg font-semibold text-navy px-6 pt-6 pb-2">
        Customer List
      </h2>

      <div className="px-6 pb-6">
        <Table>
          <Table.Head>
            <Table.TH>Name</Table.TH>
            <Table.TH>Mobile</Table.TH>
            <Table.TH>Metal Type</Table.TH>
            <Table.TH>Purity</Table.TH>
            <Table.TH>Item Type</Table.TH>
            <Table.TH>Weight</Table.TH>
            <Table.TH>Loan</Table.TH>
            <Table.TH>Paid</Table.TH>
            <Table.TH>Interest Due</Table.TH>
            <Table.TH>Principal Balance</Table.TH>
            <Table.TH>Status</Table.TH>
            <Table.TH>Payment</Table.TH>
            <Table.TH>Receipt</Table.TH>
            <Table.TH>WhatsApp</Table.TH>
            <Table.TH>Edit</Table.TH>
          </Table.Head>

          <Table.Body>
            {customers.map((customer) => (
              <Table.TR key={customer.id}>
                <Table.TD>
                  <button
                    onClick={() => navigate(`/customer-details/${customer.id}`)}
                    className="font-semibold text-royal hover:text-navy transition-colors"
                  >
                    {customer.customerName}
                  </button>
                </Table.TD>

                <Table.TD>{customer.mobile}</Table.TD>
                <Table.TD>{customer.loanType}</Table.TD>
                <Table.TD>{customer.purity || customer.goldType || "-"}</Table.TD>
                <Table.TD>{customer.itemType || "-"}</Table.TD>
                <Table.TD className="whitespace-nowrap">{customer.weight} g</Table.TD>
                <Table.TD className="whitespace-nowrap">₹{customer.loanAmount}</Table.TD>
                <Table.TD className="whitespace-nowrap">₹{customer.totalPaid || 0}</Table.TD>
                <Table.TD className="whitespace-nowrap">₹{customer.pendingInterest || 0}</Table.TD>
                <Table.TD className="whitespace-nowrap">₹{customer.principalBalance || 0}</Table.TD>

                <Table.TD>
                  <StatusBadge status={customer.status} />
                </Table.TD>

                <Table.TD>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => paymentCustomer(customer)}
                  >
                    Payment
                  </Button>
                </Table.TD>

                <Table.TD>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setShowLoanReceipt(customer)}
                  >
                    Receipt
                  </Button>
                </Table.TD>

                <Table.TD>
                  <Button
                    size="sm"
                    variant="success"
                    disabled={!getWhatsAppNumber(customer)}
                    title="Open this customer's WhatsApp chat with a pre-filled payment reminder"
                    onClick={() => openWhatsAppChat(customer)}
                  >
                    WhatsApp
                  </Button>
                </Table.TD>

                <Table.TD>
                  <Button
                    size="sm"
                    variant="info"
                    onClick={() => editCustomer(customer.id)}
                  >
                    Edit
                  </Button>
                </Table.TD>
              </Table.TR>
            ))}
          </Table.Body>
        </Table>
      </div>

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
    </Card>
  );
}

export default CustomerTable;
