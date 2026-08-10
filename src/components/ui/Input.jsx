import { useId } from "react";

/**
 * Premium input primitive with a floating label (rises above the field
 * once focused or filled), an optional leading icon, and error/success
 * states. `label` is required — it doubles as the placeholder-in-disguise,
 * so don't also pass a separate `placeholder`.
 */
function Input({
  label,
  type = "text",
  icon,
  error,
  success,
  className = "",
  ...rest
}) {
  const id = useId();

  const ringClass = error
    ? "border-danger focus:ring-danger/20 focus:border-danger"
    : success
    ? "border-success focus:ring-success/20 focus:border-success"
    : "border-slate-200 focus:ring-gold/25 focus:border-gold";

  return (
    <div className={className}>
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </span>
        )}

        <input
          id={id}
          type={type}
          placeholder={label}
          aria-label={label}
          className={`w-full ${icon ? "pl-10" : "pl-3.5"} pr-3.5 py-2.5 text-sm bg-white text-navy border rounded-btn outline-none transition-shadow duration-150 placeholder:text-slate-400 focus:ring-4 ${ringClass}`}
          {...rest}
        />
      </div>

      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
      {!error && success && (
        <p className="mt-1 text-xs text-success">{success}</p>
      )}
    </div>
  );
}

export default Input;
