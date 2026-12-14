import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
}

export const Button = ({ children, className = "" }: Props) => {
  return (
    <button
      type="submit"
      className={`cursor-pointer bg-lime px-5 h-7 rounded-full preset-3 hover:bg-lime/50 focus-visible:outline-2 outline-offset-2 outline-lime focus-visible: transition-colors ${className}`}
    >
      {children}
    </button>
  );
};
