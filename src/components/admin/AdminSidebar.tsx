import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FiUsers,
  FiTarget,
  FiBriefcase,
  FiLogOut,
  FiChevronLeft,
  FiBarChart2,
  FiFileText,
} from "react-icons/fi";
import { motion } from "framer-motion";

interface AdminSidebarProps {
  open: boolean;
  onToggle: () => void;
  isMobile?: boolean;
}

const AdminSidebar = ({
  open,
  onToggle,
  isMobile = false,
}: AdminSidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/admin/login");
  };

  const handleLinkClick = () => {
    if (isMobile) {
      onToggle();
    }
  };

  const menuItems = [
    { path: "/admin/analytics", icon: FiBarChart2, label: "Analytics" },
    { path: "/admin/users", icon: FiUsers, label: "Users" },
    { path: "/admin/leads", icon: FiTarget, label: "General Leads" },
    { path: "/admin/lead-generator", icon: FiTarget, label: "Lead Generator" },
    { path: "/admin/companies", icon: FiBriefcase, label: "Companies" },
    { path: "/admin/blogs", icon: FiFileText, label: "Blogs" },
  ];

  return (
    <div
      className={`group relative ${
        isMobile ? "block" : "hidden md:block"
      } fixed left-0 top-0 h-screen z-40`}
      style={{
        width: open ? 256 : 56,
        transition: "width 0.3s",
      }}
    >
      {/* Toggle button - hide on mobile */}
      {!isMobile && (
        <button
          aria-label={open ? "Collapse sidebar" : "Expand sidebar"}
          onClick={onToggle}
          className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 z-50 h-6 w-6 rounded-full border border-white/20 bg-slate-800 text-white shadow-lg transition-all duration-200 opacity-60 hover:opacity-100 focus:opacity-100 hover:border-white/40 hover:shadow-xl"
        >
          <span
            className={`${
              open ? "" : "rotate-180"
            } inline-flex h-full w-full items-center justify-center transition-transform duration-200`}
          >
            <FiChevronLeft size={16} />
          </span>
        </button>
      )}

      {/* Sidebar content */}
      <div className="w-full h-screen bg-gradient-to-b from-gray-900 via-slate-900 to-gray-900 shadow-xl overflow-hidden">
        {open ? (
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="w-full h-full flex flex-col text-white"
          >
            <div className="p-6 text-2xl font-bold border-b border-white/10">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-teal-400">
                LeadRep
              </span>{" "}
              <span className="text-white">Admin</span>
            </div>
            <nav className="flex-1 p-4 overflow-hidden">
              <ul className="space-y-2">
                {menuItems.map((item) => (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      onClick={handleLinkClick}
                      className={`flex items-center p-3 rounded-lg transition-all duration-200 ${
                        location.pathname.startsWith(item.path)
                          ? "bg-gradient-to-r from-blue-500 to-teal-400 text-white shadow-lg shadow-blue-500/50"
                          : "text-gray-400 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <item.icon className="mr-3" size={20} />
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="p-4 border-t border-white/10">
              <button
                onClick={() => {
                  handleLinkClick();
                  handleLogout();
                }}
                className="flex items-center w-full p-3 text-gray-400 hover:bg-white/5 hover:text-white rounded-lg transition-all duration-200"
              >
                <FiLogOut className="mr-3" size={20} />
                Logout
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="w-full h-full flex flex-col justify-between items-center py-3">
            <div className="flex items-center justify-center mt-2 mb-6">
              <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-teal-400">
                L
              </span>
            </div>
            <div className="flex flex-col items-center gap-6 flex-1">
              {menuItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center justify-center w-10 h-10 rounded-lg transition-all duration-200 ${
                    location.pathname.startsWith(item.path)
                      ? "bg-gradient-to-r from-blue-500 to-teal-400 text-white shadow-lg shadow-blue-500/50"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`}
                  title={item.label}
                >
                  <item.icon size={24} />
                </Link>
              ))}
            </div>
            <div className="flex flex-col items-center mb-4">
              <button
                onClick={handleLogout}
                className="flex items-center justify-center w-10 h-10 rounded-lg text-gray-400 hover:bg-white/5 hover:text-white transition-all duration-200"
                title="Logout"
              >
                <FiLogOut size={24} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSidebar;
