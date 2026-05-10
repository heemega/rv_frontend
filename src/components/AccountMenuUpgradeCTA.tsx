import { useNavigate } from "react-router-dom";
import {useTranslation} from "react-i18next";

type Props = {
    currentPlan?: string;
    canManageBilling?: boolean;          // optional styling hook
    className?: string;
    onTrack?: (event: string, payload?: Record<string, unknown>) => void;

};

export function AccountMenuUpgradeCTA({
                                          currentPlan,
                                          canManageBilling = true,
                                          className = "",
                                          onTrack,
                                      }: Props) {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const ctaLabel = t("click_to_upgrade.label");


    const disabled = !canManageBilling;

    const handleClick = () => {
        onTrack?.("account_menu_cta_click", { currentPlan, label: ctaLabel });
        return navigate("/pay");
    };

    return (
        <div className={`flex flex-col gap-2 ${className}`}>
            <button
                type="button"
                onClick={handleClick}
                disabled={disabled}
                className={[
                    "inline-flex items-center justify-center rounded-md px-3.5 py-2 text-sm font-medium transition shadow-sm",
                    disabled
                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                        : "bg-gradient-to-r from-blue-500 to-teal-400 hover:from-blue-600 hover:to-teal-500 active:scale-[.99] text-white",
                ].join(" ")}
                aria-label={ctaLabel}
                title={disabled ? "Only account owners can change plans" : ctaLabel}
            >
                <svg
                    aria-hidden="true"
                    className="mr-2 h-4 w-4 opacity-90 text-white"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                >
                    <path d="M10 2l2.39 4.84 5.34.78-3.86 3.76.91 5.32L10 14.77 4.22 16.7l.91-5.32L1.27 7.62l5.34-.78L10 2z" />
                </svg>
                {ctaLabel}
            </button>
        </div>
    );
}