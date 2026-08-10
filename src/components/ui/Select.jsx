import { useId } from "react";

/**
 * Styled <select>, visually consistent with Input but with a static label
 * above rather than floating — native <select> elements don't support the
 * peer-placeholder-shown trick Input uses, since selects have no
 * placeholder state of their own.
 */
function Select({
  label,
  options = [],
  placeholder = "Select...",
  className = "",
  ...rest
}) {
  const id = useId();

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-medium text-slate-500 mb-1.5"
        >
          {label}
        </label>
      )}

      <select
        id={id}
        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-btn outline-none transition-shadow duration-150 focus:ring-4 focus:ring-gold/25 focus:border-gold"
        {...rest}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

export default Select;