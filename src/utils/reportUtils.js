// Parses a ledger entry's date string into a real Date object.
// Ledger dates are ISO (YYYY-MM-DD) for Loan/Interest entries, and — as of
// the ISO fix in Customers.jsx's makePayment — for Payment entries too.
// Older payment entries saved before that fix may still be in the
// browser's locale format (e.g. "8/1/2026"), so this falls back to the
// native Date parser for anything that isn't clearly ISO.
export function parseLedgerDate(dateStr) {
  if (!dateStr) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [year, month, day] = dateStr.split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  const parsed = new Date(dateStr);
  return isNaN(parsed.getTime()) ? null : parsed;
}

// Formats a Date as a local YYYY-MM-DD key. Deliberately does NOT use
// toISOString() for this, since toISOString() converts to UTC first —
// for anyone east of UTC (e.g. India, UTC+5:30), a local midnight
// timestamp can shift back to the previous day after that conversion.
export function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isPaymentEntry(entry) {
  return String(entry?.type || "").toUpperCase().startsWith("PAYMENT");
}

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isSameMonth(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

// Flattens every Payment-type ledger entry across all customers into one
// list, each tagged with the customer it belongs to and its parsed date.
// Entries with an unparseable date are dropped rather than crashing the
// report.
function getAllPaymentEntries(customers) {
  const entries = [];

  customers.forEach((customer) => {
    (customer.ledger || []).forEach((entry) => {
      if (!isPaymentEntry(entry)) return;

      const parsedDate = parseLedgerDate(entry.date);
      if (!parsedDate) return;

      entries.push({
        ...entry,
        customerId: customer.id,
        customerName: customer.customerName,
        parsedDate,
      });
    });
  });

  return entries;
}

function summarize(entries) {
  return entries.reduce(
    (totals, entry) => ({
      totalCollection: totals.totalCollection + Number(entry.payment || 0),
      interestCollected:
        totals.interestCollected + Number(entry.interestPaid || 0),
      principalCollected:
        totals.principalCollected + Number(entry.principalPaid || 0),
      count: totals.count + 1,
    }),
    { totalCollection: 0, interestCollected: 0, principalCollected: 0, count: 0 }
  );
}

/**
 * Builds a report for a single day: totals plus the individual
 * transactions, sorted oldest to newest.
 */
export function getDailyReport(customers, targetDate) {
  const dayEntries = getAllPaymentEntries(customers)
    .filter((entry) => isSameDay(entry.parsedDate, targetDate))
    .sort((a, b) => a.parsedDate - b.parsedDate);

  return {
    ...summarize(dayEntries),
    entries: dayEntries,
  };
}

/**
 * Builds a report for a whole month: totals, a day-by-day breakdown for
 * that month, and the individual transactions sorted oldest to newest.
 */
export function getMonthlyReport(customers, targetDate) {
  const monthEntries = getAllPaymentEntries(customers)
    .filter((entry) => isSameMonth(entry.parsedDate, targetDate))
    .sort((a, b) => a.parsedDate - b.parsedDate);

  const byDay = {};
  monthEntries.forEach((entry) => {
    const dayKey = formatDateKey(entry.parsedDate);
    if (!byDay[dayKey]) byDay[dayKey] = [];
    byDay[dayKey].push(entry);
  });

  const dailyBreakdown = Object.keys(byDay)
    .sort()
    .map((dayKey) => ({
      date: dayKey,
      ...summarize(byDay[dayKey]),
    }));

  return {
    ...summarize(monthEntries),
    dailyBreakdown,
    entries: monthEntries,
  };
}
