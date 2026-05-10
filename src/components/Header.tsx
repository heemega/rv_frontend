import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { IoIosSearch } from "react-icons/io";
import { CiBellOn } from "react-icons/ci";
import { ArrowDown2, Logout, Setting2 } from "iconsax-reactjs";
import { FiMenu } from "react-icons/fi";
import profile from "../assets/images/avatar.png";
import {AccountMenuUpgradeCTA} from "./AccountMenuUpgradeCTA.tsx";
import {PlanBadge} from "./PlanBadge.tsx";
import {Divider} from "./reusables/Dividers.tsx";
import LanguageSwitcher from "./LanguageSwitcher.tsx";
import {isTestEnv} from "../utils/env.ts";
import {useTranslation} from "react-i18next";

type HeaderProps = {
  onMenuClick?: () => void;
};

export const Header = ({ onMenuClick }: HeaderProps) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { t } = useTranslation();

  const user = localStorage.getItem("user")
    ? JSON.parse(localStorage.getItem("user") as string)
    : null;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSignOut = () => {
    localStorage.clear();
    navigate("/signin");
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };
    return (
        <header className="sticky top-0 z-40 w-full h-16 bg-white flex items-center justify-between px-4 md:px-6 py-2 border-b border-[#E4E7EC] shadow-sm">
            {/* Left: Hamburger (mobile) + Search */}
            <div className="flex items-center gap-3">
              <button
                className="p-2 rounded-md bg-[#F9FAFB] text-gray-700 md:hidden"
                aria-label="Open menu"
                onClick={onMenuClick}
              >
                <FiMenu className="text-xl" />
              </button>
              <div className="flex items-center">
                <button
                  className="p-2 rounded-md bg-[#F9FAFB] text-gray-700 md:hidden"
                  onClick={() => setIsSearchOpen(!isSearchOpen)}
                >
                  <IoIosSearch className="text-xl" />
                </button>
                <div
                  className={`md:flex items-center bg-[#F9FAFB] rounded-md px-4 py-2 w-64 max-w-md ${
                    isSearchOpen ? "absolute top-16 left-0 w-full p-4" : "hidden"
                  } md:relative md:top-0 md:w-64 md:p-2`}
                >
                  <IoIosSearch className="text-gray-500 text-xl mr-2" />
                  <input
                    type="text"
                    placeholder={t("header.search_here")}
                    className="w-full bg-transparent outline-none text-sm text-gray-700 placeholder-gray-400"
                  />
                </div>
              </div>
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-6">
                {/* Notification Icon */}
                <div className="relative">
                    <div className="p-2 bg-[#F9FAFB] rounded-full hover:bg-gray-100 cursor-pointer">
                        <CiBellOn className="text-[#475367] text-2xl"/>
                    </div>
                </div>

                <AccountMenuUpgradeCTA
                    currentPlan={user?.subscriptionName}
                />

                {/* Profile Info with Dropdown */}
                <div ref={dropdownRef} className="relative">
                    <div
                        className="flex items-center gap-3 cursor-pointer hover:bg-[#F9FAFB] p-2 rounded-md transition"
                        onClick={toggleDropdown}
                    >
                        <img
                            src={profile}
                            alt="User"
                            className="h-10 w-10 object-cover rounded-full"
                        />
                        <div className="hidden md:flex flex-col">
              <span className="text-sm font-semibold text-gray-800">
                {user?.firstName || ""} {user?.lastName || ""}
              </span>
                            <span className="text-xs text-gray-500">{user?.email}</span>
                        </div>
                        <ArrowDown2
                            size="20"
                            color="#475367"
                            className={`transition-transform ${
                                isDropdownOpen ? "rotate-180" : ""
                            }`}
                        />
                    </div>

                    {/* Dropdown Menu */}
                    {isDropdownOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-100">
                            <div className="flex flex-col px-4 py-2 cursor-pointer">
                                <PlanBadge
                                    currentPlan={user.subscriptionName}
                                />
                            </div>

                            <AccountMenuUpgradeCTA
                                currentPlan={user.subscriptionName}
                                className="w-auto flex-none"
                            />
                            <Divider />
                            <div
                                className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                                onClick={() => {
                                    navigate("/settings");
                                    setIsDropdownOpen(false);
                                }}
                            >
                                <Setting2 size="16" className="mr-3 text-gray-500"/>
                              {t("header.settings")}
                            </div>
                            <Divider />
                          { isTestEnv &&
                          <LanguageSwitcher />
                          }

                          <Divider />
                            <div
                                className="flex items-center px-4 py-2 text-sm text-red-600 hover:bg-gray-100 cursor-pointer"
                                onClick={handleSignOut}
                            >
                                <Logout size="16" className="mr-3 text-red-500"/>
                              {t("header.sign_out")}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};
