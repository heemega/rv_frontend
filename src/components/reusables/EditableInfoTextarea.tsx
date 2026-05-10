import { IconType } from "react-icons";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

interface InfoProps {
  icon: IconType;
  title: string;
  value?: string;
  index?: number;
  editable?: boolean;
  onChange?: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
  name: string;
}

export const EditableInfoTextarea: React.FC<InfoProps> = ({
  icon: Icon,
  title,
  value,
  index = 0,
  editable,
  onChange,
  name,
}) => {
  // Use local state to maintain the textarea value
  const [localValue, setLocalValue] = useState(value || "");

  // Update local value when the prop changes
  useEffect(() => {
    setLocalValue(value || "");
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setLocalValue(e.target.value);
    if (onChange) {
      onChange(e);
    }
  };

  return (
    <motion.div
      className="rounded-xl border border-slate-200 bg-white shadow-sm"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
    >
      <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3 bg-slate-50/70 rounded-t-xl">
        <Icon className="w-5 h-5 text-teal-500" aria-label={title} />
        <span className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
          {title}
        </span>
      </div>
      <div className="px-4 py-3">
        {editable ? (
          <textarea
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 shadow-sm focus:border-teal-400 focus:ring-2 focus:ring-teal-200"
            value={localValue}
            onChange={handleChange}
            name={name}
            rows={3}
          />
        ) : (
          <p className="text-sm text-slate-600">{localValue || "N/A"}</p>
        )}
      </div>
    </motion.div>
  );
};
