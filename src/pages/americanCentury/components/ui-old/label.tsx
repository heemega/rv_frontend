  import * as React from "react";
  export function Label(props: React.LabelHTMLAttributes<HTMLLabelElement>) {
    return <label className="text-xs uppercase tracking-wide text-gray-600" {...props} />;
  }
