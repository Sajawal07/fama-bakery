import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

type Variant = "chocolate" | "cream" | "outline" | "outline-light";
type Size = "md" | "lg";

const base =
  "inline-flex select-none items-center justify-center gap-2.5 whitespace-nowrap rounded-full font-medium transition-[background-color,color,box-shadow,transform] duration-300 ease-out-soft active:scale-[0.97]";

const variants: Record<Variant, string> = {
  chocolate:
    "bg-chocolate text-malai shadow-[0_10px_24px_-12px_rgb(42_19_11/0.75)] hover:bg-cocoa hover:shadow-[0_16px_30px_-12px_rgb(42_19_11/0.7)]",
  cream:
    "bg-malai text-chocolate shadow-[0_10px_24px_-12px_rgb(42_19_11/0.65)] hover:bg-white hover:shadow-[0_16px_30px_-12px_rgb(42_19_11/0.6)]",
  outline: "text-chocolate ring-[1.5px] ring-inset ring-chocolate/30 hover:bg-chocolate hover:text-malai hover:ring-chocolate",
  "outline-light": "text-malai ring-[1.5px] ring-inset ring-malai/45 hover:bg-malai hover:text-chocolate hover:ring-malai",
};

const sizes: Record<Size, string> = {
  md: "min-h-12 px-5 text-base",
  lg: "min-h-14 px-7 text-[1.0625rem]",
};

interface Styled {
  variant?: Variant;
  size?: Size;
}

export function Button({ variant = "chocolate", size = "md", className, type = "button", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & Styled) {
  return <button type={type} className={cn(base, variants[variant], sizes[size], className)} {...props} />;
}

export function ButtonLink({
  variant = "chocolate",
  size = "md",
  external,
  className,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & Styled & { external?: boolean }) {
  const rel = external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return <a className={cn(base, variants[variant], sizes[size], className)} {...rel} {...props} />;
}
