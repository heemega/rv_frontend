import axios from "axios";
import { motion } from "framer-motion";
import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { LeadCard } from "../components/LeadCard";
import LeadCardMobile from "../components/LeadCardMobile";
import Button from "../components/reusables/Button";
import Swal from "sweetalert2";
import { FiRefreshCw } from "react-icons/fi";
import { HiOutlineSearch, HiOutlineShare } from "react-icons/hi";
import { GrUserSettings } from "react-icons/gr";
import LeadSettingsPopup from "../components/leads/LeadsSettings";
import image from "../assets/images/avatar.png";
import logo from "/leadRep-logo.png";
import LeadDetailsSidebar from "../components/leads/LeadDetailsSidebar";
import { dealService } from "../services/dealService";
import ShareLeadsModal from "../components/leads/ShareLeadsModal";
import LeadIntroMailModal from "../components/leads/LeadIntroMailModal";
import api from "../services/api";
import { io, Socket } from "socket.io-client";
import {gmailSendMode, isTestEnv} from "../utils/env.ts";
import {formatLeadLocation} from "../utils/locationParts.ts";
import {useCustomerPreferences} from "../hooks/useCustomerPreferences.ts";
import {useTranslation} from "react-i18next";

export interface Lead {
  id: string;
  external_id: string;
  owner_id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  linkedin_url: string;
  title: string;
  photo_url: string;
  twitter_url: string;
  github_url: string;
  facebook_url: string;
  headline: string;
  email: string;
  phone: string;
  organization: any;
  departments: string[];
  state: string;
  city: string;
  country: string;
  category: string;
  reason: string;
  score: number;
  intro_mail?: {
    subject: string;
    body: string;
  } | null;
}

