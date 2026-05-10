import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import { FiMenu } from 'react-icons/fi';

const AdminLayout = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(true);

    return (
        <div className="flex h-screen bg-gray-100 overflow-hidden">
            <AdminSidebar open={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />

            {/* Mobile Header */}
            <div className="md:hidden fixed top-0 left-0 right-0 bg-gray-900 text-white p-4 z-50 flex justify-between items-center">
                <span className="font-bold text-lg">LeadRep Admin</span>
                <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                    <FiMenu className="text-2xl" />
                </button>
            </div>

            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 z-40 bg-gray-900/95 md:hidden pt-16">
                    <AdminSidebar open={true} onToggle={() => setIsMobileMenuOpen(false)} isMobile={true} />
                </div>
            )}

            <main
                className="flex-1 h-screen overflow-y-auto p-4 mt-16 md:mt-0 transition-all duration-300"
            >
                <Outlet />
            </main>
        </div>
    );
};

export default AdminLayout;
