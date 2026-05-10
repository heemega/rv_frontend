import { Call, Location, ExportSquare, Sms } from "iconsax-reactjs";
import { BsStars } from "react-icons/bs";
import { TbBuildingSkyscraper } from "react-icons/tb";
import { FaXTwitter } from "react-icons/fa6";
import { FaLinkedinIn } from "react-icons/fa6";
import { VscBrowser } from "react-icons/vsc";
import PlainButton from "./reusables/PlainButton";
import { AnimatePresence, motion, useAnimation } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import api from "../services/api";
import Swal from "sweetalert2";
import {maskEmail, maskFullName, maskPhone} from "../utils/mask.ts";
import {useTranslation} from "react-i18next";

export const LeadCard: React.FC<{
  name: string;
  title: string;
  location: string;
  company: string;
  email: string;
  phone: string;
  website: string;
  category: string;
  reason: string;
  linkedin?: string;
  twitter?: string;
  photo: string;
  lead: any;
  onClick?: () => void;
  onEmailClick?: (lead: any) => void;
  readOnly?: boolean;
  maskPII?: boolean;
}> = ({
  name,
  title,
  location,
  company,
  email,
  phone,
  website,
  category,
  reason,
  linkedin,
  twitter,
  photo,
  lead,
  onClick,
  onEmailClick,
  readOnly = false,
  maskPII = false,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const categoryRef = useRef<HTMLButtonElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const maxTooltipWidth = 700;
  const controls = {
    name: useAnimation(),
    title: useAnimation(),
    email: useAnimation(),
    company: useAnimation(),
    website: useAnimation(),
    phone: useAnimation(),
    category: useAnimation(),
    location: useAnimation(),
  };

  const { t } = useTranslation();

  const refs = {
    name: useRef<HTMLHeadingElement>(null),
    title: useRef<HTMLParagraphElement>(null),
    email: useRef<HTMLButtonElement>(null),
    company: useRef<HTMLSpanElement>(null),
    website: useRef<HTMLAnchorElement>(null),
    phone: useRef<HTMLSpanElement>(null),
    category: useRef<HTMLButtonElement>(null),
    location: useRef<HTMLSpanElement>(null),
  };
  const handleLeadToDeal = async () => {
    try {
      const response = await api.post("/users/add-lead-to-deal", { lead });
      if (response.data.status === "success") {
        Swal.fire({
          icon: "success",
          title: "Lead added to deal successfully!",
          showConfirmButton: false,
          timer: 1500,
        });
      }
    } catch (error: any) {
      console.error("Error adding lead to deal:", error.message);
    }
  };

  useEffect(() => {
    const checkOverflow = () => {
      Object.entries(refs).forEach(([key, ref]) => {
        if (ref.current) {
          const isOverflowing =
            ref.current.scrollWidth > ref.current.clientWidth;
          const animation = controls[key as keyof typeof controls];

          if (isOverflowing) {
            const distance = ref.current.scrollWidth - ref.current.clientWidth;
            animation.start({
              x: [0, -distance],
              transition: {
                duration: 3 + distance * 0.01,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "linear",
              },
            });
          } else {
            animation.stop();
            animation.set({ x: 0 });
          }
        }
      });
    };

    checkOverflow();
    window.addEventListener("resize", checkOverflow);
    return () => window.removeEventListener("resize", checkOverflow);
  }, [name, title, company, email, website, category, phone, location]);

  return (
    <div className="rounded-2xl border-2 border-[#E4E7EC] w-full md:max-w-[320px] overflow-hidden">
      {/* Header Section */}
      <div className="flex justify-between p-4 md:p-5" onClick={onClick}>
        <div className="flex items-center min-w-0">
          <img
            src={photo}
            alt="profile"
            className="rounded-full h-12 w-12 flex-shrink-0"
          />
          <div className="ml-3 min-w-0 overflow-hidden">
            <motion.h2
              ref={refs.name}
              animate={controls.name}
              className="text-[#475367] text-sm md:text-base font-medium md:whitespace-nowrap truncate"
            >
              {maskPII ? maskFullName(name) : name}
            </motion.h2>
            <motion.p
              ref={refs.title}
              animate={controls.title}
              className="text-[#475367] text-xs md:text-sm md:whitespace-nowrap truncate"
            >
              {title}
            </motion.p>
          </div>
        </div>
        <svg width="0" height="0" className="absolute">
          <linearGradient id="stars-gradient" x1="100%" y1="100%" x2="0%" y2="0%">
            <stop stopColor="#3B82F6" offset="0%" />
            <stop stopColor="#2DD4BF" offset="100%" />
          </linearGradient>
        </svg>

        {/* Gradient Icon Implementation */}
        <div className="inline-block">
          <BsStars
            className="h-8 w-8 flex-shrink-0"
            style={{ fill: "url(#stars-gradient)" }}
          />
        </div>
      </div>

      {/* Details Section */}
      <div className="border-t border-b border-[#E4E7EC] p-4 md:p-5">
        <ul className="space-y-4">
          {/* Email */}
          <li className="flex items-center">
            <Sms size="20" color="#475367" className="flex-shrink-0" />
            <div className="ml-4 min-w-0 overflow-hidden">
              <motion.button
                type="button"
                ref={refs.email}
                animate={controls.email}
                onClick={(event) => {
                  event.stopPropagation();
                  onEmailClick?.(lead);
                }}
                className="text-sm md:text-base md:whitespace-nowrap truncate block text-left hover:text-blue-600 hover:underline cursor-pointer"
              >
                {email === "email_not_unlocked@domain.com"
                  ? "NA"
                  : maskPII
                    ? maskEmail(email)
                    : email || "NA"}
              </motion.button>
            </div>
          </li>

          {/* location */}
          <li className="flex items-center">
            <Location size="20" color="#475367" className="flex-shrink-0" />
            <div className="ml-4 min-w-0 overflow-hidden">
              <motion.span
                ref={refs.location}
                animate={controls.location}
                className="text-sm md:text-base md:whitespace-nowrap truncate block"
              >
                {location || "NA"}
              </motion.span>
            </div>
          </li>

          {/* Company */}
          <li className="flex items-center">
            <TbBuildingSkyscraper className="w-5 h-5 text-[#475367] flex-shrink-0" />
            <div className="ml-4 min-w-0 overflow-hidden">
              <motion.span
                ref={refs.company}
                animate={controls.company}
                className="text-sm md:text-base md:whitespace-nowrap truncate block"
              >
                {company}
              </motion.span>
            </div>
          </li>

          {/* Phone */}
          <li className="flex items-center">
            <Call size="20" color="#475367" className="flex-shrink-0" />
            <div className="ml-4 min-w-0 overflow-hidden">
              <motion.span
                ref={refs.phone}
                animate={controls.phone}
                className="text-sm md:text-base md:whitespace-nowrap truncate block"
              >
                {!phone
                  ? "NA"
                  : maskPII
                    ? maskPhone(phone)
                    : phone}
              </motion.span>
            </div>
          </li>

          {/* Social Links */}
          <li className="flex gap-2">
            {linkedin && (
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1 bg-[#0073ae] rounded flex-shrink-0"
              >
                <FaLinkedinIn className="w-5 h-5 text-white" />
              </a>
            )}
            {twitter && (
              <a
                href={twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1 bg-black rounded-full flex-shrink-0"
              >
                <FaXTwitter className="w-5 h-5 text-white" />
              </a>
            )}
          </li>

          {/* Website */}
          <li className="flex items-center">
            <VscBrowser className="w-5 h-5 text-[#475367] flex-shrink-0" />
            <div className="ml-4 bg-[#F9FAFB] rounded flex items-center flex-1 min-w-0">
              <div className="ml-4 min-w-0 overflow-hidden">
                <motion.a
                  ref={refs.website}
                  animate={controls.website}
                  href={website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs md:text-sm md:whitespace-nowrap truncate block text-[#475367]"
                >
                  {website || "NA"}
                </motion.a>
              </div>
              <ExportSquare
                size="16"
                color="#475367"
                className="mx-2 flex-shrink-0"
              />
            </div>
          </li>
        </ul>
      </div>

      {/* Footer Section */}
      <div className="p-4 md:p-5 flex flex-col md:flex-row md:justify-between gap-3 relative">
        <div className="relative">
          <button
            ref={categoryRef}
            className="bg-[#FFF5E5] text-[#D6B691] text-xs md:text-sm font-medium py-2 px-3 rounded-lg w-full text-left overflow-hidden md:whitespace-nowrap truncate"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            <motion.span
              ref={refs.category}
              animate={controls.category}
              className="block truncate"
            >
              {category}
            </motion.span>
          </button>

          {/* Tooltip */}
          <AnimatePresence>
            {isHovered && (
              <motion.div
                ref={tooltipRef}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.2 }}
                className="absolute bottom-full mb-2 ml-10 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-sm rounded-lg py-2 px-4 shadow-lg z-10"
                style={{
                  width: "auto",
                  maxWidth: `${maxTooltipWidth}px`,
                  minWidth: "300px",
                  whiteSpace: "normal",
                  wordWrap: "break-word",
                }}
              >
                <div className="whitespace-normal text-left pl-16">
                  {reason}
                </div>
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-b-4 border-l-transparent border-r-transparent border-b-gray-900" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        {!readOnly && (
          <div className="flex-shrink-0">
            <PlainButton title={t("leadcard.add_to_deal")} onClick={handleLeadToDeal} />
          </div>
        )}
      </div>
    </div>
  );
};
