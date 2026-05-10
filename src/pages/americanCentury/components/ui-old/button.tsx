  import * as React from "react";
  import clsx from "clsx";
  export function Button({ className, variant="default", size="md", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & {variant?: "default"|"secondary"|"outline"|"ghost"; size?: "sm"|"md"|"lg"|"icon"}) {
    const base = "inline-flex items-center justify-center rounded-2xl border text-sm font-medium transition-colors focus:outline-none disabled:opacity-50 disabled:pointer-events-none";
    const variants = {
      default: "bg-black text-white hover:bg-black/90 border-transparent",
      secondary: "bg-gray-100 text-gray-900 hover:bg-gray-200 border-transparent",
      outline: "bg-white text-gray-900 border-gray-300 hover:bg-gray-50",
      ghost: "bg-transparent text-gray-700 hover:bg-gray-100 border-transparent",
    } as const;
    const sizes = {
      sm: "h-9 px-3",
      md: "h-10 px-4",
      lg: "h-11 px-5",
      icon: "h-10 w-10 p-0",
    } as const;
    return <button className={clsx(base, variants[variant], sizes[size], className)} {...props} />;
  }
  export default Button;
