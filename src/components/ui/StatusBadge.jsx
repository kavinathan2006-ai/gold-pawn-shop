/**
 * Pill-style status badge. Shared between CustomerTable and CustomerDetails
 * so the "Closed = green, Active = red" logic lives in exactly one place.
 */
function StatusBadge({ status }) {
  const isClosed = status === "Closed";
  const isCancelled = status === "Cancelled";
  return (
    <span
      className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
        isClosed
          ? "bg-success/10 text-success"
          : isCancelled
          ? "bg-slate-100 text-slate-600"
          : "bg-danger/10 text-danger"
      }`}
    >
      {status}
    </span>
  );
}

export default StatusBadge;
