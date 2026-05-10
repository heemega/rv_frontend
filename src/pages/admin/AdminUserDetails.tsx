import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import CustomerPrefEditor from '../../components/admin/CustomerPrefEditor';

const AdminUserDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [user, setUser] = useState<any>(null);
    const [customerPref, setCustomerPref] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchUserDetails = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get(`${import.meta.env.VITE_BASE_URL}/admin/users/${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setUser(response.data.data.user);
                setCustomerPref(response.data.data.customerPref);
            } catch (error) {
                console.error('Error fetching user details:', error);
                Swal.fire('Error', 'Failed to fetch user details', 'error');
            } finally {
                setLoading(false);
            }
        };

        fetchUserDetails();
    }, [id]);

    const handleUserUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const token = localStorage.getItem('token');
            await axios.put(`${import.meta.env.VITE_BASE_URL}/admin/users/${id}`, user, {
                headers: { Authorization: `Bearer ${token}` },
            });
            Swal.fire('Success', 'User updated successfully', 'success');
        } catch (error) {
            console.error('Error updating user:', error);
            Swal.fire('Error', 'Failed to update user', 'error');
        } finally {
            setSaving(false);
        }
    };

    const handlePrefUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const token = localStorage.getItem('token');
            await axios.put(`${import.meta.env.VITE_BASE_URL}/admin/users/${id}/preferences`, customerPref, {
                headers: { Authorization: `Bearer ${token}` },
            });
            Swal.fire('Success', 'Preferences updated successfully', 'success');
        } catch (error) {
            console.error('Error updating preferences:', error);
            Swal.fire('Error', 'Failed to update preferences', 'error');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="text-center py-10">Loading...</div>;
    if (!user) return <div className="text-center py-10">User not found</div>;

    return (
        <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">User Details</h1>
                <button onClick={() => navigate('/admin/users')} className="text-blue-600 hover:text-blue-800">
                    Back to Users
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* User Profile Section */}
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-semibold mb-4 border-b pb-2">Profile Information</h2>
                    <form onSubmit={handleUserUpdate} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">First Name</label>
                                <input
                                    type="text"
                                    value={user.firstName}
                                    onChange={(e) => setUser({ ...user, firstName: e.target.value })}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Last Name</label>
                                <input
                                    type="text"
                                    value={user.lastName}
                                    onChange={(e) => setUser({ ...user, lastName: e.target.value })}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Email</label>
                            <input
                                type="email"
                                value={user.email}
                                disabled
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-gray-50"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Role</label>
                            <select
                                value={user.role}
                                onChange={(e) => setUser({ ...user, role: e.target.value })}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            >
                                <option value="user">User</option>
                                <option value="admin">Admin</option>
                                <option value="company">Company</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Subscription</label>
                            <input
                                type="text"
                                value={user.subscriptionName || ''}
                                onChange={(e) => setUser({ ...user, subscriptionName: e.target.value })}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Leads Generation Status</label>
                            <select
                                value={customerPref?.leadsGenerationStatus || 'not_started'}
                                onChange={(e) => setCustomerPref({ ...customerPref, leadsGenerationStatus: e.target.value })}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            >
                                <option value="not_started">Not Started</option>
                                <option value="ongoing">Ongoing</option>
                                <option value="completed">Completed</option>
                                <option value="failed">Failed</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Refresh Leads Count</label>
                            <input
                                type="number"
                                value={customerPref?.refreshLeads || 0}
                                onChange={(e) => setCustomerPref({ ...customerPref, refreshLeads: parseInt(e.target.value) })}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
                        >
                            Save Profile
                        </button>
                    </form>
                </div>

                {/* Customer Preferences Section */}
                {customerPref && (
                    <div className="lg:col-span-2">
                        <CustomerPrefEditor
                            customerPref={customerPref}
                            onChange={setCustomerPref}
                            onSubmit={handlePrefUpdate}
                            saving={saving}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminUserDetails;
