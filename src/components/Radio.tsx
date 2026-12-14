import { useRef, type ReactNode } from "react";
import type { RefCallBack } from "react-hook-form";

interface Props {
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  onBlur?: () => void;
  children: ReactNode;
  describe: string;
  invalid: boolean;
  ref?: RefCallBack;
}

export const Radio = ({
  name,
  value,
  children,
  checked,
  onChange,
  onBlur,
  describe,
  invalid,
  ref,
}: Props) => {
  const radioRef = useRef<HTMLInputElement | null>(null);

  return (
    <label className="cursor-pointer h-6 flex items-center gap-2 px-2 rounded-sm outline outline-slate-500 hover:outline-lime focus-within:outline-lime has-checked:bg-lime/15 has-checked:outline-lime transition-colors">
      <input
        ref={(element: HTMLInputElement | null) => {
          radioRef.current = element;
          ref?.(element);
        }}
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        onBlur={onBlur}
        aria-describedby={describe}
        aria-invalid={invalid || undefined}
        className="relative size-[1.21875rem] appearance-none rounded-full ring-2 ring-inset ring-slate-700 after:absolute after:size-[10.5px] after:bg-lime/0 after:rounded-full after:top-1/2 after:right-1/2 after:translate-x-1/2 after:-translate-y-1/2 checked:ring-lime checked:after:bg-lime after:transition-colors transition-shadow outline-0"
      />
      <span className="preset-3">{children}</span>
    </label>
  );
};