export const Leads = () => {
  const PENDING_GMAIL_SEND_KEY = "leadrep.pending_gmail_intro_send";
  const [leads, setLeads] = useState<Lead[]>([]);
  const [promptLeads, setPromptLeads] = useState<Lead[]>([]);
  const [showSettingsPopup, setShowSettingsPopup] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [introLead, setIntroLead] = useState<Lead | null>(null);
  const [showIntroMailModal, setShowIntroMailModal] = useState(false);
  const [introMailLoading, setIntroMailLoading] = useState(false);
  const [introMailSending, setIntroMailSending] = useState(false);
  const [introMailSubject, setIntroMailSubject] = useState("");
  const [introMailBody, setIntroMailBody] = useState("");
  const [addingToDeals, setAddingToDeals] = useState(false);
  const [removedLeadIds, setRemovedLeadIds] = useState<Set<string>>(new Set());
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showSettingsSuggestion, setShowSettingsSuggestion] =
    useState<boolean>(false);
  const [hasFetchedLeads, setHasFetchedLeads] = useState(false);
  const expandPromptedRef = useRef(false);
  const socketRef = useRef<Socket | null>(null);
  const normalizedStatusMessage = (statusMessage || "").toLowerCase();
  const isGeneratingMessage =
    normalizedStatusMessage.includes("currently generating leads") ||
    normalizedStatusMessage.includes("still searching for leads");
  const getLeadsRef = useRef<
    ((
      options?: { silent?: boolean; expand?: boolean; toast?: boolean }
    ) => Promise<void>) | null
  >(null);
  const handleAddToDeals = async (lead: Lead) => {
    const removeId = lead.external_id;
    try {
      setAddingToDeals(true);
      await dealService.addLeadToDeal({ lead });
      if (removeId) {
        setRemovedLeadIds((prev) => new Set(prev).add(removeId));
        setLeads((prev) => prev.filter((l) => l.external_id !== removeId));
        setPromptLeads((prev) => prev.filter((l) => l.external_id !== removeId));
      }
      setSelectedLead(null);
    } catch (error) {
      console.error("Failed to add lead to deals", error);
    } finally {
      setAddingToDeals(false);
    }
  };

  const socketUrl = useMemo(() => {
    const baseUrl = import.meta.env.VITE_BASE_URL || window.location.origin;
    try {
      const parsed = new URL(baseUrl);
      return parsed.origin;
    } catch (error) {
      const withoutApiVersion = baseUrl.replace(/\/v1\/?$/, "");
      const trimmed = withoutApiVersion.replace(/\/+$/, "");
      return trimmed || window.location.origin;
    }
  }, []);

  const {
    customerPref,
    // loading: preferencesLoading,
    // error: preferencesError,
    getCustomerPreferences,
    updateCustomerPreferences
  } = useCustomerPreferences();

  const subscriptionName = useMemo(
    () => customerPref?.user?.subscriptionName ?? user?.subscriptionName ?? undefined,
    [customerPref, user]
  );

  const handleUpdateCustomerPreferences = async (preferences: any) => {
    const result = await updateCustomerPreferences({
      ICP: preferences.ICP,
      BP: preferences.BP
    });

    if (result.success) {
      getLeads(); // Refresh leads after preferences update
      Swal.fire({
        title: t("leads.notifications.update_success_title"),
        text: result.message || t("leads.notifications.update_success_text"),
        icon: "success",
      });
    } else {
      Swal.fire({
        title: t("leads.notifications.update_failed_title"),
        text: result.message || t("leads.notifications.update_failed_text"),
        icon: "error",
      });
    }
  };

  const [keyword, setKeyword] = useState("");
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setKeyword(e.target.value);
  };
  const handleSubmitSearch = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/ai/leads-prompt`,
        { data: leads, keyword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log(response.data.data.length);
      setPromptLeads(response.data.data);
      setLoading(false);
    } catch (error: any) {
      console.log("Handle submit search error:", error);
      setLoading(false);
    }
  };

  const hasLeadEmail = (email?: string | null) => {
    if (!email) {
      return false;
    }
    const normalized = email.trim().toLowerCase();
    if (!normalized || normalized === "na") {
      return false;
    }
    return normalized !== "email_not_unlocked@domain.com";
  };

  const closeIntroMailModal = () => {
    setShowIntroMailModal(false);
    setIntroLead(null);
    setIntroMailSubject("");
    setIntroMailBody("");
    setIntroMailLoading(false);
    setIntroMailSending(false);
  };

  const handleEmailClick = async (lead: Lead) => {
    if (!hasLeadEmail(lead.email)) {
      await Swal.fire({
        title: t("leads.email_unavailable_title"),
        text: t("leads.email_unavailable_text"),
        icon: "info",
      });
      return;
    }

    setIntroLead(lead);
    setShowIntroMailModal(true);
    setIntroMailSubject(lead.intro_mail?.subject || "");
    setIntroMailBody(lead.intro_mail?.body || "");
    setIntroMailLoading(true);

    try {
      const response = await api.post(`/users/leads/${lead.id}/intro-mail`);
      const introMail = response.data?.data?.intro_mail;
      if (introMail?.subject) {
        setIntroMailSubject(introMail.subject);
      }
      if (introMail?.body) {
        setIntroMailBody(introMail.body);
      }

      setLeads((prevLeads) =>
        prevLeads.map((item) =>
          item.id === lead.id ? { ...item, intro_mail: introMail || item.intro_mail } : item
        )
      );
    } catch (error: any) {
      console.error("Error fetching intro mail:", error);
      showApiToast(
        error?.response?.data?.message || "Failed to generate intro email",
        "error"
      );
    } finally {
      setIntroMailLoading(false);
    }
  };

  const handleSendIntroMail = async () => {
    if (!introLead) {
      return;
    }

    if (!introMailSubject.trim() || !introMailBody.trim()) {
      showApiToast(t("leads.toast.subject_body_required"), "warning");
      return;
    }

    setIntroMailSending(true);
    try {
      if (gmailSendMode === "link") {
        const to = encodeURIComponent(introLead.email || "");
        const su = encodeURIComponent(introMailSubject);
        const body = encodeURIComponent(introMailBody);
        const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${su}&body=${body}`;

        const composeWindow = window.open(
          gmailComposeUrl,
          "_blank",
          "noopener,noreferrer"
        );

        if (!composeWindow) {
          showApiToast(t("leads.toast.popup_blocked"), "warning");
          return;
        }

        showApiToast(t("leads.toast.opened_gmail_compose"), "success");
        closeIntroMailModal();
        return;
      }

      const response = await api.post(`/users/leads/${introLead.id}/intro-mail/send`, {
        subject: introMailSubject,
        body: introMailBody,
      });

      const payload = response.data?.data;
      if (payload?.requiresGoogleAuth && payload?.authorizeUrl) {
        window.localStorage.setItem(
          PENDING_GMAIL_SEND_KEY,
          JSON.stringify({
            leadId: introLead.id,
            subject: introMailSubject,
            body: introMailBody,
          })
        );
        window.location.href = payload.authorizeUrl;
        return;
      }

      showApiToast(response.data?.message || t("leads.toast.intro_sent"), "success");
      closeIntroMailModal();
    } catch (error: any) {
      console.error("Error sending intro mail:", error);
      showApiToast(
        error?.response?.data?.message || t("leads.toast.failed_send_intro"),
        "error"
      );
    } finally {
      setIntroMailSending(false);
    }
  };

  const showLoading = () => {
    // Swal.fire({
    //   title: "Searching for leads",
    //   text: "Please wait while we search for leads according to your profile...",
    //   allowOutsideClick: false,
    //   showConfirmButton: false,
    //   didOpen: () => {
    //     Swal.showLoading();
    //   },
    // });
  };
  const showApiToast = (
    message?: string,
    icon: "success" | "info" | "warning" | "error" = "info"
  ) => {
    if (!message) {
      return;
    }
    Swal.fire({
      toast: true,
      position: "top-end",
      icon,
      title: message,
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
    });
  };
  const maybePromptExpand = async (needsExpansion?: boolean, missingCount?: number) => {
    if (!needsExpansion) {
      expandPromptedRef.current = false;
      return;
    }
    if (expandPromptedRef.current) {
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      return;
    }

    // Guard against stale socket events: only prompt if user is still below target.
    try {
      const maxLeads = subscriptionName ? 20 : 10;
      const latest = await axios.get(
        `${import.meta.env.VITE_BASE_URL}/users/leads`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Cache-Control": "no-store",
            Pragma: "no-cache",
          },
          params: { _t: Date.now() },
        }
      );
      const payload = latest.data?.data;
      const leadsFromPayload = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.leads)
          ? payload.leads
          : [];
      if (leadsFromPayload.length >= maxLeads) {
        expandPromptedRef.current = false;
        return;
      }
    } catch (error) {
      console.error("Error validating expansion prompt state:", error);
    }

    expandPromptedRef.current = true;
    const countText = typeof missingCount === "number" && missingCount > 0
      ? ` ${t("leads.dialogs.we_can_try_to_find_more", { count: missingCount })}`
      : "";
    const result = await Swal.fire({
      title: t("leads.dialogs.not_enough_leads_title"),
      text: `${t("leads.dialogs.not_enough_leads_text")}${countText} ${t("leads.dialogs.not_enough_leads_confirm")}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: t("leads.dialogs.not_enough_leads_confirm"),
      cancelButtonText: t("leads.dialogs.not_enough_leads_cancel"),
    });

    if (result.isConfirmed) {
      await triggerExpandSearch();
    }
  };

  const triggerExpandSearch = async () => {
    setStatusMessage("Currently generating leads, please wait a moment");
    await getLeadsRef.current?.({ silent: true, expand: true, toast: true });
  };

  const getLeads = async (
    options?: { silent?: boolean; expand?: boolean; toast?: boolean }
  ) => {
    const silent = options?.silent ?? false;
    const expand = options?.expand ?? false;
    const toast = options?.toast ?? false;
    try {
      if (!silent) {
        setLoading(true);
        if (leads.length < 1) showLoading();
      }

      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/signin");
        return;
      }

      const response = await axios.get(
        `${import.meta.env.VITE_BASE_URL}/users/leads`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Cache-Control": "no-store",
            Pragma: "no-cache",
          },
          params: { _t: Date.now(), ...(expand ? { expand: true } : {}) },
        }
      );

      const payload = response.data?.data;
      const leadsFromPayload = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.leads)
          ? payload.leads
          : [];
      const leadsFallback = Array.isArray(response.data?.leads)
        ? response.data.leads
        : [];
      const leadsData = leadsFromPayload.length
        ? leadsFromPayload
        : leadsFallback;

      const messageFromPayload =
        (payload && typeof payload?.message === "string"
          ? payload.message
          : undefined) ?? undefined;
      const message =
        messageFromPayload ||
        (typeof response.data?.message === "string"
          ? response.data.message
          : undefined);
      const shouldSuggestSettings =
        !!message && message.toLowerCase().includes("no lead");

      setLeads(leadsData);
      setStatusMessage(leadsData.length === 0 && message ? message : null);
      setShowSettingsSuggestion(
        leadsData.length === 0 && shouldSuggestSettings
      );
      setHasFetchedLeads(true);

      if (!silent || toast) {
        const lowerMessage = (message || "").toLowerCase();
        const toastIcon =
          !message
            ? "info"
            : lowerMessage.includes("no lead")
              ? "warning"
              : lowerMessage.includes("generating")
                ? "info"
                : "success";
        showApiToast(message, toastIcon);
      }
    } catch (error: any) {
      console.error("Error fetching leads:", error);
      if (error.response?.status === 401) {
        navigate("/signin");
      }
    } finally {
      if (!silent) {
        Swal.close();
        setLoading(false);
        setHasFetchedLeads(true);
      }
    }
  };

  getLeadsRef.current = getLeads;

  const handleRefreshLeads = async () => {
    setLoading(true);
    try {
      const skipLimit = String(import.meta.env.VITE_SKIP_LIMIT ?? import.meta.env.SKIP_LIMIT ?? "")
        .trim()
        .toLowerCase() === "true";
      if (!skipLimit && !subscriptionName) {
        Swal.fire({
          title: t("leads.dialogs.subscription_required_title"),
          text: t("leads.dialogs.subscription_required_text"),
          icon: "warning",
          confirmButtonText: t("leads.dialogs.ok"),
        });
        setLoading(false);
        return;
      }

      const nextRefresh = customerPref?.nextRefresh;
      const refreshLeads = customerPref?.refreshLeads || 0;
      if (refreshLeads === 0 &&
        nextRefresh &&
        new Date(nextRefresh) > new Date()
      ) {
        const now = new Date();
        const nextRefreshTime = new Date(nextRefresh);
        const diffInMs = nextRefreshTime.getTime() - now.getTime();

        // Convert to HH:MM:SS
        const hours = Math.floor(diffInMs / (1000 * 60 * 60));
        const minutes = Math.floor((diffInMs % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diffInMs % (1000 * 60)) / 1000);

        const formattedTime = [
          hours.toString().padStart(2, "0"),
          minutes.toString().padStart(2, "0"),
          seconds.toString().padStart(2, "0"),
        ].join(":");

        Swal.fire({
          title: t("leads.dialogs.refresh_unavailable_title"),
          html: t("leads.dialogs.refresh_unavailable_upgrade_text", { time: formattedTime }),
          icon: "warning",
          showDenyButton: true,
          confirmButtonText: t("leads.dialogs.ok"),
          denyButtonText: t("leads.dialogs.upgrade"),
        }).then((result) => {
          if (result.isDenied) {
            navigate("/pay");
          }
        });
        setLoading(false);
        return;
      }

      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/signin");
        return;
      }

      const response = await api.post(
        `${import.meta.env.VITE_BASE_URL}/users/refresh-leads`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Cache-Control": "no-store",
            Pragma: "no-cache",
          },
          params: { _t: Date.now() },
        }
      );

      const payload = response.data?.data;
      const leadsFromPayload = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.leads)
          ? payload.leads
          : [];
      const newLeads = leadsFromPayload.length
        ? leadsFromPayload
        : Array.isArray(response.data?.leads)
          ? response.data.leads
          : [];

      const messageFromPayload =
        (payload && typeof payload?.message === "string"
          ? payload.message
          : undefined) ?? undefined;
      const message =
        messageFromPayload ||
        (typeof response.data?.message === "string"
          ? response.data.message
          : undefined);
      const shouldSuggestSettings =
        !!message && message.toLowerCase().includes("no lead");

      setLeads(newLeads);
      setStatusMessage(newLeads.length === 0 && message ? message : null);
      setShowSettingsSuggestion(newLeads.length === 0 && shouldSuggestSettings);
      setHasFetchedLeads(true);
      setLoading(false);

      // get updated preferences from server to sync number of leads quota left
      getCustomerPreferences();

      const lowerMessage = message?.toLowerCase() || "";
      Swal.fire({
        title: lowerMessage.includes("no lead") ? t("leads.dialogs.no_leads_found_title") : t("leads.dialogs.success_title"),
        text: message || t("leads.dialogs.leads_refreshed_success"),
        icon: lowerMessage.includes("no lead") ? "warning" : "success",
      });
    } catch (error: any) {
      setLoading(false);
      console.log("Error refreshing leads:", error);
      setHasFetchedLeads(true);
      setStatusMessage(
        error?.response?.data?.message ||
        error?.message ||
        "Failed to refresh leads. Please try again."
      );
      setShowSettingsSuggestion(false);
      Swal.fire({
        title: t("leads.dialogs.error_title"),
        text: error?.response?.data.message || t("leads.dialogs.failed_refresh_text"),
        icon: "error",
      });
    }
  };

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (!userData) {
      navigate("/signin");
      return;
    }
    if (leads.length < 1) showLoading();
    try {
      const parsedUserData = JSON.parse(userData);
      setUser(parsedUserData);
      getLeads();
      getCustomerPreferences();
    } catch (e: any) {
      console.error("Error parsing user data:", e.message);
      navigate("/signin");
    }
  }, []);

  useEffect(() => {
    if (!user?.id) {
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      return;
    }

    const socket = io(socketUrl, {
      transports: ["websocket"],
      auth: { token },
    });

    socketRef.current = socket;

    const handleNewLeads = () => {
      getLeadsRef.current?.({silent: true});
    };

    const handleExpandPrompt = (payload: { missingCount?: number }) => {
      maybePromptExpand(true, payload?.missingCount);
    };

    socket.on("leads:new", handleNewLeads);
    socket.on("leads:expand", handleExpandPrompt);
    socket.on("connect_error", (error) => {
      console.error("Socket connection error:", error);
    });

    return () => {
      socket.off("leads:new", handleNewLeads);
      socket.off("leads:expand", handleExpandPrompt);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [socketUrl, user?.id]);

  useEffect(() => {
    if (!keyword && keyword.length < 2) {
      setPromptLeads([]);
    }
  }, [keyword]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const authStatus = params.get("google_auth_status");
    const gmailAction = params.get("gmail_action");

    if (authStatus !== "success" || gmailAction !== "intro_mail_send") {
      return;
    }

    const pendingRaw = window.localStorage.getItem(PENDING_GMAIL_SEND_KEY);
    if (!pendingRaw) {
      return;
    }

    const clearOAuthQueryParams = () => {
      const currentUrl = new URL(window.location.href);
      currentUrl.searchParams.delete("google_auth_status");
      currentUrl.searchParams.delete("gmail_action");
      currentUrl.searchParams.delete("accountId");
      currentUrl.searchParams.delete("reason");
      window.history.replaceState({}, "", currentUrl.toString());
    };

    const resumePendingSend = async () => {
      try {
        const pending = JSON.parse(pendingRaw);
        if (!pending?.leadId || !pending?.subject || !pending?.body) {
          window.localStorage.removeItem(PENDING_GMAIL_SEND_KEY);
          clearOAuthQueryParams();
          return;
        }

        const response = await api.post(`/users/leads/${pending.leadId}/intro-mail/send`, {
          subject: pending.subject,
          body: pending.body,
        });

        showApiToast(response.data?.message || t("leads.toast.intro_sent"), "success");
      } catch (error: any) {
        console.error("Error resuming intro mail send:", error);
        showApiToast(
          error?.response?.data?.message || t("leads.toast.failed_send_after_auth"),
          "error"
        );
      } finally {
        window.localStorage.removeItem(PENDING_GMAIL_SEND_KEY);
        clearOAuthQueryParams();
      }
    };

    resumePendingSend();
  }, []);

  return (
    <div className="bg-white rounded-2xl h-full flex flex-col">
      {/* Header Section */}
      <div className="px-5 py-6 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4 justify-between sm:justify-normal w-full flex-1">
            <h4 className="text-xl font-semibold text-gray-800">
              {t("leads.recommended_Leads")}
            </h4>

            {/* Reload Button with Tooltip */}
            <div className="relative group">
              <motion.button
                className="p-2 rounded-full bg-gradient-to-r from-blue-500 to-teal-400 transition-colors hover:cursor-pointer relative"
                onClick={() => handleRefreshLeads()}
                aria-label={t("leads.aria.reload_leads")}
              >
                <motion.div
                  whileHover={{ rotate: 180 }}
                  transition={{ duration: 0.5 }}
                >
                  <FiRefreshCw className="h-6 w-6 text-white flex-shrink-0" />
                </motion.div>
                {customerPref?.refreshLeads !== undefined && (
                  <span className={`absolute -top-2 -right-2 text-white text-xs rounded-full min-w-[1.25rem] h-5 flex items-center justify-center font-medium px-1 ${
                    customerPref.refreshLeads === 0
                      ? 'bg-red-500'
                      : customerPref.refreshLeads < 10
                        ? 'bg-orange-800'
                        : 'bg-emerald-500'
                  }`}>
                    {customerPref.refreshLeads}
                  </span>
                )}
              </motion.button>
              {/* Tooltip - outside the rotating button */}
              <span className="z-1 absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                {t("leads.refresh_AI_selection")}
              </span>
            </div>


            {/* Share Button with Tooltip */}
            { (isTestEnv || user?.email === "hafiz@leadrep.ai") && (
              <div className="relative group">
                <motion.button
                  className="p-2 rounded-full bg-gradient-to-r from-blue-500 to-teal-400 transition-colors hover:cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={() => setShowShareModal(true)}
                  whileHover={{scale: 1.05}}
                  transition={{duration: 0.2}}
                  aria-label={t("leads.aria.share_leads")}
                  disabled={(promptLeads.length > 0 ? promptLeads : leads).length === 0}
                >
                  <HiOutlineShare className="h-6 w-6 text-white flex-shrink-0"/>
                </motion.button>
                {/* Tooltip */}
                <span
                  className="z-1 absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                {t("leads.share_leads")}
              </span>
              </div>
            )

            }


          </div>

          <p className="text-sm text-gray-500 hidden sm:block">
            {leads?.length < 10
              ? t("leads.found_lead", { count: leads.length })
              : t("leads.click_see_more")}
          </p>
        </div>

        <div className="flex items-center gap-2 w-full mt-4">
          {/* Search Field with Icon */}
          <div className="relative flex-grow">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
              <HiOutlineSearch className="h-5 w-5 text-gray-400"/>
            </div>
            <input
              type="text"
              placeholder={t("leads.search_or_prompt_here")}
              className="w-full pl-10 p-2 bg-[#F9FAFB] focus:outline-none focus:ring-2 focus:ring-mansa-light rounded-lg"
              onKeyPress={(e) => e.key === "Enter" && handleSubmitSearch()}
              onChange={handleInputChange}
            />
          </div>

          <div className="relative group">
            <motion.button
              className="p-2 rounded-lg hover:bg-gray-100 hover:cursor-pointer transition-colors bg-gradient-to-r from-blue-500 to-teal-400"
              onClick={() => setShowSettingsPopup(true)}
              aria-label={t("leads.aria.lead_settings")}
            >
              <GrUserSettings className="h-6 w-6 text-white flex-shrink-0" />
            </motion.button>
            {/* Tooltip - outside the rotating button */}
            <span
              className="z-1 absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
              {t("leads.edit_icp")}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="flex h-full justify-center items-center my-5 relative">
          <motion.img
            src={logo}
            alt="ai loading"
            className="w-64 h-64"
            animate={{rotate: 360}}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {hasFetchedLeads &&
          (promptLeads.length > 0 ? promptLeads : leads).length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
              {isGeneratingMessage && (
                <motion.img
                  src={logo}
                  alt="ai loading"
                  className="w-32 h-32"
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />
              )}
              <p className="text-lg font-semibold text-gray-700">
                {isGeneratingMessage
                  ? t("leads.currently_generating_leads")
                  : statusMessage || t("leads.no_leads_found")}
              </p>
              <p className="text-sm text-gray-500 max-w-md">
                {isGeneratingMessage
                  ? t("leads.empty.generating_details")
                  : showSettingsSuggestion
                    ? t("leads.empty.update_buyer_persona")
                    : t("leads.empty.generating_details")}
              </p>
              {/* {showSettingsSuggestion && (
                <Button
                  title="Edit Buyer Persona"
                  onClick={() => setShowSettingsPopup(true)}
                />
              )} */}
            </div>
          ) : (
            <div className="px-5 py-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {(promptLeads.length > 0 ? promptLeads : leads)
                  .filter(
                    (lead) =>
                      !removedLeadIds.has(lead.external_id || "")
                  )
                  .map((lead) => (
                  <div key={lead.id} className="w-full">
                    {/* Mobile card */}
                    <div className="md:hidden">
                      <LeadCardMobile
                        name={lead.full_name}
                        title={lead.title}
                        location={formatLeadLocation(lead)}
                        company={lead.organization?.name || "Unknown"}
                        email={lead.email || "NA"}
                        phone={lead.phone || lead.organization?.phone}
                        website={lead.organization?.website_url}
                        category={lead.category}
                        reason={lead.reason}
                        linkedin={lead.linkedin_url}
                        twitter={lead.twitter_url}
                        photo={lead.photo_url || image}
                        lead={lead}
                        maskPII={customerPref?.demoMode ?? false}
                        onClick={() => setSelectedLead(lead)}
                        onEmailClick={handleEmailClick}
                      />
                    </div>
                    {/* Desktop/Tablet card */}
                    <div className="hidden md:block">
                      <LeadCard
                        name={lead.full_name}
                        title={lead.title}
                        location={formatLeadLocation(lead)}
                        company={lead.organization?.name || "Unknown"}
                        email={lead.email || "NA"}
                        phone={lead.phone  || lead.organization?.phone}
                        website={lead.organization?.website_url}
                        category={lead.category}
                        reason={lead.reason}
                        linkedin={lead.linkedin_url}
                        twitter={lead.twitter_url}
                        photo={lead.photo_url || image}
                        lead={lead}
                        maskPII={customerPref?.demoMode ?? false}
                        onClick={() => setSelectedLead(lead)}
                        onEmailClick={handleEmailClick}
                      />
                    </div>
                  </div>
                ))}
              </div>
              {/* Subscription CTA (if needed) */}
              {user && !subscriptionName && leads?.length > 0 && (
                <div className="px-5 py-4 border-t border-gray-200 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-600">
                      {t("leads.subscription.cta_text")}
                    </p>
                    <div>
                      <Button
                        title={t("click_to_upgrade.see_more")}
                        onClick={() => navigate("/pay")}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Scrolling Disclaimer */}
      <div className="px-5 py-3 bg-gray-100 border-t border-gray-200 overflow-hidden">
        <motion.div
          className="text-xs text-gray-500"
          initial={{ x: "100%" }}
          animate={{ x: "-100%" }}
          transition={{
            repeat: Infinity,
            duration: 20,
            ease: "linear",
          }}
          style={{ whiteSpace: "nowrap" }}
        >
          {t("leads.disclaimer")}
        </motion.div>
      </div>
      {showSettingsPopup && (
        <LeadSettingsPopup
          onClose={() => setShowSettingsPopup(false)}
          customerPref={customerPref}
          onSubmit={handleUpdateCustomerPreferences
          }
        />
      )}
      {selectedLead && (
        <LeadDetailsSidebar
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
          onAddToDeals={handleAddToDeals}
          addingToDeals={addingToDeals}
        />
      )}
      {showShareModal && (
        <ShareLeadsModal
          isOpen={showShareModal}
          onClose={() => setShowShareModal(false)}
          leads={promptLeads.length > 0 ? promptLeads : leads}
        />
      )}
      <LeadIntroMailModal
        isOpen={showIntroMailModal}
        leadName={introLead?.full_name || ""}
        leadEmail={introLead?.email || ""}
        loadingLogoSrc={logo}
        subject={introMailSubject}
        body={introMailBody}
        loading={introMailLoading}
        sending={introMailSending}
        onClose={closeIntroMailModal}
        onSubjectChange={setIntroMailSubject}
        onBodyChange={setIntroMailBody}
        maskPII = {customerPref?.demoMode ?? false}
        onSend={handleSendIntroMail}
      />
    </div>
  );
};
