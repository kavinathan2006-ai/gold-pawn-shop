import { useState } from "react";
import { motion } from "framer-motion";

const VARIANT_STYLES = {
  primary:
    "bg-gradient-to-r from-gold to-gold-dark text-navy shadow-gold-glow hover:brightness-105",
  secondary: "bg-navy text-white shadow-soft hover:bg-navy-light",
  success: "bg-gradient-to-r from-success to-emerald text-white shadow-soft",
  danger: "bg-gradient-to-r from-danger to-red-600 text-white shadow-soft",
  info: "bg-gradient-to-r from-royal to-blue-600 text-white shadow-soft",
  outline:
    "bg-white text-navy border border-slate-200 shadow-soft hover:border-gold",
};

const SIZE_STYLES = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-5 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

/**
 * Premium button primitive. Wraps a native <button> with hover/press scale
 * animation (Framer Motion), a self-contained ripple-on-click effect, and
 * loading/disabled states. Use variant + size to match context instead of
 * passing one-off className overrides where possible.
 */
function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  onClick,
  type = "button",
  className = "",
  ...rest
}) {
  const [ripples, setRipples] = useState([]);
  const isDisabled = disabled || loading;

  const handleClick = (e) => {
    if (isDisabled) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const rippleSize = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - rippleSize / 2;
    const y = e.clientY - rect.top - rippleSize / 2;
    const id = Date.now() + Math.random();

    setRipples((prev) => [...prev, { id, x, y, size: rippleSize }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 600);

    onClick?.(e);
  };

  return (
    <motion.button
      type={type}
      onClick={handleClick}
      disabled={isDisabled}
      whileHover={!isDisabled ? { scale: 1.03 } : undefined}
      whileTap={!isDisabled ? { scale: 0.97 } : undefined}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      className={`relative overflow-hidden inline-flex items-center justify-center gap-2 font-semibold rounded-btn transition-[filter,background-color] duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none ${VARIANT_STYLES[variant]} ${SIZE_STYLES[size]} ${className}`}
      {...rest}
    >
      {ripples.map((r) => (
        <span
          key={r.id}
          className="absolute rounded-full bg-white/40 pointer-events-none animate-ripple"
          style={{ left: r.x, top: r.y, width: r.size, height: r.size }}
        />
      ))}

      {loading && (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}

      {children}
    </motion.button>
  );
}

export default Button;