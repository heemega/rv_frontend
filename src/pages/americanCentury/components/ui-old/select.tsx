  import * as React from "react";
  export function Select({children }: { value?: string; onValueChange?: (v: string)=>void; children: React.ReactNode }) {
    return <div className="relative">{children}</div>;
  }
  export function SelectTrigger({ children }: { children: React.ReactNode }) { return <div className="h-10 px-3 border rounded-2xl flex items-center justify-between text-sm bg-white">{children}</div>; }
  export function SelectValue({ placeholder }: { placeholder?: string }) { return <span className="text-gray-600">{placeholder}</span>; }
  export function SelectContent({ children }: { children: React.ReactNode }) { return <div className="mt-2 p-2 border rounded-2xl bg-white grid gap-1">{children}</div>; }
  export function SelectItem({ value, children, onSelect }: { value: string; children: React.ReactNode; onSelect?: (v: string)=>void }) {
    return <button className="text-left px-3 py-2 rounded-xl hover:bg-gray-100" onClick={()=>onSelect && onSelect(value)}>{children}</button>;
  }
