import { createContext, useContext, useId } from "react";
import type { RefCallBack } from "react-hook-form";
import { NumericFormat } from "react-number-format";

interface NumberFieldContextValue {
  id: string;
  error?: string;
}

const NumberFieldContext = createContext<NumberFieldContextValue | null>(null);

const useNumberField = () => {
  const context = useContext(NumberFieldContext);
  if (!context) {
    throw new Error(
      "NumberField sub-components must be used within <NumberField>",
    );
  }
  return context;
};

const NumberFieldRoot = ({
  children,
  error,
  className = "",
}: {
  children: React.ReactNode;
  error?: string;
  className?: string;
}) => {
  const generatedId = useId();

  return (
    <NumberFieldContext.Provider value={{ id: generatedId, error }}>
      <div className={`flex flex-col gap-1.5 ${className}`}>{children}</div>
    </NumberFieldContext.Provider>
  );
};

const NumberFieldLabel = ({ children }: { children: React.ReactNode }) => {
  const { id } = useNumberField();
  return (
    <label htmlFor={id} className="preset-4 text-slate-700">
      {children}
    </label>
  );
};

const NumberFieldInput = ({
  position = "prefix",
  children,
  value,
  onChange,
  onBlur,
  ref,
  separator,
}: {
  children: React.ReactNode;
  position?: "prefix" | "suffix";
  value?: number;
  onChange: (v: number | undefined) => void;
  onBlur: () => void;
  ref: RefCallBack;
  separator?: boolean;
}) => {
  const { id, error } = useNumberField();
  return (
    <div
      className={`flex h-6 outline-1 outline-slate-500 rounded-sm preset-3 not-focus-within:hover:outline-slate-900 focus-within:outline-lime focus-within:*:first:bg-lime focus-within:*:first:text-slate-900 transition-colors has-aria-invalid:outline-red has-aria-invalid:*:first:bg-red has-aria-invalid:*:first:text-white ${position === "suffix" ? "flex-row-reverse" : "flex-row"}`}
    >
      <label
        className="px-2 py-1.5 h-full bg-slate-100 text-slate-700 transition-colors"
        htmlFor={id}
      >
        {children}
      </label>
      <NumericFormat
        aria-invalid={Boolean(error?.trim()) || undefined}
        aria-describedby={`${id}-error`}
        getInputRef={ref}
        value={value ?? ""}
        onValueChange={(values) => onChange(values.floatValue)}
        onBlur={onBlur}
        id={id}
        aria-required="true"
        className="min-w-0 flex-1 h-full px-2 outline-0"
        thousandSeparator={separator ? "," : undefined}
      />
    </div>
  );
};

const NumberFieldError = () => {
  const { id, error } = useNumberField();

  return (
    <span
      id={`${id}-error`}
      className={`preset-5 text-red ${!error?.trim() ? "sr-only" : ""}`}
    >
      {error}
    </span>
  );
};

NumberFieldRoot.Label = NumberFieldLabel;
NumberFieldRoot.Input = NumberFieldInput;
NumberFieldRoot.Error = NumberFieldError;

export { NumberFieldRoot as NumberField };
