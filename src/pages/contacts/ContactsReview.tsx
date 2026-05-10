import {useEffect, useState} from "react";
import axios from "axios";
import {motion} from "framer-motion";
import Layout from "../../components/Layout.tsx";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {FaTrash} from "react-icons/fa";

interface Contact {
    id: string;
    contact_id: string;
    user_id: string;
    user_account_id: string;
    source_contact_id: string;
    raw_data: object;
    full_name?: string;
    email?: string;
    phone?: string;
    is_complete: boolean;
    validation_required: boolean;
    is_skipped: boolean;
    first_name: string;
    last_name?: string;
    is_enriched?: boolean;
}

export const ContactsReview = () => {
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [emailPermissionGranted, setEmailPermissionGranted] = useState<boolean>(false);
    const [loading, setLoading] = useState(true);
    const [, setRetryDelay] = useState(1000); // 1s initial delay
    const navigate = useNavigate();

    useEffect(() => {
        let isMounted = true;
        let retryTimeout: NodeJS.Timeout | null = null;

        const fetchContacts = async (delay = 1000) => {
            setLoading(true);
            try {
                const token = localStorage.getItem("token");
                const params = new URLSearchParams(window.location.search);
                const accountId = params.get("accountId");
                const baseUrl = `${import.meta.env.VITE_BASE_URL}/contacts/review`;
                const url = accountId ? `${baseUrl}?accountId=${encodeURIComponent(accountId)}` : baseUrl;
                const response = await axios.get(
                    url,
                    {headers: {
                        Authorization: `Bearer ${token}`,
                            'Cache-Control': 'no-cache'
                    }}
                );
                if (!isMounted) return;
                setContacts(response.data?.contacts || []);
                setEmailPermissionGranted(response.data?.email_permission_granted || false);
                setLoading(false);
                setRetryDelay(1000); // reset delay on success
            } catch (error: any) {
                if (
                    error.response?.status === 503 &&
                    error.response?.data?.message === "ressource_not_ready"
                ) {
                    // Exponential backoff
                    if (!isMounted) return;
                    retryTimeout = setTimeout(() => {
                        fetchContacts(Math.min(delay * 2, 30000)); // cap at 30s
                        setRetryDelay(Math.min(delay * 2, 30000));
                    }, delay);
                } else {
                    setLoading(false);
                }
            }
        };

        fetchContacts();

        return () => {
            isMounted = false;
            if (retryTimeout) clearTimeout(retryTimeout);
        };
    }, [emailPermissionGranted]);

    const validationRequiredCount = contacts.filter(c => c.validation_required && !c.is_skipped).length;
    const handleEdit = (id: string, field: keyof Contact, value: string) => {
        setContacts((prev) =>
            prev.map((c) =>
                c.contact_id === id ? {...c, [field]: value} : c
            )
        );
    };
    const onSave = async (contacts: Contact[]) => {
        try {
            const token = localStorage.getItem("token");
            const response = await axios.post(
                `${import.meta.env.VITE_BASE_URL}/contacts/review`,
                {contacts: contacts},
                {headers: {Authorization: `Bearer ${token}`}}
            );
            if (response.status === 200) {
                await Swal.fire({
                    title: "Success!",
                    text: "Contacts saved successfully!",
                    icon: "success",
                    confirmButtonText: "OK",
                });
                navigate("/contacts");
            }
        } catch {
            await Swal.fire({
                title: "Error!",
                text: "Failed to save contacts.",
                icon: "error",
                confirmButtonText: "OK",
            });
        }
    };


    const handleDelete = (id: string) => {
        setContacts(prev =>
            prev.map(c =>
                c.contact_id === id ? {...c, is_skipped: true} : c
            )
        );
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#E4E7EC]">
                <motion.div
                    className="flex flex-col items-center"
                    initial={{opacity: 0}}
                    animate={{opacity: 1}}
                >
                    <svg className="animate-spin h-16 w-16 text-teal-600 mb-4" xmlns="http://www.w3.org/2000/svg"
                         fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor"
                                strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                    </svg>
                    <div className="text-lg text-gray-700">Loading contacts...</div>
                </motion.div>
            </div>
        );
    }

    const contactsReviewContent = (
        <div className="flex flex-col h-full bg-white rounded-2xl p-6">

            {validationRequiredCount > 0 && (
                <motion.div
                    className="mb-4 p-3 bg-[#e6f1f3] border-l-4 border-yellow-500 text-yellow-800 flex items-center justify-between"
                    initial={{opacity: 0}}
                    animate={{opacity: 1}}
                >
                        <span>
                            {validationRequiredCount} contact{validationRequiredCount > 1 ? "s" : ""} {validationRequiredCount > 1 ? "have" : "has"} incomplete information. Complete and save manually or allow our AI agent to complete them.
                        </span>


                </motion.div>
            )}

            <div className="flex gap-4 mb-4 justify-end">
                <button
                    className="bg-gradient-to-r from-blue-500 to-teal-400 text-white px-4 py-2 rounded hover:bg-teal-700"
                    onClick={() => onSave(contacts)}
                >
                    {validationRequiredCount > 0 ? "Save anyway" : "Save"}
                </button>
            </div>

            <div className="overflow-x-auto">
              <div className="rounded-2xl shadow bg-white">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50 sticky top-0 z-10">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider rounded-tl-2xl">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Phone
                      </th>
                      <th className="px-6 py-3 rounded-tr-2xl"></th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {contacts.filter(contact => !contact.is_skipped).map((contact) => (
                      <tr
                        key={contact.contact_id}
                        className={`${
                          contact.validation_required
                            ? "bg-red-50"
                            // : idx % 2 === 0
                            // ? "bg-white"
                            : "bg-gray-50"
                        } transition-colors`}
                      >
                        <td className="px-6 py-3">
                          <input
                            className="border border-gray-200 rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-teal-200 bg-gray-50"
                            value={contact.full_name || ""}
                            onChange={e =>
                              handleEdit(contact.contact_id, "full_name", e.target.value)
                            }
                            placeholder="Name"
                          />
                        </td>
                        <td className="px-6 py-3">
                          <input
                            className="border border-gray-200 rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-teal-200 bg-gray-50"
                            value={contact.email || ""}
                            onChange={e =>
                              handleEdit(contact.contact_id, "email", e.target.value)
                            }
                            placeholder="Email"
                          />
                        </td>
                        <td className="px-6 py-3">
                          <input
                            className="border border-gray-200 rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-teal-200 bg-gray-50"
                            value={contact.phone || ""}
                            onChange={e =>
                              handleEdit(contact.contact_id, "phone", e.target.value)
                            }
                            placeholder="Phone"
                          />
                        </td>
                        <td className="px-6 py-3 text-right">
                          <button
                              aria-label="Delete contact"
                              className="text-blue-400 hover:text-red-700 transition inline-flex items-center justify-center p-1"
                            onClick={() => handleDelete(contact.contact_id)}
                              title="Delete"

                          >
                              <FaTrash className="h-4 w-4" />

                          </button>
                        </td>
                      </tr>
                    ))}
                    {contacts.filter(contact => !contact.is_skipped).length === 0 && (
                      <tr>
                        <td colSpan={4} className="text-center p-6 text-gray-400">
                          No contacts to review.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
        </div>
    );

    return (
        <Layout>
            <div className="bg-white rounded-2xl h-full flex flex-col">
                {contactsReviewContent}
            </div>
        </Layout>
    );
};
