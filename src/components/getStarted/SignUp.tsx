import { BuyerPersona } from "./BuyerPersona";
import { motion } from "framer-motion";
import { FiGlobe, FiLinkedin, FiMail, FiPhone } from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";
import {pushToDataLayer} from "../../utils/gtm.ts";

interface LeadPreview {
  id: string;
  name: string;
  title: string;
  company: string;
  email: string;
  phone: string;
  website?: string;
  status?: "new" | "hot" | "warm" | "cold";
}
const statusStyles: Record<NonNullable<LeadPreview["status"]>, string> = {
  new: "bg-emerald-100 text-emerald-700",
  hot: "bg-red-100 text-red-700",
  warm: "bg-amber-100 text-amber-700",
  cold: "bg-slate-100 text-slate-600",
};
function MatchPill() {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs text-emerald-700">
      <span className="h-2 w-2 rounded-full bg-emerald-500" />
      95% match score
    </div>
  );
}

function LeadCard({ lead }: { lead: LeadPreview }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="group relative rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow"
    >
      {/* share icon placeholder */}
      <div className="absolute right-3 top-3 text-slate-300">• • •</div>

      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-slate-100" />
        <div>
          <p className="font-medium text-slate-900">{lead.name}</p>
          <p className="text-xs text-slate-500">{lead.title}</p>
        </div>
      </div>

      <div className="mt-3 space-y-2 text-sm text-slate-700">
        <div className="flex items-center gap-2">
          <FiMail className="shrink-0" /> {lead.email}
        </div>
        <div className="flex items-center gap-2">
          <FiPhone className="shrink-0" /> {lead.phone}
        </div>
        <div className="flex items-center gap-2">
          <FiGlobe className="shrink-0" /> {lead.company}
        </div>
        {lead.website && (
          <a
            href={lead.website}
            target="_blank"
            className="flex items-center gap-2 text-sky-600 hover:underline"
            rel="noreferrer"
          >
            <FiLinkedin className="shrink-0" />{" "}
            {lead.website.replace(/^https?:\/\//, "")}
          </a>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between">
        {lead.status && (
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
              statusStyles[lead.status]
            }`}
          >
            {lead.status}
          </span>
        )}
        <button className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
          Add lead
        </button>
      </div>
    </motion.div>
  );
}
const leads: LeadPreview[] = [
  {
    id: "1",
    name: "Mr. John Doe",
    title: "CEO",
    company: "Timbu Ltd",
    email: "john@email.com",
    phone: "+49-812345678",
    website: "https://www.timbu.io",
    status: "warm",
  },
  {
    id: "2",
    name: "Ms. Jane Doe",
    title: "CEO",
    company: "Acme",
    email: "jane@email.com",
    phone: "+49-812345679",
    website: "https://www.acme.com",
    status: "hot",
  },
  {
    id: "3",
    name: "Mrs. Esther Howard",
    title: "CFO",
    company: "Chill Ltd",
    email: "esther@email.com",
    phone: "+49-812345680",
    website: "https://www.chill.com",
    status: "new",
  },
  {
    id: "4",
    name: "Mr. Chris Ben",
    title: "CEO",
    company: "Trio Inc",
    email: "chris@email.com",
    phone: "+49-812345681",
    website: "https://www.trio.io",
    status: "cold",
  },
  {
    id: "5",
    name: "Ms. Joy Doe",
    title: "CMO",
    company: "Asepa",
    email: "joy@email.com",
    phone: "+49-812345682",
    website: "https://www.asepa.io",
    status: "warm",
  },
  {
    id: "6",
    name: "Mr. John Deo",
    title: "CEO",
    company: "Timbu Ltd",
    email: "john.deo@email.com",
    phone: "+49-812345683",
    website: "https://www.timbu.io",
    status: "warm",
  },
];
function LeadsGrid() {
  return (
    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {leads.map((lead) => (
        <LeadCard key={lead.id} lead={lead} />
      ))}
    </div>
  );
}

const SignUpComponent = () => {
  const location = useLocation();
  const signUpData = location.state?.signUpData;
  const navigate = useNavigate();
  const handleNext = () => {
    pushToDataLayer("signup_started", {
      source: "leads_preview_cta"
    });
    navigate("/sign-up-email", {
      state: { signUpData },
    });
  };

  return (
    <div className="p-4 bg-white">
      <div className="flex flex-col lg:flex-row lg:space-x-4">
        <div className="w-full lg:w-2/5">
          <BuyerPersona data={signUpData} />
        </div>
        <div className="w-full lg:w-3/5 mt-4 lg:mt-0">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl p-8 text-center text-black shadow-md"
          >
            <div className="mx-auto max-w-xl text-black">
              <div className="text-2xl md:text-3xl font-semibold">
                10 High-Quality Leads Found!
              </div>
              <span className="mt-2 text-lg text-black block">
                Our AI has identified perfect matches for your business. Sign up
                now to unlock detailed contact information.
              </span>
              <button
                className="mt-5 inline-flex items-center rounded-xl cursor-pointer bg-[#1F93DE] px-4 py-2 text-xl font-extrabold text-white shadow hover:bg-[#1a7bb8] md:px-5 md:py-2.5"
                onClick={handleNext}
              >
                Sign Up Free
              </button>
            </div>
          </motion.div>
          <div className="flex items-center justify-between my-4">
            <h2 className="text-base font-semibold text-slate-700">
              Qualified Leads Preview
            </h2>
            <MatchPill />
          </div>
          <div className="relative" aria-label="Leads preview (locked)">
            {/* the blur/lock overlay */}
            <div className="absolute inset-0 z-10 pointer-events-auto" />

            {/* apply strong blur + disable interaction + prevent text selection */}
            <div className="blur-xs pointer-events-none select-none">
              <LeadsGrid />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUpComponent;
