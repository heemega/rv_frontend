import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../reusables/Button";
import logo from "../../assets/images/leadRep-full.png";

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="z-50 sticky top-0 flex flex-wrap justify-between items-center px-4 py-3 bg-gray-200 shadow-md">
      {/* Logo */}
      <div className="flex items-center">
        <img src={logo} alt="leadRep-logo" className="h-10 w-auto" />
      </div>

      {/* Hamburger Menu Button (Mobile Only) */}
      <button
        className="md:hidden p-2 focus:outline-none"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M4 6h16M4 12h16m-7 6h7"
          />
        </svg>
      </button>

      {/* Navigation Links */}
      <nav
        className={`${
          isMenuOpen ? "block" : "hidden"
        } md:flex md:items-center md:space-x-6 w-full md:w-auto mt-4 md:mt-0`}
      >
        <Link
          to="/"
          className="block text-gray-900 font-bold hover:text-gray-700"
        >
          Home
        </Link>
        <Link
          to="/features"
          className="block text-gray-500 hover:text-gray-900"
        >
          Features
        </Link>
      </nav>

      {/* Sign-in and Sign-up Buttons */}
      <div
        className={`${
          isMenuOpen ? "block" : "hidden"
        } md:flex md:items-center md:space-x-4 md:w-auto mt-4 md:mt-0`}
      >
        <div className="flex items-center gap-5">
          <div className="flex-1">
            <Link
              to="/signin"
              className="block text-gray-900 hover:text-gray-700"
              onClick={() => navigate("/signin")}
            >
              Sign in
            </Link>
          </div>
          <div className="flex-1 whitespace-nowrap">
            <Button title="Sign Up" onClick={() => navigate("/signup")} />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
