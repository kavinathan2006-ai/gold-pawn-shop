import { calculateMonthlyInterest } from "./interestCalculator";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "Not recorded";

  const parsedDate = new Date(`${date}T00:00:00`);
  return Number.isNaN(parsedDate.getTime())
    ? date
    : new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(parsedDate);
};

const formatShopContact = (shopProfile) =>
  [shopProfile.address, shopProfile.phone, shopProfile.email]
    .filter(Boolean)
    .join(" | ");

export function createWhatsAppReminder(customer, shopProfile) {
  const principalBalance = Number(customer.principalBalance ?? customer.loanAmount) || 0;
  const monthlyInterest = calculateMonthlyInterest(
    principalBalance,
    customer.interestRate
  );
  const pendingInterest = Number(customer.pendingInterest) || 0;
  const loanNumber = customer.loanNumber || `LOAN-${customer.id.slice(0, 8).toUpperCase()}`;
  const shopName = shopProfile.shopName || "Your Pawn Shop";
  const shopContact = formatShopContact(shopProfile);
  const nextDueDate = formatDate(customer.nextInterestDueDate);

  return [
    `Dear ${customer.customerName},`,
    "",
    `This is a friendly monthly payment reminder from *${shopName}*.`,
    "",
    "*Loan details*",
    `Loan number: ${loanNumber}`,
    `Loan type: ${customer.loanType || "Not recorded"} - ${customer.itemType || "Item"}`,
    `Loan date: ${formatDate(customer.loanDate)}`,
    `Loan amount: ${formatCurrency(customer.loanAmount)}`,
    `Principal balance: ${formatCurrency(principalBalance)}`,
    `Monthly interest amount due: ${formatCurrency(monthlyInterest)}`,
    `Interest due date: ${nextDueDate}`,
    `Current pending interest: ${formatCurrency(pendingInterest)}`,
    `Total amount currently payable: ${formatCurrency(principalBalance + pendingInterest)}`,
    "",
    "Please visit the shop or contact us to make your payment. Thank you for your continued trust.",
    "",
    `Regards,\n*${shopName}*${shopContact ? `\n${shopContact}` : ""}`,
  ].join("\n");
}

export function getWhatsAppNumber(customer) {
  let number = String(customer.whatsapp || customer.mobile || "").replace(/\D/g, "");

  // Accept Indian numbers entered as 10 digits, 91 + 10 digits, or 0 + 10 digits.
  if (number.length === 11 && number.startsWith("0")) number = number.slice(1);
  if (number.length === 10) number = `91${number}`;

  // WhatsApp requires an international number; do not open WhatsApp home for
  // incomplete test values such as "242422".
  return /^\d{11,15}$/.test(number) ? number : "";
}
