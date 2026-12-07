import { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "icon";
type Size = "sm" | "md";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** primary: botón azul con texto. icon: botón redondo para íconos (ej. cruz). */
  variant?: Variant;
  /** Solo aplica a primary: sm = 26px de alto, md = 35px. */
  size?: Size;
};

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7b7bff]";

const variants: Record<Variant, string> = {
  primary: `w-full rounded-[3px] bg-[#25254f] text-xs uppercase tracking-wider text-white transition hover:bg-[#31316b] disabled:opacity-60 ${focusRing}`,
  icon: `flex h-9 w-9 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white ${focusRing}`,
};

const sizes: Record<Size, string> = {
  sm: "h-[26px]",
  md: "h-[35px]",
};

export default function ButtonAction({
  variant = "primary",
  size = "md",
  type = "button",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const sizeClass = variant === "primary" ? sizes[size] : "";

  return (
    <button
      type={type}
      className={`${variants[variant]} ${sizeClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
