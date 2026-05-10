  export function Progress({ value=0, className="" }: { value?: number; className?: string }) {
    return (
      <div className={`w-full h-2 bg-gray-200 rounded-full ${className}`}>
        <div className="h-full bg-black rounded-full" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      </div>
    );
  }
