
type PlanBadgeProps = {
    currentPlan?: string | null;
    isTrial?: boolean;
    trialEndsAt?: string | null;
    isPastDue?: boolean;
    isEnterpriseManaged?: boolean;
    className?: string;
};

function formatPlanText(
    currentPlan?: string | null,
    isTrial?: boolean,
    trialEndsAt?: string | null,
    isPastDue?: boolean,
    isEnterpriseManaged?: boolean
) {
    if (isEnterpriseManaged) return "Enterprise (Managed)";
    const name = currentPlan ?? "free";
    const pretty = name.charAt(0).toUpperCase() + name.slice(1);

    if (isTrial && trialEndsAt) {
        const daysLeft = Math.max(
            0,
            Math.ceil((new Date(trialEndsAt).getTime() - Date.now()) / 86400000)
        );
        return `${pretty} Trial (${daysLeft} day${daysLeft !== 1 ? "s" : ""} left)`;
    }
    if (isPastDue) return `${pretty} — Past due`;
    return pretty;
}

export function PlanBadge({
                              currentPlan,
                              isTrial = false,
                              trialEndsAt = null,
                              isPastDue = false,
                              isEnterpriseManaged = false,
                              className = "",
                          }: PlanBadgeProps) {
    const text = formatPlanText(
        currentPlan,
        isTrial,
        trialEndsAt,
        isPastDue,
        isEnterpriseManaged
    );

    // Status-aware styling (subtle but clear)
    const base =
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium";
    const theme = isPastDue
        ? "bg-amber-100 text-amber-800"
        : isEnterpriseManaged
            ? "bg-indigo-100 text-indigo-800"
            : "bg-gray-100 text-gray-800";

    return (
        <span
            className={`${base} ${theme} ${className}`}
            aria-label={`${text}`}
            title={`${text}`}
        >
      {/* Crown/info icon */}
            <svg
                aria-hidden="true"
                className="h-3.5 w-3.5 opacity-80"
                viewBox="0 0 20 20"
                fill="currentColor"
            >
        <path d="M3 6l4 3 3-5 3 5 4-3v9H3z" />
      </svg>
      <span className="font-semibold">{text}</span>
    </span>
    );
}
