// file: `src/pages/americanCentury/components/ACISubNav.tsx`
import { NavLink } from "react-router-dom";
export function ACISubNav() {
    const base = "text-sm px-4 h-10 flex items-center rounded-md transition-colors font-medium";
    const inactive = "text-muted-foreground hover:bg-muted";
    const active = "bg-primary text-primary-foreground shadow-sm";
    return (
        <div className="border-b bg-white">
            <nav className="flex gap-2 px-4 py-2" aria-label="ACI workspace navigation">
                <NavLink to="/invest/leads" end className={({ isActive }) => `${base} ${isActive ? active : inactive}`} aria-label="Discover leads tab">
                    Discover
                </NavLink>
                <NavLink to="/invest/unlocked" className={({ isActive }) => `${base} ${isActive ? active : inactive}`} aria-label="Unlocked leads tab">
                    Unlocked
                </NavLink>
            </nav>
        </div>
    );
}