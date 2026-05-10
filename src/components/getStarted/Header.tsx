import { useState } from "react";
import { Link } from "react-router-dom";
import logo from "../../assets/images/leadRep-full.png";

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="z-50 sticky top-0 bg-white flex justify-between items-center px-4 py-3 shadow-md md:px-6 lg:px-8">
      {/* Logo */}
      <div className="flex items-center flex-shrink-0">
        <Link to="/get-started" onClick={closeMenu}>
          <img src={logo} alt="leadRep logo" className="h-10 w-auto" />
        </Link>
      </div>

      {/* Navigation Links - Desktop (Centered) */}
      <nav className="hidden md:flex absolute left-1/2 transform -translate-x-1/2">
        <div className="flex space-x-6">
          {/* <Link
            to="/get-started"
            className="text-[#475467] font-medium text-sm hover:text-gray-900 transition-colors"
            onClick={closeMenu}
          >
            Home
          </Link> */}
          <Link
            to="https://calendly.com/hafiz-mama-4_m/30min"
            target="_blank"
            className="text-[#475467] font-medium text-sm hover:text-gray-900 transition-colors"
            onClick={closeMenu}
          >
            Talk to sales
          </Link>
        </div>
      </nav>

      {/* Contact Button and Mobile Menu */}
      <div className="flex items-center gap-4">
        {/* Contact Button - Desktop */}
        <button className="hidden md:block bg-gradient-to-b from-[#1F96DD] to-[#19BDD2] text-white font-medium py-3 px-6 rounded-full transition-colors whitespace-nowrap ">
          <Link to="/signup">Sign up</Link>
        </button>
        <button className="hidden md:block text-[#525866] font-medium py-3 px-6 rounded-full transition-colors whitespace-nowrap border border-[#E1E4EA]">
          <Link to="/signin">Sign in</Link>
        </button>

        {/* Hamburger Menu Button (Mobile Only) */}
        <button
          className="md:hidden p-2 focus:outline-none"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
          aria-expanded={isMenuOpen}
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {isMenuOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-16 bg-white pb-4 space-y-4 border-t border-gray-200 shadow-md">
          <nav className="flex flex-col space-y-3 pt-4 px-4">
            <Link
              to="/"
              className="text-[#475467] font-medium hover:text-gray-900 px-2 py-1 transition-colors"
              onClick={closeMenu}
            >
              Home
            </Link>
          </nav>
          <div className="px-4 flex flex-col space-y-2">
            <button
              className="w-full font-bold py-3 px-6 rounded-full transition-colors bg-gradient-to-b from-[#1F96DD] to-[#19BDD2] text-white"
              onClick={closeMenu}
            >
              <Link to="/signin">Sign up </Link>
            </button>
            <button
              className="w-full text-[#525866] font-bold py-3 px-6 rounded-full transition-colors border border-[#E1E4EA]"
              onClick={closeMenu}
            >
              <Link to="/signin">Sign in </Link>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
