interface ButtonProps {
  title: string;
  onClick?: any;
  type?: "button" | "submit" | "reset";
  className?: string;
}

function Button({ title, onClick, type = "button", className }: ButtonProps) {
  return (
    <button
      type={type}
      className={`${className} bg-gradient-to-b from-[#1F96DD] to-[#19BDD2] w-full hover:bg-[#19BDD2] text-white font-bold py-3 px-6 rounded-full transition whitespace-nowrap`}
      onClick={onClick}
    >
      {title}
    </button>
  );
}

export default Button;
