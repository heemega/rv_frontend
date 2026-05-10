import React, { useState } from 'react';
import { Camera } from 'iconsax-reactjs';
import Swal from 'sweetalert2';
import profile from '../../assets/images/avatar.png';

interface AccountSettingsProps {
    user?: any;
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

const AccountSettings: React.FC<AccountSettingsProps> = ({ user }) => {
    const [formData, setFormData] = useState({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        email: user?.email || '',
        phone: '',
        address: '',
        state: '',
        zipCode: '',
        country: '',
        language: '',
        currency: '',
        timezone: '',
        avatar: profile,
    });

    const [preferences, setPreferences] = useState({
        darkMode: false,
        marketingEmails: false,
        betaFeatures: false,
    });

    const [deleteConfirm, setDeleteConfirm] = useState(false);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, avatar: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = () => {
        Swal.fire({
            icon: 'success',
            title: 'Changes Saved!',
            text: 'Your settings have been updated successfully.',
            timer: 2000,
            showConfirmButton: false,
        });
    };

    const handleReset = () => {
        setFormData({
            firstName: user?.firstName || 'Olivia',
            lastName: user?.lastName || 'Doe',
            email: user?.email || 'oliviadoe@example.com',
            phone: '(+1) 123 456 77',
            address: '',
            state: 'New York',
            zipCode: '123456',
            country: '',
            language: '',
            currency: '',
            timezone: '',
            avatar: profile,
        });
    };

    const handleDeactivate = () => {
        if (!deleteConfirm) {
            Swal.fire({
                icon: 'warning',
                title: 'Please confirm',
                text: 'You must check the confirmation box first.',
            });
            return;
        }

        Swal.fire({
            title: 'Are you sure?',
            text: 'This action is irreversible!',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#EF4444',
            cancelButtonColor: '#6B7280',
            confirmButtonText: 'Yes, deactivate',
        }).then(result => {
            if (result.isConfirmed) {
                // Handle account deactivation
                Swal.fire('Something happened!', 'Please contact the support team for help .', 'warning');
            }
        });
    };

    return (
        <div className="space-y-6">
            {/* Basic Information */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Basic Information</h2>

                {/* Avatar Upload */}
                {formData.avatar != undefined ?
                    (
                        <div className="space-y-4">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="relative">
                                    <img
                                        src={formData.avatar}
                                        alt="Profile"
                                        className="w-24 h-24 rounded-2xl object-cover"
                                    />
                                    <label className="absolute bottom-0 right-0 bg-gradient-to-r from-blue-500 to-teal-400 p-2 rounded-lg cursor-pointer hover:bg-teal-700 transition">
                                        <Camera size={16} className="text-white" />
                                        <input
                                            disabled={true}
                                            type="file"
                                            accept="image/*"
                                            onChange={handleAvatarUpload}
                                            className="hidden"
                                        />
                                    </label>
                                </div>
                                <div hidden={true} className="flex gap-3">
                                    <button className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition text-sm font-medium">
                                        Upload new photo
                                    </button>
                                    <button
                                        onClick={() => setFormData({ ...formData, avatar: profile })}
                                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition text-sm font-medium"
                                    >
                                        Reset
                                    </button>
                                </div>
                            </div>
                            <p className="text-xs text-gray-500 mb-6">
                                Allowed PNG, JPG, or GIF. Max size: 1MB
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <div
                                    className={`w-24 h-24 rounded-2xl ${getColorFromName(`${user.firstName} ${user.lastName}`)} flex items-center justify-center`}>
                        <span className="text-3xl font-bold text-white">
                            {getInitials(`${user.firstName} ${user.lastName}`)}
                        </span>
                                </div>

                            </div>

                        </div>
                    )

                }


                {/* Two Column Form */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            First Name
                        </label>
                        <input
                            disabled={true}
                            type="text"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Last Name
                        </label>
                        <input
                            disabled={true}
                            type="text"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Email
                        </label>
                        <input
                            disabled={true}
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            Your email is used for account verification. Contact support to change.
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Phone Number
                        </label>
                        <input
                            disabled={true}
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        />
                    </div>

                    <div hidden={true}>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Address
                        </label>
                        <input
                            type="text"
                            name="address"
                            value={formData.address}
                            onChange={handleInputChange}
                            placeholder="Address"
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        />
                    </div>

                    <div hidden={true}>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            State
                        </label>
                        <input
                            type="text"
                            name="state"
                            value={formData.state}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        />
                    </div>

                    <div hidden={true}>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Zip Code
                        </label>
                        <input
                            type="text"
                            name="zipCode"
                            value={formData.zipCode}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        />
                    </div>

                    <div hidden={true}>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Country
                        </label>
                        <select
                            name="country"
                            value={formData.country}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent appearance-none bg-white"
                        >
                            <option value="">Select Country</option>
                            <option value="US">United States</option>
                            <option value="UK">United Kingdom</option>
                            <option value="CA">Canada</option>
                            <option value="AU">Australia</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Preferences hidden for now*/}
            <div hidden={true} className="bg-white rounded-xl border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Preferences</h2>

                <div className="space-y-4">

                    <div className="flex items-start justify-between">
                        <div>
                            <p className="font-medium text-gray-900">Subscribe to Marketing Emails</p>
                        </div>
                        <input
                            type="checkbox"
                            checked={preferences.marketingEmails}
                            onChange={e =>
                                setPreferences({ ...preferences, marketingEmails: e.target.checked })
                            }
                            className="w-5 h-5 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                        />
                    </div>

                    <div className="flex items-start justify-between">
                        <div>
                            <p className="font-medium text-gray-900">Access Beta Features</p>
                            <p className="text-sm text-gray-500 mt-1">
                                Beta features provide early access to new functionalities but might be unstable.
                            </p>
                        </div>
                        <input
                            type="checkbox"
                            checked={preferences.betaFeatures}
                            onChange={e =>
                                setPreferences({ ...preferences, betaFeatures: e.target.checked })
                            }
                            className="w-5 h-5 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                        />
                    </div>
                </div>

                <div className="flex justify-between mt-6">
                    <button
                        onClick={handleSave}
                        className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-teal-400 text-white rounded-lg hover:bg-teal-700 transition font-medium"
                    >
                        Save Changes
                    </button>
                    <button
                        onClick={handleReset}
                        className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
                    >
                        Reset to Default
                    </button>
                </div>
            </div>

            {/* Delete Account */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Delete Account</h2>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                    <p className="font-medium text-yellow-900 mb-1">
                        Are you certain you want to delete your account?
                    </p>
                    <p className="text-sm text-yellow-700">
                        This action is irreversible, so please confirm your decision carefully.
                    </p>
                </div>

                <label className="flex items-center gap-2 mb-4 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={deleteConfirm}
                        onChange={e => setDeleteConfirm(e.target.checked)}
                        className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                    />
                    <span className="text-sm text-gray-700">
                        I confirm the deactivation of my account.
                    </span>
                </label>

                <button
                    onClick={handleDeactivate}
                    disabled={!deleteConfirm}
                    className="px-6 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Deactivate Account
                </button>
            </div>
        </div>
    );
};

export default AccountSettings;
