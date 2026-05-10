import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import logo from "../assets/images/leadRep-full.png";
import smallLogo from "/leadRep-logo.png";
import { useNavigate } from "react-router-dom";
import {
  Profile2User,
  People,
  Setting2,
  Headphone,
  Grid2,
  TriangleLogo,
  Bank,
  ArrowLeft2,
  Building4,
} from "iconsax-reactjs";
import { isTestEnv } from "../utils/env.ts";
import { useTranslation } from 'react-i18next';

type SidebarProps = {
  open?: boolean;
  onToggle?: () => void;
  className?: string;
  // When rendered as mobile overlay
  variant?: "desktop" | "mobile";
};

type SidebarItem = {
  key: string;
  name: string;
  Icon: React.ComponentType<any>;
  path: string;
  testOnly?: boolean;
  special?: boolean;
  tag?: string;
};

const sidebarItems: SidebarItem[] = [
  { key: "sidebar.dashboard", name: "Dashboard", Icon: Grid2, path: "/dashboard" },
  { key: "sidebar.leads", name: "Leads", Icon: People, path: "/leads" },
  { key: "sidebar.contacts", name: "Contacts", Icon: Profile2User, path: "/contacts", testOnly: true },
  { key: "sidebar.deals", name: "Deals", Icon: TriangleLogo, path: "/deals" },
  { key: "sidebar.companies", name: "Companies", Icon: Building4, path: "/companies", testOnly: true  },
  { key: "sidebar.investor", name: "Investor Relations", Icon: Bank, path: "/invest", special: true },
];

const bottomItems: SidebarItem[] = [
  { key: "sidebar.settings", name: "Settings", Icon: Setting2, path: "/settings" },
  { key: "sidebar.help", name: "Help Center", Icon: Headphone, path: "#" },
];

