  import * as React from "react";
  export function Card({ className="", ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={`card ${className}`} {...props} />;
  }
  export function CardHeader({ className="", ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={`px-4 ${className}`} {...props} />;
  }
  export function CardTitle({ className="", ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
    return <h4 className={`text-lg py-2 font-semibold ${className}`} {...props} />;
  }
  export function CardContent({ className="", ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={`px-4 ${className}`} {...props} />;
  }
