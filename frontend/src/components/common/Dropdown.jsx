import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";

/**
 * Accessible custom dropdown select component.
 */
export default function Dropdown({
  label,
  options = [],
  value,
  onChange,
  placeholder = "Select an option",
  className = "",
  align = "left",
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const buttonId = useId();

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div ref={containerRef} className={`relative space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={buttonId} className="block text-sm font-medium text-[#1F2937]">
          {label}
        </label>
      )}

      <button
        id={buttonId}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-left text-sm text-[#1F2937] transition-colors hover:border-[#16A36A]/50 focus:border-[#16A36A] focus:outline-none focus:ring-2 focus:ring-[#16A36A]/20"
      >
        <span className={selectedOption ? "font-medium text-[#1F2937]" : "text-[#64748B]"}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            className={`absolute z-40 mt-1.5 max-h-60 w-full min-w-[12rem] overflow-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-slate-900/10 ${
              align === "right" ? "right-0" : "left-0"
            }`}
          >
            {options.map((option) => {
              const isSelected = option.value === value;
              const Icon = option.icon;

              return (
                <li key={option.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange?.(option.value, option);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                      isSelected
                        ? "bg-emerald-50 font-semibold text-[#0C6849]"
                        : "text-[#1F2937] hover:bg-[#F7FAF8]"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      {Icon && <Icon className="h-4 w-4 shrink-0 text-[#16A36A]" />}
                      <span className="truncate">{option.label}</span>
                    </span>
                    {isSelected && <Check className="h-4 w-4 shrink-0 text-[#16A36A]" />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
