function parseDate(value) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

export function getInterestDueStatus(nextInterestDueDate) {
  const due = parseDate(nextInterestDueDate);
  if (!due) return { label: "Monthly interest due date not set", tone: "text-slate-500", days: null };

  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((due - today) / 86_400_000);
  if (days < 0) return { label: `Monthly interest overdue by ${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"}`, tone: "text-danger", days };
  if (days === 0) return { label: "Monthly interest is due today", tone: "text-warning", days };
  return { label: `Monthly interest due in ${days} day${days === 1 ? "" : "s"}`, tone: days <= 3 ? "text-warning" : "text-success", days };
}
