import React from "react";

interface DropDownProps {
  title: string;
  data: string[];
  placeholder?: string;
  required?: boolean;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

const DropDown: React.FC<DropDownProps> = ({
  title,
  data,
  placeholder,
  required,
  name,
  value,
  onChange,
}) => {
  return (
    <div className="my-1">
      <label htmlFor={name}>
        {title} {required ? <span className="text-red-400">*</span> : null}
      </label>
      <br />
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="border-[#EAECF0] border-1 py-2 px-3 rounded-xl w-full focus:outline focus:outline-mansa-light h-10"
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {data.map((item, index) => (
          <option key={index} value={item}>
            {item}
          </option>
        ))}
      </select>
    </div>
  );
};

export default DropDown;
