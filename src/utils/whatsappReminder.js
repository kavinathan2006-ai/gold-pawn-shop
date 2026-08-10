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

const getNextMonthlyDueDate = (customer) => {
  const baseDate = new Date(`${customer.lastInterestDate || customer.loanDate}T00:00:00`);

  if (Number.isNaN(baseDate.getTime())) return "Not recorded";

  const dueDate = new Date(baseDate);
  dueDate.setMonth(dueDate.getMonth() + 1);
  return formatDate(dueDate.toISOString().slice(0, 10));
};

export function createWhatsAppReminder(customer, shopProfile) {
  const principalBalance = Number(customer.principalBalance ?? customer.loanAmount) || 0;
  const monthlyInterest = calculateMonthlyInterest(
    principalBalance,
    customer.interestRate
  );
  const pendingInterest = Number(customer.pendingInterest) || 0;
  const loanNumber = `LOAN-${customer.id.slice(0, 8).toUpperCase()}`;
  const shopName = shopProfile.shopName || "Your Pawn Shop";
  const shopContact = formatShopContact(shopProfile);
  const nextDueDate = getNextMonthlyDueDate(customer);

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
    `Monthly interest due: ${formatCurrency(monthlyInterest)}`,
    `Payment due date: ${nextDueDate}`,
    `Pending interest: ${formatCurrency(pendingInterest)}`,
    "",
    "Please visit the shop or contact us to make your payment. Thank you for your continued trust.",
    "",
    `Regards,\n*${shopName}*${shopContact ? `\n${shopContact}` : ""}`,
  ].join("\n");
}

export function getWhatsAppNumber(customer) {
  const number = String(customer.whatsapp || customer.mobile || "").replace(/\D/g, "");

  if (number.length === 10) return `91${number}`;
  return number;
}
