import React, {useState, useEffect} from 'react';
import {Camera, RefreshCircle} from 'iconsax-reactjs';
import Swal from 'sweetalert2';
import axios from 'axios';
import {useNavigate} from 'react-router-dom';
import {countries} from "countries-list";

interface OrganizationData {
    organization_id?: string;
    name: string;
    industry: string;
    email: string;
    phone: string;
    website: string;
    country: string;
    logo: string;
}

interface OrganizationSettingsProps {
    organizationData: OrganizationData | null;
    isLoadingOrg: boolean;
    orgError: string | null;
    onOrganizationUpdate: (data: OrganizationData) => void;
    onRetry: () => void;
}

// Generate initials from organization name
const getInitials = (name: string) => {
    return name
        .split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
};

// Generate color based on name
const getColorFromName = (name: string) => {
    const colors = [
        'bg-blue-500',
        'bg-purple-500',
        'bg-green-500',
        'bg-orange-500',
        'bg-pink-500',
        'bg-teal-500',
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
};


const OrganizationSettings: React.FC<OrganizationSettingsProps> = ({
                                                                       organizationData,
                                                                       isLoadingOrg,
                                                                       orgError,
                                                                       onOrganizationUpdate,
                                                                       onRetry,
                                                                   }) => {
    const [orgData, setOrgData] = useState<OrganizationData>({
        name: '',
        industry: '',
        email: '',
        phone: '',
        website: '',
        country: '',
        logo: '',
    });

    const [originalData, setOriginalData] = useState<OrganizationData | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const industries = [
        '',
        'Technology',
        'Finance',
        'Healthcare',
        'Real Estate',
        'E-commerce',
        'Manufacturing',
        'Consulting',
        'Education',
        'Other',
    ];


    useEffect(() => {
        if (organizationData) {
            setOrgData(organizationData);
            setOriginalData(organizationData);
            console.log('organizationData:', organizationData);
        }
    }, [organizationData]);

    const handleSave = async () => {
        try {
            setIsLoading(true);
            const token = localStorage.getItem('token');

            if (!token) {
                navigate('/signin');
                return;
            }

            if (!orgData.organization_id) {
                throw new Error('Organization ID not found');
            }

            const updateData: any = {
                name: orgData.name,
                industry: orgData.industry,
                email: orgData.email,
                phone: orgData.phone,
                website: orgData.website,
                country: orgData.country,
            };

            if (orgData.logo && orgData.logo.startsWith('data:')) {
                updateData.logo = orgData.logo;
            }

            await axios.put(
                `${import.meta.env.VITE_BASE_URL}/organizations/${orgData.organization_id}`,
                updateData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    timeout: 15000, // 15 second timeout for updates
                }
            );

            setOriginalData(orgData);
            onOrganizationUpdate(orgData);

            Swal.fire({
                icon: 'success',
                title: 'Saved!',
                text: 'Organization settings updated successfully',
                timer: 2000,
                showConfirmButton: false,
            });
        } catch (error: any) {
            console.error('Error saving organization data:', error);

            if (error.response?.status === 401) {
                navigate('/signin');
            } else if (error.code === 'ECONNABORTED' || error.response?.status >= 500) {
                Swal.fire({
                    icon: 'error',
                    title: 'Connection Error',
                    text: 'Unable to save changes. The server might be temporarily unavailable. Please try again.',
                    confirmButtonText: 'Retry',
                    confirmButtonColor: '#14B8A6',
                }).then((result) => {
                    if (result.isConfirmed) {
                        handleSave();
                    }
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: error.response?.data?.message || 'Failed to save organization data',
                });
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = () => {
        if (originalData) {
            setOrgData(originalData);
            Swal.fire({
                icon: 'info',
                title: 'Reset',
                text: 'Changes have been reset',
                timer: 1500,
                showConfirmButton: false,
            });
        }
    };

    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 1024 * 1024) {
                Swal.fire({
                    icon: 'error',
                    title: 'File too large',
                    text: 'Please upload an image smaller than 1MB',
                });
                return;
            }

            if (!file.type.startsWith('image/')) {
                Swal.fire({
                    icon: 'error',
                    title: 'Invalid file type',
                    text: 'Please upload an image file (PNG, JPG, or GIF)',
                });
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                setOrgData({...orgData, logo: reader.result as string});
            };
            reader.readAsDataURL(file);
        }
    };

    // Show loading state
    if (isLoadingOrg) {
        return (
            <div className="flex flex-col items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mb-4"></div>
                <p className="text-gray-600">Loading organization data...</p>
            </div>
        );
    }

    // Show error state with retry
    if (orgError && !organizationData) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-center">
                <svg
                    className="w-16 h-16 text-gray-400 mb-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                </svg>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Unable to Load Organization Data
                </h3>
                <p className="text-gray-600 mb-6 max-w-md">{orgError}</p>
                <button
                    onClick={onRetry}
                    className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-500 to-teal-400 text-white rounded-lg hover:from-blue-600 hover:to-teal-500 transition font-medium"
                >
                    <RefreshCircle size={20}/>
                    Try Again
                </button>
            </div>
        );
    }

    // Show form when data is available
    return (
        <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900">Organization Settings</h2>


                { orgData.logo != undefined ?
                    (
                        <div className="space-y-4">
                        <div className="flex items-center gap-4">

                            <div className="relative">
                                <img
                                    src={orgData.logo || 'https://via.placeholder.com/150'}
                                    alt="Organization Logo"
                                    className="w-24 h-24 rounded-2xl object-cover"
                                />
                                <label
                                    className="absolute bottom-0 right-0 bg-gradient-to-r from-blue-500 to-teal-400 p-2 rounded-lg cursor-pointer hover:from-blue-600 hover:to-teal-500 transition">
                                    <Camera size={16} className="text-white"/>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleLogoUpload}
                                        className="hidden"
                                    />
                                </label>
                            </div>


                        </div>
                            <p className="text-xs text-gray-500">
                                Allowed PNG, JPG, or GIF. Max size: 1MB
                            </p>
                        </div>
                    ) : (
                            <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <div
                            className={`w-24 h-24 rounded-2xl ${getColorFromName(orgData.name)} flex items-center justify-center`}>
                        <span className="text-3xl font-bold text-white">
                            {getInitials(orgData.name)}
                        </span>
                        </div>

                    </div>

                            </div>
                    )

                }





            {/* Form fields (keep your existing grid of inputs) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Organization Name *
                    </label>
                    <input
                        type="text"
                        value={orgData.name}
                        onChange={e => setOrgData({...orgData, name: e.target.value})}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                </div>

                <div hidden={true}>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Industry
                    </label>
                    <select
                        value={orgData.industry}
                        disabled={true}
                        onChange={e => setOrgData({...orgData, industry: e.target.value})}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent appearance-none bg-white"
                    >
                        {industries.map(industry => (
                            <option key={industry} value={industry}>
                                {industry}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Website
                    </label>
                    <input
                        type="url"
                        value={orgData.website}
                        onChange={e => setOrgData({...orgData, website: e.target.value})}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Country
                    </label>
                    <select
                        value={orgData.country}
                        onChange={e => setOrgData({...orgData, country: e.target.value})}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent appearance-none bg-white"
                    >
                        {Object.values(countries).map((country) => (
                            <option key={country.name} value={country.name}>
                                {country.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-between pt-6 border-t border-gray-200">
                <button
                    onClick={handleSave}
                    disabled={isLoading || !orgData.name}
                    className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-teal-400 text-white rounded-lg hover:from-blue-600 hover:to-teal-500 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isLoading ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                    onClick={handleReset}
                    disabled={isLoading}
                    className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium disabled:opacity-50"
                >
                    Reset to Default
                </button>
            </div>
        </div>
    );
};

export default OrganizationSettings;