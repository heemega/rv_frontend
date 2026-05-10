import { Link } from "react-router-dom";
import logo from "../../assets/images/leadRep-full.png";
import { FaXTwitter } from "react-icons/fa6";
import { FaLinkedin } from "react-icons/fa";
import { FaInstagramSquare } from "react-icons/fa";

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white w-full py-6 px-4 shadow-md md:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Logo - Left aligned */}
        <div className="flex-shrink-0 order-1 md:order-none">
          <Link to="/">
            <img src={logo} alt="leadRep logo" className="h-10 w-auto" />
          </Link>
        </div>

        {/* Social Icons - Centered */}
        <div className="flex gap-4 order-3 md:order-none">
          <a
            href="https://x.com/leadrepai?s=21&t=8QHYXmfLWFc5nUAtKtEkhA"
            aria-label="Twitter"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaXTwitter className="text-[#475467] h-6 w-6 hover:text-[#1DA1F2] transition-colors" />
          </a>
          <a
            href="https://www.linkedin.com/company/leadrepai/"
            aria-label="LinkedIn"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaLinkedin className="text-[#475467] h-6 w-6 hover:text-[#0077B5] transition-colors" />
          </a>
          <a
            href="https://www.instagram.com/leadrep.ai/"
            aria-label="Instagram"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaInstagramSquare className="text-[#475467] h-6 w-6 hover:text-[#E1306C] transition-colors" />
          </a>
        </div>

        {/* Copyright - Right aligned */}
        <div className="order-2 md:order-none flex flex-col items-center md:items-end gap-2">
          <div className="flex gap-4">
            <Link
              to="/imprint"
              className="text-[#101828] font-normal text-sm md:text-base hover:underline transition-colors"
            >
              Imprint
            </Link>
            <Link
              to="/data-privacy"
              className="text-[#101828] font-normal text-sm md:text-base hover:underline transition-colors"
            >
              Data Privacy
            </Link>
          </div>
          <p className="text-[#101828] font-normal text-sm md:text-base text-center md:text-right">
            © {new Date().getFullYear()} Leadrep. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
