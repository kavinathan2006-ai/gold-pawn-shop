/**
 * Premium card primitive. Plain white card with soft shadow by default;
 * `hover` adds a lift-on-hover shadow (good for clickable/summary cards),
 * `glass` switches to a translucent glassmorphism look (good over gradient
 * or image backgrounds).
 */
function Card({ children, hover = false, glass = false, className = "", ...rest }) {
  const base = glass
    ? "bg-white/70 backdrop-blur-md border border-white/40"
    : "bg-white border border-slate-100";

  return (
    <div
      className={`rounded-card ${base} shadow-soft p-6 transition-shadow duration-200 ${
        hover ? "hover:shadow-soft-lg" : ""
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export default Card;