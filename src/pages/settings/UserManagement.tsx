import React, {useEffect, useState} from 'react';
import {Add, SearchNormal, Trash, Edit} from 'iconsax-reactjs';
import {motion} from 'framer-motion';
import Swal from 'sweetalert2';
import {isTestEnv} from "../../utils/env.ts";
import axios from "axios";
import {useNavigate} from "react-router-dom";

interface User {
    id: string;
    lastName: string;
    firstName: string;
    email: string;
    orgRole: 'admin' | 'member';
    team: string;
    status: 'active' | 'pending';
    avatar: string;
    isVerified: boolean;
    createdAt: string;
}

const getName = (user: User) => {
    return user.firstName + " " + user.lastName;
}

const getStatus = (user: User) => {
    if (user.isVerified) {
        return "active";
    } else {
        return "pending";
    }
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

interface OrganizationUsersData {
    organization_id: string
    users: User[];
}

interface OrganizationUsersProps {
    orgUsersData: OrganizationUsersData;
    isLoadingOrg: boolean;
    orgError: string | null;
    onUsersUpdate: (data: OrganizationUsersData) => void;
    onRetry: () => void;
}

const UserManagement: React.FC<OrganizationUsersProps> = (
    {
        orgUsersData
    }
) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [users, setUsers] = useState<User[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
        console.log('orgUsersData:', orgUsersData);
        if (orgUsersData) {
            setUsers(orgUsersData.users);
            console.log('organizationDataUsers:', orgUsersData);
        }
    }, [orgUsersData]);

    const handleInviteUser = async () => {
        const {value: formValues} = await Swal.fire({
            title: 'Invite New User',
            html: `
            <input id="swal-input-email" class="swal2-input" placeholder="Email" required>
            <input id="swal-input-firstname" class="swal2-input" placeholder="First Name (optional)">
            <input id="swal-input-lastname" class="swal2-input" placeholder="Last Name (optional)">
            <select id="swal-input-role" class="swal2-select">
                <option value="member" selected>Member</option>
                <option value="admin">Admin</option>
            </select>
        `,
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: 'Send Invitation',
            confirmButtonColor: '#14B8A6',
            preConfirm: () => {
                const email = (document.getElementById('swal-input-email') as HTMLInputElement)?.value.trim();
                if (!email) {
                    Swal.showValidationMessage('Email is required');
                    return false;
                }
                return {
                    email,
                    firstName: (document.getElementById('swal-input-firstname') as HTMLInputElement)?.value.trim(),
                    lastName: (document.getElementById('swal-input-lastname') as HTMLInputElement)?.value.trim(),
                    role: (document.getElementById('swal-input-role') as HTMLSelectElement)?.value,
                };
            },
        });

        if (formValues) {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                  navigate("/signin");
                  return;
                }
                await axios.post(
                    `${import.meta.env.VITE_BASE_URL}/organizations/${orgUsersData.organization_id}/invite`,
                    {
                        email: formValues.email,
                        firstName: formValues.firstName || undefined,
                        lastName: formValues.lastName || undefined,
                        role: formValues.role,
                    },
                    {headers: {Authorization: `Bearer ${token}`}}
                );

                Swal.fire({
                    icon: 'success',
                    title: 'Invitation Sent!',
                    text: `An invitation has been sent to ${formValues.email}`,
                    timer: 2000,
                    showConfirmButton: false,
                });
            } catch (error) {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Failed to send invitation. Please try again.',
                });
            }
        }
    };

    const handleDeleteUser = (userId: string, userName: string) => {
        Swal.fire({
            title: 'Remove User?',
            text: `Are you sure you want to remove ${userName}? This action cannot be undone.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, remove',
        }).then(result => {
            if (result.isConfirmed) {
                setUsers(users.filter(u => u.id !== userId));
                Swal.fire({
                    icon: 'success',
                    title: 'User Removed',
                    timer: 2000,
                    showConfirmButton: false,
                });
            }
        });
    };

    const handleChangeRole = (userId: string, currentRole: string) => {
        const newRole = currentRole === 'admin' ? 'member' : 'admin';
        setUsers(
            users.map(u =>
                u.id === userId ? {...u, role: newRole as 'admin' | 'member'} : u
            )
        );
        Swal.fire({
            icon: 'success',
            title: 'Role Updated',
            text: `User role changed to ${newRole}`,
            timer: 2000,
            showConfirmButton: false,
        });
    };

    const filteredUsers = users.filter(
        user =>
            getName(user).toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900">User Management</h2>

            {/* Actions Bar */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between">
                <div className="relative flex-1 max-w-md">
                    <SearchNormal
                        size={20}
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    />
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                </div>
                {
                    isTestEnv && (
                        <button
                            onClick={handleInviteUser}
                            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-500 to-teal-400 text-white rounded-lg hover:bg-teal-700 transition font-medium"
                        >
                            <Add size={20}/>
                            Invite User
                        </button>
                    )
                }
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-teal-50 rounded-lg p-4 border border-teal-100">
                    <p className="text-sm text-teal-600 font-medium">Total Users</p>
                    <p className="text-2xl font-bold text-teal-900">{users.length}</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4 border border-green-100">
                    <p className="text-sm text-green-600 font-medium">Active</p>
                    <p className="text-2xl font-bold text-green-900">
                        {users.filter(u => getStatus(u) === 'active').length}
                    </p>
                </div>
                <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-100">
                    <p className="text-sm text-yellow-600 font-medium">Pending</p>
                    <p className="text-2xl font-bold text-yellow-900">
                        {users.filter(u => getStatus(u) === 'pending').length}
                    </p>
                </div>
            </div>

            {/* Users Table */}
            <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="w-full">
                    <thead className="bg-gray-50">
                    <tr>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                            User
                        </th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                            Role
                        </th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                            Status
                        </th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                            Joined
                        </th>
                        {
                            isTestEnv && (
                                <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">
                                    Actions
                                </th>
                            )
                        }
                    </tr>
                    </thead>
                    <tbody className="bg-white">
                    {filteredUsers.map((user, index) => (
                        <motion.tr
                            key={user.id}
                            initial={{opacity: 0}}
                            animate={{opacity: 1}}
                            className={`border-t border-gray-100 hover:bg-gray-50 ${
                                index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                            }`}
                        >
                            {user.avatar != undefined && user.avatar != null && user.avatar != "" ?
                                (
                                    <td className="py-4 px-4">
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={user.avatar}
                                                alt={getName(user)}
                                                className="w-10 h-10 rounded-full"
                                            />
                                            <div>
                                                <p className="font-medium text-gray-900">{getName(user)}</p>
                                                <p className="text-sm text-gray-600">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                ) : (
                                    <td className="py-4 px-4">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className={`w-10 h-10 rounded-2xl ${getColorFromName(getName(user))} flex items-center justify-center`}>
                                                <span className="text-3xl font-bold text-white">
                                                    {getInitials(getName(user))}
                                                </span>
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900">{getName(user)}</p>
                                                <p className="text-sm text-gray-600">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                )

                            }
                            <td className="py-4 px-4">
                                <button
                                    onClick={() => handleChangeRole(user.id, user.orgRole)}
                                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                                        user.orgRole === 'admin'
                                            ? 'bg-purple-100 text-purple-700'
                                            : 'bg-gray-100 text-gray-700'
                                    }`}
                                >
                                    {user.orgRole}
                                </button>
                            </td>
                            <td className="py-4 px-4">
                                    <span
                                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                                            getStatus(user) === 'active'
                                                ? 'bg-green-100 text-green-700'
                                                : 'bg-yellow-100 text-yellow-700'
                                        }`}
                                    >
                                        {getStatus(user)}
                                    </span>
                            </td>
                            <td className="py-4 px-4 text-gray-700">
                                {new Date(user.createdAt).toLocaleDateString()}
                            </td>
                            {
                                isTestEnv && (
                                    <td className="py-4 px-4">
                                        <div className="flex justify-end gap-2">
                                            <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition">
                                                <Edit size={18}/>
                                            </button>
                                            <button
                                                onClick={() => handleDeleteUser(user.id, getName(user))}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                                            >
                                                <Trash size={18}/>
                                            </button>
                                        </div>
                                    </td>
                                )
                            }

                        </motion.tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {filteredUsers.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-gray-600">No users found</p>
                </div>
            )}
        </div>
    );
};

export default UserManagement;