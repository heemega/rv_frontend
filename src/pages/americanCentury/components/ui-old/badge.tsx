  import * as React from "react";
  export function Badge({ children, variant="default", className="" }: {children: React.ReactNode; variant?: "default"|"secondary"|"outline"; className?: string}) {
    const styles = {
      default: "bg-black text-white",
      secondary: "bg-gray-100 text-gray-900",
      outline: "border border-gray-300 text-gray-700",
    } as const;
    return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[variant]} ${className}`}>{children}</span>;
  }
