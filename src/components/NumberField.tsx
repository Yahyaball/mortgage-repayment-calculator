import { createContext, useContext, useId } from "react";

interface NumberFieldContextValue {
  id: string;
}

const NumberFieldContext = createContext<NumberFieldContextValue | null>(null);

const useNumberFieldId = () => {
  const context = useContext(NumberFieldContext);
  if (!context) {
    throw new Error(
      "NumberField sub-components must be used within <NumberField>",
    );
  }
  return context.id;
};

const NumberFieldRoot = ({ children }: { children: React.ReactNode }) => {
  const generatedId = useId();

  return (
    <NumberFieldContext.Provider value={{ id: generatedId }}>
      <div className="flex flex-col gap-1.5">{children}</div>
    </NumberFieldContext.Provider>
  );
};

const NumberFieldLabel = ({ children }: { children: React.ReactNode }) => {
  const id = useNumberFieldId();
  return (
    <label htmlFor={id} className="preset-4 text-slate-700">
      {children}
    </label>
  );
};

const NumberFieldInput = ({
  position = "prefix",
  children,
}: {
  children: React.ReactNode;
  position?: "prefix" | "suffix";
}) => {
  const id = useNumberFieldId();
  return (
    <div className="flex h-6 items-center outline-1 outline-slate-500 rounded-sm preset-3 not-focus-within:hover:outline-slate-900 focus-within:outline-lime focus-within:*:first:bg-lime focus-within:*:first:text-slate-900">
      <span className="px-2 py-1.5 h-full bg-slate-100 text-slate-700">
        {children}
      </span>
      <input id={id} type="number" className="w-full h-full px-2 outline-0" />
    </div>
  );
};

NumberFieldRoot.Label = NumberFieldLabel;
NumberFieldRoot.Input = NumberFieldInput;

export { NumberFieldRoot as NumberField };
