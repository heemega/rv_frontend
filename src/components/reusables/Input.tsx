import React, { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";

interface InputProps {
  title: string;
  type: string;
  placeholder: string;
  value?: string;
  required?: boolean;
  name?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const Input: React.FC<InputProps> = ({
  title,
  type,
  placeholder,
  value,
  name,
  required,
  onChange,
}) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const togglePasswordVisibility = () => {
    setIsPasswordVisible((prev) => !prev);
  };

  return (
    <div className="my-1 relative">
      <label htmlFor={name}>
        {title}
        {required ? <span className="text-red-400">*</span> : null}
      </label>
      <br />
      <div className="relative">
        <input
          type={type === "password" && isPasswordVisible ? "text" : type}
          placeholder={placeholder}
          value={value}
          name={name}
          onChange={onChange}
          required={required ? true : false}
          className="border-[#EAECF0] border-1 py-2 px-3 rounded-xl w-full focus:outline focus:outline-mansa-light h-10"
        />
        {type === "password" && (
          <button
            type="button"
            onClick={togglePasswordVisibility}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
          >
            {isPasswordVisible ? <FaEyeSlash /> : <FaEye />}
          </button>
        )}
      </div>
    </div>
  );
};

export default Input;