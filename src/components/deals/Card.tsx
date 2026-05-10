import {
  FiCopy,
  FiEdit2,
  FiMail,
  FiMessageSquare,
  FiPhone,
  FiX,
} from "react-icons/fi";
import Swal from "sweetalert2";
import {maskEmail, maskFullName, maskPhone} from "../../utils/mask.ts";

const truncateText = (value: string, maxLength: number) => {
  if (!value) return "";
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength)}...`;
};

const formatCompactNumber = (value: number) => {
  if (!Number.isFinite(value)) return "0";
  const absValue = Math.abs(value);
  if (absValue < 1000) return `${value}`;
  if (absValue < 1_000_000) return `${(value / 1_000).toFixed(1)}k`;
  if (absValue < 1_000_000_000) return `${(value / 1_000_000).toFixed(1)}m`;
  return `${(value / 1_000_000_000).toFixed(1)}b`;
};

export type Deal = {
  id?: string;
  name?: string;
  company?: string;
  title: string;
  dealValue?: number;
  meetingNo?: string;
  email?: string;
  phone?: string;
  photoUrl?: string;
  stageProbability?: number;
  weightedValue?: number;
  stageId?: string;
  suggestedMail?: {
    stage: string;
    subject: string;
    mail: string;
  } | null;
};

export const DealCard: React.FC<{
  deal: Deal;
  maskPII?: boolean;
  onDelete?: () => void;
  onEdit?: () => void;
  onMessage?: () => void;
  onMail?: () => void;
  stageProbability?: number;
}> = ({ deal, maskPII = false, onDelete, onEdit, onMessage, onMail, stageProbability }) => {
  const displayName = maskPII ? maskFullName(deal.name ?? "Unnamed Lead") : deal.name ?? "Unnamed Lead";
  const displayEmail = maskPII ? maskEmail(deal.email) : deal.email ?? "";
  const displayPhone = maskPII ? maskPhone(deal.phone) : deal.phone ?? "N/A";

  const handleCopyEmail = async () => {
    if (!displayEmail) return;
    try {
      await navigator.clipboard.writeText(displayEmail);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = displayEmail;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
    }
    Swal.fire({
      toast: true,
      position: "top",
      icon: "success",
      title: "Email copied",
      showConfirmButton: false,
      timer: 1500,
      timerProgressBar: true,
    });
  };

  const handleCopyPhone = async () => {
    if (!displayPhone) return;
    try {
      await navigator.clipboard.writeText(displayPhone);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = displayPhone;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
    }
    Swal.fire({
      toast: true,
      position: "top",
      icon: "success",
      title: "Phone copied",
      showConfirmButton: false,
      timer: 1500,
      timerProgressBar: true,
    });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      {/* Top row: badge + kebab */}
      <div className="mb-3 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-slate-100 overflow-hidden flex items-center justify-center text-xs font-semibold text-slate-600">
            {deal.photoUrl ? (
              <img
                src={deal.photoUrl}
                alt={deal.name || "Lead"}
                className="h-full w-full object-cover"
              />
            ) : (
              (displayName || "NA").charAt(0)
            )}
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">
              {displayName}
            </div>
            <div className="text-xs text-slate-500">
              {deal.title || "No title"}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            className="p-1.5 text-slate-500 hover:bg-slate-100 rounded"
            onClick={onEdit}
            aria-label="Edit deal"
          >
            <FiEdit2 className="h-4 w-4" />
          </button>
          <button
            className="p-1.5 text-slate-500 hover:bg-slate-100 rounded"
            onClick={onDelete}
            aria-label="Delete deal"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>
      </div>

    <div className="text-xs text-slate-500">
      {deal.company || "No company"}
    </div>
      <div className="mt-3 space-y-2 text-sm">
        <div className="flex items-center gap-2 text-slate-700">
          <FiMail className="h-4 w-4 text-teal-600" />
          {deal.email ? (
            <span className="relative group text-left text-slate-700">
              {truncateText(displayEmail, 20)}
              <span className="pointer-events-none absolute left-0 top-6 z-10 w-max max-w-[220px] rounded bg-slate-900 px-2 py-1 text-[11px] text-white opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
                {displayEmail}
              </span>
            </span>
          ) : (
            <span>NA</span>
          )}
          {deal.email && (
            <button
              type="button"
              className="ml-auto rounded p-1 text-slate-500 hover:bg-slate-100"
              onClick={handleCopyEmail}
              aria-label="Copy email"
              title="Copy email"
            >
              <FiCopy className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 text-slate-700">
          <FiPhone className="h-4 w-4 text-emerald-600" />
          {deal.phone ? (
            <span className="relative group text-left text-slate-700">
              {truncateText(displayPhone, 25)}
              <span className="pointer-events-none absolute left-0 top-6 z-10 w-max max-w-[220px] rounded bg-slate-900 px-2 py-1 text-[11px] text-white opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
                {displayPhone}
              </span>
            </span>
          ) : (
            <span>NA</span>
          )}
          {deal.phone && (
            <button
              type="button"
              className="ml-auto rounded p-1 text-slate-500 hover:bg-slate-100"
              onClick={handleCopyPhone}
              aria-label="Copy phone"
              title="Copy phone"
            >
              <FiCopy className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

    <div className="mt-3 flex items-center justify-between text-slate-800">
      <span className="text-lg font-semibold">
        ${formatCompactNumber(Number(deal.dealValue ?? 0))}
      </span>
      <div className="text-right">
        <div className="text-sm font-semibold">
          ${formatCompactNumber(Number(deal.weightedValue ?? 0))}
        </div>
        <div className="text-xs font-semibold text-slate-500">
          {Number(stageProbability ?? deal.stageProbability ?? 0)}%
        </div>
      </div>
    </div>

    <hr className="my-3 border-slate-200" />

      <div className="flex items-center justify-between">
        <button
          className="flex items-center gap-2 rounded-lg px-2 py-1 text-slate-700 hover:bg-slate-100"
          onClick={onMail}
          aria-label="Open suggested mail"
        >
          <FiMail className="h-4 w-4" />
        </button>
        <button
          className="flex items-center gap-2 rounded-lg px-2 py-1 text-slate-700 hover:bg-slate-100"
          onClick={onMessage}
          aria-label="Open comments"
        >
          <FiMessageSquare className="h-4 w-4" />
        </button>
      {/* <button className="flex items-center gap-2 rounded-lg px-2 py-1 text-slate-700 hover:bg-slate-100">
        <FiCalendar className="h-4 w-4" />
      </button> */}
      </div>
    </div>
  );
};
