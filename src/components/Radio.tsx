import { useId, type ReactNode } from "react";

interface Props {
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  onBlur?: () => void;
  children: ReactNode;
}

export const Radio = ({
  name,
  value,
  children,
  checked,
  onChange,
  onBlur,
}: Props) => {
  const id = useId();

  return (
    <div className="h-6 flex items-center gap-2 px-2 rounded-sm outline outline-slate-500 has-hover:outline-lime focus-within:outline-lime has-checked:bg-lime/15 has-checked:outline-lime transition-colors">
      <input
        type="radio"
        name={name}
        value={value}
        id={id}
        checked={checked}
        onChange={() => onChange(value)}
        onBlur={onBlur}
        className="cursor-pointer relative size-[1.21875rem] appearance-none rounded-full ring-2 ring-inset ring-slate-700 after:absolute after:size-[10.5px] after:bg-lime/0 after:rounded-full after:top-1/2 after:right-1/2 after:translate-x-1/2 after:-translate-y-1/2 checked:ring-lime checked:after:bg-lime after:transition-colors transition-shadow outline-0"
      />
      <label htmlFor={id} className="preset-3">
        {children}
      </label>
    </div>
  );
};
