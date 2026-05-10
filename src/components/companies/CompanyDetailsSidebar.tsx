import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  HiOutlineMail,
  HiOutlineOfficeBuilding,
  HiOutlinePhone,
  HiOutlineLocationMarker,
  HiOutlineCalendar,
  HiOutlineGlobe,
} from "react-icons/hi";
import { FiExternalLink, FiLinkedin } from "react-icons/fi";
import { FaXTwitter } from "react-icons/fa6";
import { GrClose } from "react-icons/gr";

export type CompanyDetails = {
  id: string;
  name: string | null;
  logo_url: string | null;
  website_url: string | null;
  linkedin_url: string | null;
  twitter_url: string | null;
  phone: string | null;
  industry: string | null;
  city: string | null;
  state?: string | null;
  country: string | null;
  primary_domain: string | null;
  blog_url?: string | null;
  founded_year?: number | null;
  organization_revenue_printed?: string | null;
  estimated_num_employees?: number | null;
  raw_address?: string | null;
  postal_code?: string | null;
  createdAt?: string;
};

interface CompanyDetailsSidebarProps {
  company: CompanyDetails | null;
  onClose: () => void;
}

const normalizeWebsite = (url?: string | null) => {
  if (!url) return "";
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
};

const buildCompanyEmail = (company: CompanyDetails) => {
  const domain = company.primary_domain || company.website_url?.replace(/^https?:\/\//i, "");
  if (!domain) return "";
  return `Ask@${domain.replace(/\/.*$/, "")}`;
};

const formatDate = (value?: string) => {
  if (!value) return "Unknown";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown";
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

const formatLocation = (company: CompanyDetails) =>
  [company.raw_address, company.city, company.state, company.country, company.postal_code]
    .filter(Boolean)
    .join(", ") || "Location unavailable";

const statClass =
  "rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 shadow-[0_1px_4px_rgba(15,23,42,0.04)]";

const TypingText = ({ text, delay = 0 }: { text: string; delay?: number }) => {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    if (!text) {
      setDisplayedText("");
      return;
    }

    setDisplayedText("");
    let index = 0;
    const timeout = window.setTimeout(() => {
      const interval = window.setInterval(() => {
        if (index < text.length) {
          setDisplayedText(text.substring(0, index + 1));
          index += 1;
        } else {
          window.clearInterval(interval);
        }
      }, 14);
    }, delay * 45);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [text, delay]);

  return (
    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {displayedText}
    </motion.span>
  );
};

const CompanyDetailsSidebar = ({ company, onClose }: CompanyDetailsSidebarProps) => {
  if (!company) return null;

  const website = normalizeWebsite(company.website_url || company.primary_domain);
  const blog = normalizeWebsite(company.blog_url);
  const companyEmail = buildCompanyEmail(company);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.45 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 bg-slate-950"
        onClick={onClose}
      />

      <motion.aside
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "tween", ease: "easeInOut", duration: 0.25 }}
        className="fixed right-0 top-0 z-50 h-full w-full max-w-xl overflow-y-auto bg-white shadow-2xl"
      >
        <div className="flex min-h-full flex-col">
          <div className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-6 py-5 backdrop-blur">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200">
                  {company.logo_url ? (
                    <img
                      src={company.logo_url}
                      alt={company.name || "Company"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-xl font-semibold text-slate-600">
                      {(company.name || "C").charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                    <TypingText text={company.name || "Unnamed company"} />
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    <TypingText
                      text={
                        [company.city, company.country].filter(Boolean).join(", ") ||
                        "Unknown location"
                      }
                      delay={4}
                    />
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {company.industry ? (
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                        <TypingText text={company.industry} delay={8} />
                      </span>
                    ) : null}
                    {company.founded_year ? (
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                        <TypingText text={`Founded ${company.founded_year}`} delay={10} />
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close company details"
              >
                <GrClose className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-6 px-6 py-6">
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className={statClass}>
                <p className="text-xs uppercase tracking-[0.12em] text-slate-400">Employees</p>
                <p className="mt-2 text-lg font-semibold text-slate-900">
                  <TypingText
                    text={company.estimated_num_employees?.toLocaleString() || "Unknown"}
                    delay={12}
                  />
                </p>
              </div>
              <div className={statClass}>
                <p className="text-xs uppercase tracking-[0.12em] text-slate-400">Revenue</p>
                <p className="mt-2 text-lg font-semibold text-slate-900">
                  <TypingText
                    text={company.organization_revenue_printed || "Unknown"}
                    delay={16}
                  />
                </p>
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="text-lg font-semibold text-slate-900">Company details</h3>
              <div className="mt-4 space-y-4">
                <div className="flex items-start gap-3">
                  <HiOutlineMail className="mt-0.5 h-5 w-5 text-slate-500" />
                  <div>
                    <p className="text-sm text-slate-500">Email</p>
                    <p className="font-medium text-slate-900">
                      <TypingText
                        text={companyEmail || "No public email available"}
                        delay={18}
                      />
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <HiOutlinePhone className="mt-0.5 h-5 w-5 text-slate-500" />
                  <div>
                    <p className="text-sm text-slate-500">Phone</p>
                    <p className="font-medium text-slate-900">
                      <TypingText text={company.phone || "No phone available"} delay={21} />
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <HiOutlineOfficeBuilding className="mt-0.5 h-5 w-5 text-slate-500" />
                  <div>
                    <p className="text-sm text-slate-500">Industry</p>
                    <p className="font-medium text-slate-900">
                      <TypingText text={company.industry || "Not specified"} delay={24} />
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <HiOutlineLocationMarker className="mt-0.5 h-5 w-5 text-slate-500" />
                  <div>
                    <p className="text-sm text-slate-500">Location</p>
                    <p className="font-medium text-slate-900">
                      <TypingText text={formatLocation(company)} delay={27} />
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <HiOutlineCalendar className="mt-0.5 h-5 w-5 text-slate-500" />
                  <div>
                    <p className="text-sm text-slate-500">Added</p>
                    <p className="font-medium text-slate-900">
                      <TypingText text={formatDate(company.createdAt)} delay={30} />
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-5">
              <h3 className="text-lg font-semibold text-slate-900">Links</h3>
              <div className="mt-4 space-y-3">
                {website ? (
                  <a
                    href={website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3 text-slate-700 transition hover:bg-slate-50"
                  >
                    <div className="flex items-center gap-3">
                      <HiOutlineGlobe className="h-5 w-5 text-slate-500" />
                      <div>
                        <p className="text-sm text-slate-500">Website</p>
                        <p className="font-medium text-slate-900">
                          <TypingText
                            text={company.primary_domain || company.website_url || ""}
                            delay={33}
                          />
                        </p>
                      </div>
                    </div>
                    <FiExternalLink className="h-4 w-4 text-slate-500" />
                  </a>
                ) : null}
                {blog ? (
                  <a
                    href={blog}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3 text-slate-700 transition hover:bg-slate-50"
                  >
                    <div className="flex items-center gap-3">
                      <HiOutlineGlobe className="h-5 w-5 text-slate-500" />
                      <div>
                        <p className="text-sm text-slate-500">Blog</p>
                        <p className="font-medium text-slate-900">
                          <TypingText text={company.blog_url || ""} delay={36} />
                        </p>
                      </div>
                    </div>
                    <FiExternalLink className="h-4 w-4 text-slate-500" />
                  </a>
                ) : null}
              </div>

              <div className="mt-4 flex items-center gap-3">
                {company.linkedin_url ? (
                  <a
                    href={company.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A66C2] text-white"
                    aria-label="Company LinkedIn"
                  >
                    <FiLinkedin className="h-5 w-5" />
                  </a>
                ) : null}
                {company.twitter_url ? (
                  <a
                    href={company.twitter_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white"
                    aria-label="Company X"
                  >
                    <FaXTwitter className="h-4 w-4" />
                  </a>
                ) : null}
              </div>
            </section>
          </div>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
};

export default CompanyDetailsSidebar;
