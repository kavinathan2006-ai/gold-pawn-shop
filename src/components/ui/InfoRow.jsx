/**
 * A single label/value row for detail sections (Personal Details, Loan
 * Details, etc). Uses a fixed-width label column via CSS grid — this is
 * the actual structural fix for column alignment: every value in the
 * section starts at the exact same x-position, regardless of how long
 * any individual label's text is. Plain inline "<b>Label:</b> value"
 * text can't guarantee that; a grid can.
 */
function InfoRow({ label, value }) {
  return (
    <div className="grid grid-cols-[160px_1fr] gap-3 py-2 text-sm border-b border-slate-50 last:border-0">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-navy break-words">{value}</span>
    </div>
  );
}

export default InfoRow;
