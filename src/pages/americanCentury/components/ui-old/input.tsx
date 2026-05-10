  import * as React from "react";
  export function Input({ className="", ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
    return <input className={`w-full h-10 rounded-2xl border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-black ${className}`} {...props} />;
  }
