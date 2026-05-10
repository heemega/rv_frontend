import {Call, Location, Sms} from "iconsax-reactjs";
import { BsStars } from "react-icons/bs";
import { TbBuildingSkyscraper } from "react-icons/tb";
import { FaLinkedinIn } from "react-icons/fa6";
import { VscBrowser } from "react-icons/vsc";
import { useState } from "react";
import api from "../services/api";
import Swal from "sweetalert2";
import {maskEmail, maskFullName, maskPhone} from "../utils/mask.ts";
import {useTranslation} from "react-i18next";

export type LeadCardMobileProps = {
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
};

export const LeadCardMobile: React.FC<LeadCardMobileProps> = ({
  name,
  title,
  location,
  company,
  email,
  phone,
  website,
  linkedin,
  // twitter,
  photo,
  lead,
  onClick,
  onEmailClick,
  readOnly = false,
  maskPII = false,
}) => {
  const [submitting, setSubmitting] = useState(false);
  const { t } = useTranslation();

  const handleLeadToDeal = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const response = await api.post("/users/add-lead-to-deal", { lead });
      if (response.data.status === "success") {
        await Swal.fire({
          icon: "success",
          title: "Lead added to deal successfully!",
          showConfirmButton: false,
          timer: 1500,
        });
      }
    } catch (error: any) {
      console.error("Error adding lead to deal:", error?.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#E4E7EC] w-full bg-white overflow-hidden md:hidden">
      {/* Header */}
      <div className="flex items-start justify-between p-4" onClick={onClick}>
        <div className="flex items-center min-w-0">
          <img src={photo} alt="profile" className="rounded-full h-11 w-11 flex-shrink-0" />
          <div className="ml-3 min-w-0">
            <h2 className="text-[#111827] text-sm font-semibold truncate">{maskPII ? maskFullName(name) : name}</h2>
            <p className="text-[#374151] text-sm truncate">{title}</p>
          </div>
        </div>
        <svg width="0" height="0" className="absolute">
          <linearGradient id="stars-gradient-lead-mobile" x1="100%" y1="100%" x2="0%" y2="0%">
            <stop stopColor="#3B82F6" offset="0%" />
            <stop stopColor="#2DD4BF" offset="100%" />
          </linearGradient>
        </svg>
        <BsStars className="h-6 w-6" style={{ fill: "url(#stars-gradient-lead-mobile)" }} />
      </div>

      {/* Body */}
      <div className="px-4 pb-3">
        <ul className="space-y-3">
          {/* Email */}
          <li className="flex items-center">
            <Sms size="18" color="#475367" className="flex-shrink-0" />
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onEmailClick?.(lead);
              }}
              className="ml-3 text-sm text-[#111827] truncate text-left hover:text-blue-600 hover:underline cursor-pointer"
            >
                {email === "email_not_unlocked@domain.com"
                  ? "NA"
                  : maskPII
                    ? maskEmail(email)
                    : email || "NA"}
            </button>
          </li>

          <li className="flex items-center">
            <Location size="18" color="#475367" className="flex-shrink-0" />
            <span className="ml-3 text-sm text-[#111827] truncate">
              {location && location.trim() ? location : "NA"}
            </span>
          </li>

          {/* Company/Role */}
          <li className="flex items-center">
            <TbBuildingSkyscraper className="w-4 h-4 text-[#475367] flex-shrink-0" />
            <span className="ml-3 text-sm text-[#111827] truncate">{company || "N/A"}</span>
          </li>

          {/* Phone */}
          <li className="flex items-center">
            <Call size="18" color="#475367" className="flex-shrink-0" />
            <span className="ml-3 text-sm text-[#111827] truncate">
                {!phone
                  ? "NA"
                  : maskPII
                    ? maskPhone(phone)
                    : phone}
            </span>
          </li>

          {/* Action row: LinkedIn, globe (website), Add to deal */}
          <li className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {linkedin && (
                <a
                  href={linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 bg-[#0073ae] rounded flex-shrink-0"
                  aria-label="LinkedIn"
                >
                  <FaLinkedinIn className="w-4 h-4 text-white" />
                </a>
              )}
              {website && (
                <a
                  href={website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 rounded border border-gray-200 bg-[#F9FAFB] flex-shrink-0"
                  aria-label="Website"
                >
                  <VscBrowser className="w-4 h-4 text-[#475367]" />
                </a>
              )}
            </div>
            {!readOnly && (
              <button
                disabled={submitting}
                onClick={handleLeadToDeal}
                className="ml-3 border border-teal-500 text-teal-600 px-4 py-1.5 rounded-full text-sm bg-white disabled:opacity-50"
              >
                {submitting ? t("leadcard_mobile.adding") : t("leadcard_mobile.add_to_deal")}
              </button>
            )}
          </li>
        </ul>
      </div>
    </div>
  );
};

export default LeadCardMobile;
