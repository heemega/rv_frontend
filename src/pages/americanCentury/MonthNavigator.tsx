import React from "react";

interface MonthNavigatorProps {
    value: Date;
    onChange: (date: Date) => void;
    minYear?: number;
}

const formatMonthYear = (date: Date) =>
    date.toLocaleString("default", { month: "short", year: "numeric" });

const MonthNavigator: React.FC<MonthNavigatorProps> = ({
                                                           value,
                                                           onChange,
                                                           minYear = 2020,
                                                       }) => {
    const now = new Date();
    const isFuture =
        value.getFullYear() > now.getFullYear() ||
        (value.getFullYear() === now.getFullYear() && value.getMonth() >= now.getMonth());

    const canGoLeft = !isFuture;
    const canGoRight =
        value.getFullYear() > minYear ||
        (value.getFullYear() === minYear && value.getMonth() > 0);

    const handleLeft = () => {
        if (canGoLeft) {
            const nextMonth = new Date(value);
            nextMonth.setMonth(nextMonth.getMonth() + 1);
            if (
                nextMonth.getFullYear() < now.getFullYear() ||
                (nextMonth.getFullYear() === now.getFullYear() &&
                    nextMonth.getMonth() <= now.getMonth())
            ) {
                onChange(nextMonth);
            }
        }
    };

    const handleRight = () => {
        if (canGoRight) {
            const prevMonth = new Date(value);
            prevMonth.setMonth(prevMonth.getMonth() - 1);
            onChange(prevMonth);
        }
    };

    return (
        <div className="flex items-center gap-2">
            <button
                className="px-2 py-1 rounded bg-gradient-to-r from-blue-500 to-teal-400 hover:from-blue-600 hover:to-teal-500 text-white disabled:opacity-50"
                onClick={handleLeft}
                disabled={!canGoLeft}
                aria-label="Next month"
            >
                &#8592;
            </button>
            <span className="font-semibold text-lg">{formatMonthYear(value)}</span>
            <button
                className="px-2 py-1 rounded bg-gradient-to-r from-blue-500 to-teal-400 hover:from-blue-600 hover:to-teal-500 text-white disabled:opacity-50"
                onClick={handleRight}
                disabled={!canGoRight}
                aria-label="Previous month"
            >
                &#8594;
            </button>
        </div>
    );
};

export default MonthNavigator;