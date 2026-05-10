import React, {useEffect, useState} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Setting2,
    People,
    Diagram,
    Setting3,
    Notification,
    Link2,
    Building,
    User,
} from 'iconsax-reactjs';
import Sidebar from '../components/Sidebar';
import { Header } from '../components/Header';
import OrganizationSettings from './settings/OrganizationSettings';
import UserManagement from './settings/UserManagement';
import TeamManagement from './settings/TeamManagement';
import LeadSettings from './settings/LeadSettings';
import NotificationSettings from './settings/NotificationSettings';
import AccountSettings from './settings/AccountSettings';
import APIIntegrations from './settings/APIIntegrations';
import {useNavigate} from "react-router-dom";
import axios from "axios";
import {isTestEnv} from "../utils/env.ts";


interface SettingsPageProps {
    userRole?: 'admin' | 'member';
}

interface MenuItem {
    id: string;
    label: string;
    icon: React.ReactNode;
    component: React.ComponentType<any>;
    adminOnly?: boolean;
    disabled?: boolean;
}

interface OrganizationData {
    organization_id?: string;
    name: string;
    industry: string;
    email: string;
    phone: string;
    website: string;
    timezone: string;
    country: string;
    logo: string;
    users: any[];
    teams: any[];
}

const SettingsPage: React.FC<SettingsPageProps> = ({ userRole = 'admin' }) => {
    const [activeTab, setActiveTab] = useState('organization');
    const [organizationData, setOrganizationData] = useState<OrganizationData | null>(null);
    const [isLoadingOrg, setIsLoadingOrg] = useState(false);
    const [orgError, setOrgError] = useState<string | null>(null);
    const [retryCount, setRetryCount] = useState(0);
    const navigate = useNavigate();
    const [, setHasUnsavedChanges] = useState(false);
    const [user, setUser] = useState<any>(null);

    const MAX_RETRIES = 3;
    const RETRY_DELAY = 2000; // 2 seconds

    // Fetch organization data once when component mounts (only if admin)
    useEffect(() => {
        if (userRole === 'admin') {
            fetchOrganizationData();
        }
    }, [userRole]);
    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            setUser(JSON.parse(userData));
        }
    }, []);

    const fetchOrganizationData = async (isRetry = false) => {
        try {
            setIsLoadingOrg(true);
            setOrgError(null);

            const token = localStorage.getItem('token');
            const user = localStorage.getItem('user');

            if (!token) {
                navigate('/signin');
                return;
            }

            let organizationId = null;

            if (user) {
                const userData = JSON.parse(user);
                organizationId = userData.organizationId || userData.organization_id;
            }

            if (!organizationId) {
                setOrgError('Organization ID not found. Please contact support.');
                setIsLoadingOrg(false);
                return;
            }

            const response = await axios.get(
                `${import.meta.env.VITE_BASE_URL}/organizations/${organizationId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    timeout: 10000, // 10 second timeout
                }
            );

            const data = response.data?.data?.organization || response.data;
            console.log('Fetched organization data:', data);
            console.log('Fetched organization data resp:', response);

            setOrganizationData({
                organization_id: data.organizationId || data.organization_id || data.id || data._id || data._id,
                name: data.name || '',
                industry: data.industry || '',
                email: data.email || '',
                phone: data.phone || '',
                website: data.website || '',
                timezone: data.timezone || 'America/New_York',
                logo: data.logo,
                users: data.users || [],
                teams: data.teams || [],
                country: data.country || ''
            });

            // Reset retry count on success
            setRetryCount(0);
            setOrgError(null);
        } catch (error: any) {
            console.error('Error fetching organization data:', error);

            // Handle different error types
            if (error.response?.status === 401) {
                navigate('/signin');
                return;
            }

            if (error.response?.status === 404) {
                setOrgError('Organization not found. Please contact support.');
                setIsLoadingOrg(false);
                return;
            }

            // Handle network errors, timeouts, 500s, 503s
            if (
                error.code === 'ECONNABORTED' ||
                error.code === 'ERR_NETWORK' ||
                error.response?.status >= 500
            ) {
                // Retry logic for temporary failures
                if (retryCount < MAX_RETRIES && !isRetry) {
                    setRetryCount(prev => prev + 1);
                    setTimeout(() => {
                        fetchOrganizationData(true);
                    }, RETRY_DELAY * (retryCount + 1)); // Exponential backoff
                    setOrgError(
                        `Connection issue. Retrying... (${retryCount + 1}/${MAX_RETRIES})`
                    );
                } else {
                    setOrgError(
                        'Unable to load organization data. The server might be temporarily unavailable.'
                    );
                }
            } else {
                setOrgError(
                    error.response?.data?.message || 'Failed to load organization data'
                );
            }
        } finally {
            setIsLoadingOrg(false);
        }
    };

    // Manual retry handler
    const handleRetry = () => {
        setRetryCount(0);
        fetchOrganizationData();
    };

    // Callback to refresh organization data after update
    const handleOrganizationUpdate = (updatedData: OrganizationData) => {
        setOrganizationData(updatedData);
    };

    const menuItems: MenuItem[] = [
        {
            id: 'profile',
            label: 'Profile',
            icon: <User size={20} />,
            component: AccountSettings,
        },
        {
            id: 'organization',
            label: 'Organization',
            icon: <Building size={20} />,
            component: OrganizationSettings,
            adminOnly: true,
        },
        {
            id: 'users',
            label: 'Users',
            icon: <People size={20} />,
            component: UserManagement,
            adminOnly: true,
        },
        {
            id: 'teams',
            label: 'Teams',
            icon: <Diagram size={20} />,
            component: TeamManagement,
            adminOnly: true,
            disabled: true,
        },
        {
            id: 'leads',
            label: 'Leads',
            icon: <Setting3 size={20} />,
            component: LeadSettings,
            disabled: true,
        },
        {
            id: 'notifications',
            label: 'Notifications',
            icon: <Notification size={20} />,
            component: NotificationSettings,
            disabled: true,
        },
        {
            id: 'integrations',
            label: 'Integrations',
            icon: <Link2 size={20} />,
            component: APIIntegrations,
            disabled: true,
        }

    ];

    const filteredTabs = menuItems.filter(
        item => !item.adminOnly || userRole === 'admin'
    );

    const ActiveComponent = menuItems.find(
        item => item.id === activeTab
    )?.component;

    // Show warning banner if organization data failed to load but allow other tabs
    const showOrgWarning = orgError && activeTab === 'organization';

    const settingsContent = (
        <div className="bg-white rounded-2xl h-full flex flex-col overflow-hidden">
            {/* Header Section */}
            <div className="px-6 py-6 border-b border-gray-200">
                <div className="flex items-center gap-3 mb-2">
                    <Setting2 size={32} className="text-gray-700" />
                    <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
                </div>
                <p className="text-gray-600">
                    Manage your organization, teams, and preferences
                </p>
            </div>

            {/* Tabs Navigation */}
            <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex gap-3 overflow-x-auto">
                    {filteredTabs.map(tab => (
                        (!tab.disabled || isTestEnv) && (
                            <button
                                disabled={tab.disabled || false}
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap transition-all ${
                                    activeTab === tab.id
                                        ? 'bg-gradient-to-r from-blue-500 to-teal-400 text-white'
                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                            >
                                {tab.icon}
                                <span>{tab.label}</span>
                            </button>
                        )
                    ))}
                </div>
            </div>

            {/* Error Banner for Organization tab */}
            {showOrgWarning && (
                <div className="mx-6 mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                            <svg
                                className="w-5 h-5 text-yellow-600 mt-0.5"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            <div>
                                <p className="font-medium text-yellow-900">{orgError}</p>
                                <p className="text-sm text-yellow-700 mt-1">
                                    You can still access other settings. Organization settings will be
                                    available once the connection is restored.
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={handleRetry}
                            className="ml-4 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition text-sm font-medium whitespace-nowrap"
                        >
                            Retry
                        </button>
                    </div>
                </div>
            )}

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="p-6"
                    >
                        {ActiveComponent && (
                            <ActiveComponent
                                userRole={userRole}
                                organizationData={organizationData}
                                orgUsersData={organizationData}
                                isLoadingOrg={isLoadingOrg}
                                orgError={orgError}
                                onOrganizationUpdate={handleOrganizationUpdate}
                                onRetry={handleRetry}
                                onChangeDetected={setHasUnsavedChanges}
                                user={user}
                            />
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );

    return (
        <div className="flex h-screen">
            <div>
                <Sidebar />
            </div>

            {/* Main Content */}
            <div className="flex flex-col flex-grow bg-[#E4E7EC] overflow-hidden">
                <Header />
                <div className="flex-grow p-3 overflow-hidden">
                    {settingsContent}
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;