const Sidebar: React.FC<SidebarProps> = ({
  open: controlledOpen,
  onToggle,
  className,
  variant = "desktop",
}) => {
  const { t } = useTranslation();

  const [uncontrolledOpen, setUncontrolledOpen] = useState(true);
  const open = useMemo(
    () => (controlledOpen !== undefined ? controlledOpen : uncontrolledOpen),
    [controlledOpen, uncontrolledOpen]
  );
  const setOpen = (updater: (o: boolean) => boolean) => {
    if (onToggle) {
      onToggle();
    } else {
      setUncontrolledOpen(updater(open));
    }
  };
  const navigate = useNavigate();
  const user = localStorage.getItem("user")
    ? JSON.parse(localStorage.getItem("user") as string)
    : null;

  const filteredItems = sidebarItems.filter((item) => {
    if (item.testOnly && !isTestEnv) return false;
    if (item.special && !(isTestEnv || user?.email === "hafiz@leadrep.ai" || user?.email === "info@leadrep.ai" || user?.email?.toLowerCase() === "naeem_monsur@americancentury.com" || user?.email?.toLowerCase() === "martha_abiola@americancentury.com" || user?.email?.toLowerCase() === "heemega@gmail.com" ))
      return false;
    return true;
  });

  return (
    <div
      className={`group relative h-full ${className ?? ""}`}
      style={{
        minWidth: variant === "desktop" ? (open ? 208 : 56) : undefined,
        transition: "min-width 0.3s",
      }}
    >
      {/* Subtle edge handle */}
      {variant === "desktop" && (
        <button
          aria-label={open ? "Collapse sidebar" : "Expand sidebar"}
          onClick={() => setOpen((o) => !o)}
          className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 z-50 h-6 w-6 rounded-full border border-gray-200 bg-white text-gray-500 shadow-sm transition-all duration-200 opacity-60 hover:opacity-100 focus:opacity-100 hover:text-gray-700 hover:border-gray-300 hover:shadow"
        >
          <span
            className={`${
              open ? "" : "rotate-180"
            } inline-flex h-full w-full items-center justify-center transition-transform duration-200`}
          >
            <ArrowLeft2 size="16" color="#6B7280" />
          </span>
        </button>
      )}

      {/* Sidebar content */}
      <div
        className="transition-all duration-300 overflow-hidden bg-white h-full border-r border-gray-100"
        style={{ width: variant === "desktop" ? (open ? 208 : 56) : 264 }}
      >
        {open ? (
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="w-52 py-3 h-full flex flex-col justify-between"
          >
            <div>
              <div className="relative flex justify-center px-5 mb-6">
                <img src={logo} alt="LeadRep-logo" />
              </div>
              <ul className="p-1 space-y-1">
                {filteredItems.map(({ key, Icon, path, tag }) => (
                  <motion.li
                    key={key}
                    whileHover={{ scale: 1.02, backgroundColor: "#E9FFFF" }}
                    whileTap={{ scale: 0.98 }}
                    className="flex py-3 pl-5 cursor-pointer rounded-lg"
                    onClick={() => navigate(path)}
                  >
                    <span className="mr-3">
                      <Icon size="20" color="#475367" />
                    </span>
                    <span className="font-medium text-sm text-[#475367] leading-[145%]">
                      {t(key)}
                    </span>
                    {tag && (
                      <span
                        style={{
                          marginLeft: 8,
                          background: "#E0E7FF",
                          color: "#3730A3",
                          borderRadius: 6,
                          fontSize: 10,
                          fontWeight: 600,
                          padding: "2px 8px",
                          letterSpacing: 1,
                        }}
                      >
                        {tag}
                      </span>
                    )}
                  </motion.li>
                ))}
              </ul>
            </div>
            <ul className="space-y-1">
              {bottomItems.map(({ key, Icon, path }) =>
                path === "#" ? (
                  <a href="mailto:info@leadrep.ai" key={key}>
                    <motion.li
                      whileHover={{ scale: 1.02, backgroundColor: "#E9FFFF" }}
                      whileTap={{ scale: 0.98 }}
                      className="flex py-3 pl-5 cursor-pointer rounded-lg"
                    >
                      <span className="mr-3">
                        <Icon size="20" color="#475367" />
                      </span>
                      <span className="font-medium text-sm text-[#475367] leading-[145%]">
                        {t(key)}
                      </span>
                    </motion.li>
                  </a>
                ) : (
                  <motion.li
                    key={key}
                    whileHover={{ scale: 1.02, backgroundColor: "#E9FFFF" }}
                    whileTap={{ scale: 0.98 }}
                    className="flex py-3 pl-5 cursor-pointer rounded-lg"
                    onClick={() => navigate(path)}
                  >
                    <span className="mr-3">
                      <Icon size="20" color="#475367" />
                    </span>
                    <span className="font-medium text-sm text-[#475367] leading-[145%]">
                      {t(key)}
                    </span>
                  </motion.li>
                )
              )}
            </ul>
          </motion.div>
        ) : (
          <div className="w-14 py-3 h-full flex flex-col justify-between">
            <div className="flex items-center justify-center mt-2 mb-2">
              <img src={smallLogo} alt="LeadRep" className="w-8 h-8" />
            </div>
            <div className="flex flex-col items-center gap-6">
              {filteredItems.map(({ key, Icon, path, tag }) => (
                <button
                  key={key}
                  className="flex items-center justify-center w-10 h-10 rounded hover:bg-gray-100"
                  title={t(key)}
                  onClick={() => path !== "#" && navigate(path)}
                  style={{ position: "relative" }}
                >
                  <Icon size="24" color="#475367" />
                  {tag && (
                    <span
                      style={{
                        marginLeft: 4,
                        background: "#E0E7FF",
                        color: "#3730A3",
                        borderRadius: 6,
                        fontSize: 10,
                        fontWeight: 600,
                        padding: "2px 6px",
                        letterSpacing: 1,
                        position: "absolute",
                        top: 2,
                        right: 2,
                      }}
                    >
                      {tag}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="flex flex-col items-center gap-6 mb-4">
              {bottomItems.map(({ key, Icon, path }) => (
                <button
                  key={key}
                  className="flex items-center justify-center w-10 h-10 rounded hover:bg-gray-100"
                  title={t(key)}
                  onClick={() => path !== "#" && navigate(path)}
                >
                  <Icon size="24" color="#475367" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
