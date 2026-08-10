/**
 * Pill-style status badge. Shared between CustomerTable and CustomerDetails
 * so the "Closed = green, Active = red" logic lives in exactly one place.
 */
function StatusBadge({ status }) {
  const isClosed = status === "Closed";
  return (
    <span
      className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
        isClosed
          ? "bg-success/10 text-success"
          : "bg-danger/10 text-danger"
      }`}
    >
      {status}
    </span>
  );
}

export default StatusBadge;
