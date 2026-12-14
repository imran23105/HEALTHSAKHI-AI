import { forwardRef, useId } from "react";

const baseInputClasses =
  "w-full rounded-xl border bg-white text-sm text-[#1F2937] placeholder:text-[#64748B]/75 transition-colors duration-200 focus:outline-none focus:ring-2";

const stateClasses = {
  normal: "border-slate-200 focus:border-[#16A36A] focus:ring-[#16A36A]/20",
  error: "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20",
};

/**
 * Accessible form input component with label, helper text, error messaging, and icon slots.
 */
export const Input = forwardRef(function Input(
  {
    label,
    hint,
    error,
    leftIcon: LeftIcon,
    rightIcon: RightIcon,
    id,
    required = false,
    className = "",
    containerClassName = "",
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const feedbackId = `${inputId}-feedback`;

  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[#1F2937]"
        >
          {label}
          {required && <span className="ml-1 text-rose-600" aria-hidden="true">*</span>}
        </label>
      )}

      <div className="relative">
        {LeftIcon && (
          <LeftIcon
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
        )}
        <input
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? feedbackId : undefined}
          className={`${baseInputClasses} h-11 ${
            LeftIcon ? "pl-10" : "px-3.5"
          } ${RightIcon ? "pr-10" : "pr-3.5"} ${
            error ? stateClasses.error : stateClasses.normal
          } disabled:cursor-not-allowed disabled:bg-slate-50 ${className}`}
          {...props}
        />
        {RightIcon && (
          <RightIcon
            className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
        )}
      </div>

      {(error || hint) && (
        <p
          id={feedbackId}
          className={`text-xs ${error ? "font-medium text-rose-600" : "text-[#64748B]"}`}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
});

/**
 * Accessible multi-line textarea component matching the Input design tokens.
 */
export const Textarea = forwardRef(function Textarea(
  {
    label,
    hint,
    error,
    id,
    required = false,
    rows = 4,
    className = "",
    containerClassName = "",
    ...props
  },
  ref
) {
  const generatedId = useId();
  const textareaId = id || generatedId;
  const feedbackId = `${textareaId}-feedback`;

  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-sm font-medium text-[#1F2937]"
        >
          {label}
          {required && <span className="ml-1 text-rose-600" aria-hidden="true">*</span>}
        </label>
      )}

      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? feedbackId : undefined}
        className={`${baseInputClasses} px-3.5 py-2.5 ${
          error ? stateClasses.error : stateClasses.normal
        } disabled:cursor-not-allowed disabled:bg-slate-50 ${className}`}
        {...props}
      />

      {(error || hint) && (
        <p
          id={feedbackId}
          className={`text-xs ${error ? "font-medium text-rose-600" : "text-[#64748B]"}`}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
});

export default Input;
