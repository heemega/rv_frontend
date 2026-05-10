import logo from "../../assets/images/leadRep-full.png";
import { FaFacebookF, FaXTwitter, FaLinkedinIn } from "react-icons/fa6";

function Footer() {
  return (
    <div className="bg-[#0A3547] px-5 pt-5 pb-1.5 sm:px-10 sm:pt-10 sm:pb-2.5 lg:px-24 lg:pt-24 lg:pb-8">
      <div className="flex flex-col sm:flex-row flex-wrap justify-between gap-8">
        {/* Logo Section */}
        <div className="mb-5 sm:mb-0">
          <img src={logo} alt="LeadRep Logo" className="w-60" />
        </div>

        {/* Contact Us Section */}
        <div className="text-white mb-5 sm:mb-0">
          <h2 className="mb-3 font-semibold text-base leading-[100%] tracking-[0%]">
            Contact Us
          </h2>
          <ul className="space-y-2">
            <li>info@leadrep.ai</li>
            <li>Frankfurt, Germany</li>
          </ul>
        </div>

        {/* Social Media Section */}
        <div className="text-white mb-5 sm:mb-0">
          <h2 className="mb-3 font-semibold text-base leading-[100%] tracking-[0%]">
            Social Media
          </h2>
          <div className="flex space-x-4">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#028487] transition-colors duration-300"
            >
              <FaFacebookF className="w-5 h-5" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#028487] transition-colors duration-300"
            >
              <FaXTwitter className="w-5 h-5" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#028487] transition-colors duration-300"
            >
              <FaLinkedinIn className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Quick Links Section */}
        <div className="text-white mb-5 sm:mb-0">
          <h2 className="mb-3 font-semibold text-base leading-[100%] tracking-[0%]">
            Quick Links
          </h2>
          <ul className="space-y-2">
            <li>
              <a
                href="/"
                className="text-sm hover:text-[#028487] transition-colors duration-300"
              >
                Home
              </a>
            </li>
            <li>
              <a
                href="/about"
                className="text-sm hover:text-[#028487] transition-colors duration-300"
              >
                About Us
              </a>
            </li>
            <li>
              <a
                href="/features"
                className="text-sm hover:text-[#028487] transition-colors duration-300"
              >
                Features
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Copyright Section */}
      <div className="text-white text-center border-t border-gray-700 pt-6 mt-6">
        <span className="text-sm">
          &copy; {new Date().getFullYear()} LeadRep. All rights reserved.
        </span>
      </div>
    </div>
  );
}

export default Footer;
