import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const AcceptInvite: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get('token');
    const [loading, setLoading] = useState(true);
    const [inviteInfo, setInviteInfo] = useState<any>(null);
    const [error, setError] = useState('');
    const [form, setForm] = useState({ password: '', firstName: '', lastName: '' });

  useEffect(() => {
    if (!token) {
      setError('Invalid invite link.');
      setLoading(false);
      return;
    }

    const validateInvite = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_BASE_URL}/invitations/validate?token=${token}`);

        // The invitation data is nested in res.data.data
        const invitationData = res.data.data;
        setInviteInfo(res.data.data);

        // Access the invitation object from the correct path
        if (invitationData && invitationData.invitationPayload) {
          const { firstName, lastName } = invitationData.invitationPayload;

          setForm(prevForm => ({
            ...prevForm,
            firstName: firstName || '',
            lastName: lastName || '',
          }));
        }

        setError('');
      } catch (err) {
        console.error('Invite validation error');
        setError('Invite link is invalid or expired.');
        setInviteInfo(null);
      } finally {
        setLoading(false);
      }
    };

        validateInvite()


    }, [token]);



  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await axios.post(`${import.meta.env.VITE_BASE_URL}/invitations/accept`, {
                token,
                password: form.password,
                firstName: form.firstName,
                lastName: form.lastName,
            });
            navigate('/signin');
        } catch (error: any){
          setError('Failed to accept invite. Please try again.');
        }
    };

    if (loading) return <div>Loading...</div>;
    if (error) return <div className="text-red-600">{error}</div>;
    if (!inviteInfo) return <div>No invitation data available.</div>;


  return (
        <div className="max-w-md mx-auto mt-12 p-6 bg-white rounded shadow">
            <h2 className="text-xl font-bold mb-4">Accept Invitation</h2>
            <p className="mb-4">You are invited as <b>{inviteInfo?.invitationPayload?.role}</b> to join  <b>{inviteInfo?.invitationPayload?.organization.name}</b>.</p>
            <form onSubmit={handleSubmit} className="space-y-4">
                <input
                    name="firstName"
                    placeholder="First Name (optional)"
                    className="w-full border p-2 rounded"
                    value={form.firstName}
                    onChange={handleChange}
                />
                <input
                    name="lastName"
                    placeholder="Last Name (optional)"
                    className="w-full border p-2 rounded"
                    value={form.lastName}
                    onChange={handleChange}
                />
                <input
                    name="password"
                    type="password"
                    placeholder="Set Password"
                    className="w-full border p-2 rounded"
                    value={form.password}
                    onChange={handleChange}
                    required
                />
                <button
                    type="submit"
                    className="w-full bg-teal-500 text-white py-2 rounded"
                >
                    Accept Invite
                </button>
            </form>
        </div>
    );
};

export default AcceptInvite;