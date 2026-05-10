import React from "react";

interface PlainButtonProps {
  title: string;
  className?: string;
  onClick?: any;
}

const PlainButton: React.FC<PlainButtonProps> = ({
  title,
  className,
  onClick,
}) => {
  return (
    <button
      className={`${className} w-full border-1 border-mansa-dark text-mansa-dark hover:text-white bg-white hover:bg-mansa-light py-3 px-6 rounded-full transition`}
      onClick={onClick}
    >
      {title}
    </button>
  );
};

export default PlainButton;
