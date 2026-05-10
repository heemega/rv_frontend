// Deal.tsx
import { useMemo, useState, useEffect } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import {
  restrictToHorizontalAxis,
  restrictToWindowEdges,
} from "@dnd-kit/modifiers";
import StageColumn, { StageData } from "./Stage";
import { DealCard } from "./Card";
import { dealService } from "../../services/dealService";
import axios from "axios";
import {useNavigate} from "react-router-dom";
import Swal from "sweetalert2";
import logo from "/leadRep-logo.png";
import DealSuggestedMailModal from "./DealSuggestedMailModal";
import { useTranslation } from "react-i18next";

export type Deal = {
  id: string; // Added ID for backend reference
  title: string;
  name?: string;
  dealValue?: number;
  stageProbability?: number;
  weightedValue?: number;
  meetingNo?: string;
  email?: string;
  phone?: string;
  company?: string;
  photoUrl?: string;
  stageId?: string;
  suggestedMail?: {
    stage: string;
    subject: string;
    mail: string;
  } | null;
};

type Pipeline = { [stageId: string]: Deal[] };

type LeadFormState = {
  full_name: string;
  email: string;
  phone: string;
  title: string;
  company: string;
  dealValue: number;
};

const formatCompactNumber = (value: number) => {
  if (!Number.isFinite(value)) return "0";
  const absValue = Math.abs(value);
  if (absValue < 1000) return `${value}`;
  if (absValue < 1_000_000) return `${(value / 1_000).toFixed(1)}k`;
  if (absValue < 1_000_000_000) return `${(value / 1_000_000).toFixed(1)}m`;
  return `${(value / 1_000_000_000).toFixed(1)}b`;
};

type LeadFormField = keyof LeadFormState;

const LeadFormFields = ({
  value,
  onFieldChange,
}: {
  value: LeadFormState;
  onFieldChange: (field: LeadFormField, value: string | number) => void;
}) => {
  const { t } = useTranslation();
  return (
    <div className="mt-4 space-y-3">
      <label className="block text-sm text-slate-700">
        {t("deals.lead_form.full_name")}
        <input
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          placeholder={t("deals.lead_form.full_name")}
          value={value.full_name}
          onChange={(e) => onFieldChange("full_name", e.target.value)}
        />
      </label>
      <label className="block text-sm text-slate-700">
        {t("deals.lead_form.title")}
        <input
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          placeholder={t("deals.lead_form.title")}
          value={value.title}
          onChange={(e) => onFieldChange("title", e.target.value)}
        />
      </label>
      <label className="block text-sm text-slate-700">
        {t("deals.lead_form.company")}
        <input
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          placeholder={t("deals.lead_form.company")}
          value={value.company}
          onChange={(e) => onFieldChange("company", e.target.value)}
        />
      </label>
      <label className="block text-sm text-slate-700">
        {t("deals.lead_form.email")}
        <input
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          placeholder={t("deals.lead_form.email")}
          type="email"
          value={value.email}
          onChange={(e) => onFieldChange("email", e.target.value)}
        />
      </label>
      <label className="block text-sm text-slate-700">
        {t("deals.lead_form.phone")}
        <input
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          placeholder={t("deals.lead_form.phone")}
          value={value.phone}
          onChange={(e) => onFieldChange("phone", e.target.value)}
        />
      </label>
      <label className="block text-sm text-slate-700">
        {t("deals.lead_form.deal_value")}
        <input
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          placeholder={t("deals.lead_form.deal_value")}
          type="number"
          min="0"
          value={value.dealValue}
          onChange={(e) => onFieldChange("dealValue", Number(e.target.value))}
        />
      </label>
    </div>
  );
};

export const Deal = () => {
  const [stages, setStages] = useState<StageData[]>([]);
  const [pipeline, setPipeline] = useState<Pipeline>({});
  const [activeDeal, setActiveDeal] = useState<Deal | null>(null);
  const [dealId, setDealId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [stageToDelete, setStageToDelete] = useState<StageData | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);
  const [targetStageId, setTargetStageId] = useState<string>("");
  const [manualLead, setManualLead] = useState({
    full_name: "",
    email: "",
    phone: "",
    title: "",
    company: "",
    dealValue: 0,
  });
  const [manualLeadPhoto, setManualLeadPhoto] = useState<File | null>(null);
  const [manualLeadPhotoPreview, setManualLeadPhotoPreview] = useState("");
  const [dealToDelete, setDealToDelete] = useState<Deal | null>(null);
  const [showDeleteDealModal, setShowDeleteDealModal] = useState(false);
  const [showAddStageModal, setShowAddStageModal] = useState(false);
  const [newStageName, setNewStageName] = useState("");
  const [addingStage, setAddingStage] = useState(false);
  const [showEditLeadModal, setShowEditLeadModal] = useState(false);
  const [editLead, setEditLead] = useState({
    id: "",
    full_name: "",
    email: "",
    phone: "",
    title: "",
    company: "",
    dealValue: 0,
  });
  const [editLeadPhoto, setEditLeadPhoto] = useState<File | null>(null);
  const [editLeadPhotoPreview, setEditLeadPhotoPreview] = useState("");
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [notesLoading, setNotesLoading] = useState(false);
  const [notes, setNotes] = useState<any[]>([]);
  const [noteComment, setNoteComment] = useState("");
  const [noteFiles, setNoteFiles] = useState<File[]>([]);
  const [noteDeal, setNoteDeal] = useState<Deal | null>(null);
  const [savingNote, setSavingNote] = useState(false);
  const [customerPref, setCustomerPref] = useState<any>({});
  const [showSuggestedMailModal, setShowSuggestedMailModal] = useState(false);
  const [suggestedMailLoading, setSuggestedMailLoading] = useState(false);
  const [suggestedMailSaving, setSuggestedMailSaving] = useState(false);
  const [suggestedMailDeal, setSuggestedMailDeal] = useState<Deal | null>(null);
  const [suggestedMailStageName, setSuggestedMailStageName] = useState("");
  const [suggestedMailSubject, setSuggestedMailSubject] = useState("");
  const [suggestedMailBody, setSuggestedMailBody] = useState("");
  const [initialSuggestedMailSubject, setInitialSuggestedMailSubject] = useState("");
  const [initialSuggestedMailBody, setInitialSuggestedMailBody] = useState("");

  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleManualLeadFieldChange = (
    field: LeadFormField,
    value: string | number
  ) => {
    setManualLead((prev) => ({ ...prev, [field]: value }));
  };

  const handleEditLeadFieldChange = (
    field: LeadFormField,
    value: string | number
  ) => {
    setEditLead((prev) => ({ ...prev, [field]: value }));
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const baseUrl = String(import.meta.env.VITE_BASE_URL || "").replace(
    /\/$/,
    ""
  );
  const resolveFileUrl = (url?: string | null) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    return `${baseUrl}${url}`;
  };

  const stageIds = useMemo(() => stages.map((s) => s.id), [stages]);
  const totals = useMemo(() => {
    const allDeals = Object.values(pipeline).flat();
    const totalDealValue = allDeals.reduce(
      (sum, deal) => sum + Number(deal.dealValue ?? 0),
      0
    );
    const totalWeightedValue = allDeals.reduce(
      (sum, deal) => sum + Number(deal.weightedValue ?? 0),
      0
    );
    const expectedPercent =
      totalDealValue > 0
        ? (totalWeightedValue / totalDealValue) * 100
        : 0;
    return { totalDealValue, totalWeightedValue, expectedPercent };
  }, [pipeline]);

  // Fetch data on component mount
  useEffect(() => {
    fetchDealData();
    getCustomerPreferences();
  }, []);

  const getCustomerPreferences = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/signin");
        return;
      }

      const response = await axios.get(
        `${import.meta.env.VITE_BASE_URL}/users/customer-pref`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCustomerPref(response.data.data);
    } catch (error: any) {
      console.error("Error fetching customer preferences:", error);
      if (error.response?.status === 401) {
        navigate("/signin");
      }
    }
  };

  const fetchDealData = async () => {
    try {
      setLoading(true);
      const response = await dealService.getUserDeal();
      const deal = response.data.data;
      console.log(response.data.data)

      if (deal) {
        setDealId(deal.id);
        setStages(deal.stages || []);

        // Fetch contacts for each stage
        const pipelineData: Pipeline = {};
        for (const stage of deal.stages) {
          try {
            const contactsResponse = await dealService.getStageContacts(
              deal.id,
              stage.id
            );
                pipelineData[stage.id] = contactsResponse.data.data.map(
              (contact: any) => ({
                id: contact.id,
                name: contact.full_name || "Unnamed Contact",
                title: contact.title || "Untitled",
                dealValue: Number(contact.deal_value ?? 0),
                stageProbability: Number(contact.stage_probability ?? 0),
                weightedValue: Number(contact.weighted_value ?? 0),
                stageId: contact.stage_id,
                meetingNo: "Nil",
                email: contact.email,
                phone: contact.phone,
                company: contact.organization?.name || "Unknown",
                photoUrl: contact.photo_url || null,
                suggestedMail: contact.suggested_mail || null,
              })
            );
          } catch (error) {
            console.error(
              `Failed to fetch contacts for stage ${stage.id}:`,
              error
            );
            pipelineData[stage.id] = [];
          }
        }

        setPipeline(pipelineData);
      }
    } catch (error) {
      console.error("Failed to fetch deal data:", error);
    } finally {
      setLoading(false);
    }
  };

  function onDragStart(evt: any) {
    const data = evt?.active?.data?.current as
      | { type: "card"; stageId: string; index: number }
      | { type: "column"; stageId: string }
      | undefined;

    if (data?.type === "card") {
      const deal = pipeline[data.stageId]?.[data.index];
      if (deal) setActiveDeal(deal);
    }
  }

  async function onDragEnd(evt: DragEndEvent) {
    setActiveDeal(null);

    const activeData = evt?.active?.data?.current as
      | { type: "card"; stageId: string; index: number }
      | { type: "column"; stageId: string }
      | undefined;
    if (!activeData) return;

    const overData = evt?.over?.data?.current as
      | { type: "card"; stageId: string; index: number }
      | { type: "column"; stageId: string }
      | undefined;
    if (!evt.over || !overData) return;

    if (activeData.type === "column" && overData.type === "column") {
      const activeId = activeData.stageId;
      const overId = overData.stageId;
      if (activeId === overId) return;
      setStages((prev) => {
        const oldIndex = prev.findIndex((s) => s.id === activeId);
        const newIndex = prev.findIndex((s) => s.id === overId);
        if (oldIndex === -1 || newIndex === -1) return prev;
        const reordered = arrayMove(prev, oldIndex, newIndex);
        dealService
          .updateDealStages(dealId, reordered)
          .then((response) => {
            const nextStages = response.data?.data;
            if (nextStages) {
              setStages(nextStages);
            }
          })
          .catch((error) =>
            console.error("Failed to reorder stages:", error)
          );
        return reordered;
      });
      return;
    }

    if (activeData.type !== "card") return;

    const fromStageId = activeData.stageId;
    const fromIndex = activeData.index;

    let toStageId = fromStageId;
    let toIndex = fromIndex;

    if (overData.type === "card") {
      toStageId = overData.stageId;
      toIndex = overData.index;
    } else if (overData.type === "column") {
      toStageId = overData.stageId;
      toIndex = (pipeline[toStageId] || []).length;
    }

    // Same stage reorder
    if (fromStageId === toStageId) {
      const updated = [...pipeline[toStageId]];
      const newPipeline = {
        ...pipeline,
        [toStageId]: arrayMove(updated, fromIndex, toIndex),
      };
      setPipeline(newPipeline);

      // Update order indices in backend
      await updateContactOrders(newPipeline[toStageId], toStageId);
      return;
    }

    // Cross stage move
    const source = [...pipeline[fromStageId]];
    const target = [...pipeline[toStageId]];
    const [moved] = source.splice(fromIndex, 1);
    const targetStage = stages.find((stage) => stage.id === toStageId);
    target.splice(toIndex, 0, {
      ...moved,
      stageId: toStageId,
      stageProbability: targetStage?.probability ?? moved.stageProbability,
    });

    const newPipeline = {
      ...pipeline,
      [fromStageId]: source,
      [toStageId]: target,
    };

    setPipeline(newPipeline);

    // Update contact stage and order in backend
    try {
      await dealService.moveContact(moved.id, toStageId, toIndex);

      // Update order indices for both source and target stages
      await updateContactOrders(source, fromStageId);
      await updateContactOrders(target, toStageId);
    } catch (error) {
      console.error("Failed to persist contact move:", error);
      // Revert UI change if backend update fails
      fetchDealData();
    }
  }

  const updateContactOrders = async (contacts: Deal[], stageId: string) => {
    // This would ideally be a bulk update endpoint
    for (let i = 0; i < contacts.length; i++) {
      try {
        await dealService.moveContact(contacts[i].id, stageId, i);
      } catch (error) {
        console.error(
          `Failed to update order for contact ${contacts[i].id}:`,
          error
        );
      }
    }
  };

  // Add new stage
  const openAddStageModal = () => {
    setNewStageName("");
    setShowAddStageModal(true);
  };

  async function addStage() {
    const trimmedName = newStageName.trim();
    if (!trimmedName || addingStage) return;
    try {
      setAddingStage(true);
      const newStageId =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `stage-${Date.now()}`;
      const newStage = {
        id: newStageId,
        name: trimmedName,
        color: "#" + Math.floor(Math.random() * 16777215).toString(16),
      };

      const updatedStages = [newStage, ...stages];

      // Update backend (backend recalculates probabilities)
      const response = await dealService.updateDealStages(dealId, updatedStages);
      const nextStages = response.data?.data || updatedStages;

      // Update local state
      setStages(nextStages);
      setPipeline((p) => ({ ...p, [newStage.id]: [] }));
      setShowAddStageModal(false);
    } catch (error) {
      console.error("Failed to add stage:", error);
    } finally {
      setAddingStage(false);
    }
  }

  // Rename stage
  async function renameStage(id: string, title: string) {
    try {
      const updatedStages = stages.map((st) =>
        st.id === id ? { ...st, name: title } : st
      );

      // Update backend (backend recalculates probabilities)
      const response = await dealService.updateDealStages(dealId, updatedStages);

      // Update local state
      setStages(response.data?.data || updatedStages);
    } catch (error) {
      console.error("Failed to rename stage:", error);
    }
  }

  const openDeleteStageModal = (stageId: string) => {
    const stage = stages.find((s) => s.id === stageId) || null;
    setStageToDelete(stage);
    setShowDeleteModal(true);
  };

  const handleDeleteStage = async () => {
    if (!stageToDelete) return;
    try {
      await dealService.deleteStage(dealId, stageToDelete.id);
      setShowDeleteModal(false);
      setStageToDelete(null);
      await fetchDealData();
    } catch (error) {
      console.error("Failed to delete stage:", error);
    }
  };

  const openAddLeadModal = (stageId: string) => {
    setTargetStageId(stageId);
    setManualLead({
      full_name: "",
      email: "",
      phone: "",
      title: "",
      company: "",
      dealValue: 0,
    });
    setManualLeadPhoto(null);
    setManualLeadPhotoPreview("");
    setShowAddLeadModal(true);
  };

  // Accept a more permissive shape because Card.Deal may not include all fields (eg. id)
  const openDeleteDealModal = (d: Partial<Deal> | any) => {
    const deal: Deal = {
      id: d?.id ?? "",
      title: d?.title ?? d?.name ?? "Untitled",
      name: d?.name,
      dealValue: d?.dealValue ?? 0,
      stageProbability: d?.stageProbability ?? 0,
      weightedValue: d?.weightedValue ?? 0,
      meetingNo: d?.meetingNo,
      email: d?.email,
      phone: d?.phone,
      company: d?.company,
      photoUrl: d?.photoUrl,
    };

    setDealToDelete(deal);
    setShowDeleteDealModal(true);
  };

  const openEditLeadModal = (d: Partial<Deal> | any) => {
    setEditLead({
      id: d?.id ?? "",
      full_name: d?.name ?? "",
      email: d?.email ?? "",
      phone: d?.phone ?? "",
      title: d?.title ?? "",
      company: d?.company ?? "",
      dealValue: d?.dealValue ?? 0,
    });
    setEditLeadPhoto(null);
    setEditLeadPhotoPreview(resolveFileUrl(d?.photoUrl || ""));
    setShowEditLeadModal(true);
  };

  const openNotesModal = async (d: Partial<Deal> | any) => {
    const deal: Deal = {
      id: d?.id ?? "",
      title: d?.title ?? d?.name ?? "Untitled",
      name: d?.name,
      dealValue: d?.dealValue ?? 0,
      meetingNo: d?.meetingNo,
      email: d?.email,
      phone: d?.phone,
      company: d?.company,
      photoUrl: d?.photoUrl,
    };
    setNoteDeal(deal);
    setShowNotesModal(true);
    setNoteComment("");
    setNoteFiles([]);
    if (!deal.id) return;
    setNotesLoading(true);
    try {
      const response = await dealService.getDealContactNotes(deal.id);
      setNotes(response.data?.data || []);
    } catch (error) {
      console.error("Failed to fetch notes:", error);
      setNotes([]);
    } finally {
      setNotesLoading(false);
    }
  };

  const getStageNameById = (stageId?: string) =>
    stages.find((stage) => stage.id === stageId)?.name || "";

  const handleOpenSuggestedMail = async (d: Partial<Deal> | any) => {
    const deal: Deal = {
      id: d?.id ?? "",
      title: d?.title ?? d?.name ?? "Untitled",
      name: d?.name,
      dealValue: d?.dealValue ?? 0,
      stageProbability: d?.stageProbability ?? 0,
      weightedValue: d?.weightedValue ?? 0,
      meetingNo: d?.meetingNo,
      email: d?.email,
      phone: d?.phone,
      company: d?.company,
      photoUrl: d?.photoUrl,
      stageId: d?.stageId,
      suggestedMail: d?.suggestedMail ?? null,
    };

    setSuggestedMailDeal(deal);
    setSuggestedMailStageName(getStageNameById(deal.stageId));
    setShowSuggestedMailModal(true);

    const hasCurrentStageMail =
      deal.suggestedMail?.stage &&
      deal.stageId &&
      deal.suggestedMail.stage === deal.stageId &&
      deal.suggestedMail.subject &&
      deal.suggestedMail.mail;

    if (hasCurrentStageMail) {
      const nextSubject = deal.suggestedMail?.subject || "";
      const nextMail = deal.suggestedMail?.mail || "";
      setSuggestedMailSubject(nextSubject);
      setSuggestedMailBody(nextMail);
      setInitialSuggestedMailSubject(nextSubject);
      setInitialSuggestedMailBody(nextMail);
      return;
    }

    if (!deal.id) {
      setSuggestedMailSubject("");
      setSuggestedMailBody("");
      return;
    }

    setSuggestedMailLoading(true);
    setSuggestedMailSubject("");
    setSuggestedMailBody("");
    setInitialSuggestedMailSubject("");
    setInitialSuggestedMailBody("");

    try {
      const response = await dealService.getOrGenerateSuggestedMail(deal.id);
      const suggestedMail = response.data?.data?.suggested_mail;
      const nextSubject = suggestedMail?.subject || "";
      const nextMail = suggestedMail?.mail || "";
      setSuggestedMailSubject(nextSubject);
      setSuggestedMailBody(nextMail);
      setInitialSuggestedMailSubject(nextSubject);
      setInitialSuggestedMailBody(nextMail);

      setPipeline((prev) => {
        const nextPipeline: Pipeline = {};
        Object.entries(prev).forEach(([stageId, stageDeals]) => {
          nextPipeline[stageId] = stageDeals.map((item) =>
            item.id === deal.id
              ? { ...item, suggestedMail: suggestedMail || item.suggestedMail }
              : item
          );
        });
        return nextPipeline;
      });
    } catch (error) {
      console.error("Failed to fetch suggested mail:", error);
      Swal.fire({
        toast: true,
        position: "top",
        icon: "error",
        title: t("deals.toast.failed_generate_suggested"),
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
      });
    } finally {
      setSuggestedMailLoading(false);
    }
  };

  const handleCopySuggestedMail = async () => {
    const payload = `Subject: ${suggestedMailSubject}\n\n${suggestedMailBody}`.trim();
    if (!payload) {
      return;
    }
    try {
      await navigator.clipboard.writeText(payload);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = payload;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
    }

    Swal.fire({
      toast: true,
      position: "top",
      icon: "success",
      title: t("deals.toast.suggested_copied"),
      showConfirmButton: false,
      timer: 1500,
      timerProgressBar: true,
    });
  };

  const handleSaveSuggestedMail = async () => {
    if (!suggestedMailDeal?.id || !suggestedMailDeal.stageId) {
      return;
    }

    setSuggestedMailSaving(true);
    try {
      const payload = {
        suggested_mail: {
          stage: suggestedMailDeal.stageId,
          subject: suggestedMailSubject,
          mail: suggestedMailBody,
        },
      };
      const response = await dealService.updateDealContact(
        suggestedMailDeal.id,
        payload
      );
      const updatedSuggestedMail =
        response.data?.data?.suggested_mail || payload.suggested_mail;

      setInitialSuggestedMailSubject(updatedSuggestedMail.subject || "");
      setInitialSuggestedMailBody(updatedSuggestedMail.mail || "");

      setPipeline((prev) => {
        const nextPipeline: Pipeline = {};
        Object.entries(prev).forEach(([stageId, stageDeals]) => {
          nextPipeline[stageId] = stageDeals.map((item) =>
            item.id === suggestedMailDeal.id
              ? { ...item, suggestedMail: updatedSuggestedMail }
              : item
          );
        });
        return nextPipeline;
      });

      setSuggestedMailDeal((prev) =>
        prev ? { ...prev, suggestedMail: updatedSuggestedMail } : prev
      );

      Swal.fire({
        toast: true,
        position: "top",
        icon: "success",
        title: t("deals.toast.suggested_saved"),
        showConfirmButton: false,
        timer: 1500,
        timerProgressBar: true,
      });
    } catch (error) {
      console.error("Failed to save suggested mail:", error);
      Swal.fire({
        toast: true,
        position: "top",
        icon: "error",
        title: t("deals.toast.failed_save_suggested"),
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
      });
    } finally {
      setSuggestedMailSaving(false);
    }
  };

  const suggestedMailDirty =
    suggestedMailSubject !== initialSuggestedMailSubject ||
    suggestedMailBody !== initialSuggestedMailBody;

  const handleDeleteDeal = async () => {
    if (!dealToDelete) return;
    if (!dealToDelete.id) {
      console.error("Missing deal id for delete", dealToDelete);
      return;
    }
    try {
      await dealService.deleteDealContact(dealToDelete.id);
      setShowDeleteDealModal(false);
      setDealToDelete(null);
      await fetchDealData();
    } catch (error) {
      console.error("Failed to delete deal lead:", error);
    }
  };

  const handleEditLeadSubmit = async () => {
    if (!editLead.id) {
      console.error("Missing deal id for edit", editLead);
      return;
    }
    const trimmedName = editLead.full_name.trim();
    const [first_name, ...rest] = trimmedName.split(" ");
    const last_name = rest.join(" ");
    const payload = {
      full_name: trimmedName || undefined,
      first_name: trimmedName ? first_name : undefined,
      last_name: trimmedName ? last_name : undefined,
      title: editLead.title.trim() || undefined,
      email: editLead.email.trim() || undefined,
      phone: editLead.phone.trim() || undefined,
      deal_value: Number(editLead.dealValue) || 0,
      organization: editLead.company.trim()
        ? { name: editLead.company.trim() }
        : undefined,
    };

    try {
      let photoUrl = editLeadPhotoPreview;
      if (editLeadPhoto) {
        const uploadResponse = await dealService.uploadDealContactPhoto(
          editLeadPhoto
        );
        const url = uploadResponse.data?.data?.url as string | undefined;
        if (url) {
          photoUrl = resolveFileUrl(url);
        }
      }
      if (photoUrl) {
        (payload as any).photo_url = photoUrl;
      }
      await dealService.updateDealContact(editLead.id, payload);
      setShowEditLeadModal(false);
      await fetchDealData();
    } catch (error) {
      console.error("Failed to update deal lead:", error);
    }
  };

  const handleAddNote = async () => {
    if (!noteDeal?.id) return;
    if (!noteComment.trim() && noteFiles.length === 0) return;
    if (savingNote) return;
    try {
      setSavingNote(true);
      const formData = new FormData();
      if (noteComment.trim()) {
        formData.append("comment", noteComment.trim());
      }
      noteFiles.slice(0, 5).forEach((file) => {
        formData.append("files", file);
      });
      await dealService.addDealContactNote(noteDeal.id, formData);
      setNoteComment("");
      setNoteFiles([]);
      const response = await dealService.getDealContactNotes(noteDeal.id);
      setNotes(response.data?.data || []);
    } catch (error) {
      console.error("Failed to add note:", error);
    } finally {
      setSavingNote(false);
    }
  };

  const handleNoteFilesAdd = (files: File[]) => {
    if (!files.length) return;
    setNoteFiles((prev) => {
      const merged = [...prev, ...files];
      return merged.slice(0, 5);
    });
  };

  const handleNoteFileRemove = (index: number) => {
    setNoteFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleManualLeadSubmit = async () => {
    if (!manualLead.full_name.trim()) {
      return;
    }
    const [first_name, ...rest] = manualLead.full_name.trim().split(" ");
    const last_name = rest.join(" ");
    const leadPayload = {
      first_name,
      last_name,
      full_name: manualLead.full_name,
      title: manualLead.title,
      email: manualLead.email,
      phone: manualLead.phone,
      deal_value: Number(manualLead.dealValue) || 0,
      organization: manualLead.company
        ? { name: manualLead.company }
        : null,
    };
    try {
      let photoUrl = "";
      if (manualLeadPhoto) {
        const uploadResponse = await dealService.uploadDealContactPhoto(
          manualLeadPhoto
        );
        const url = uploadResponse.data?.data?.url as string | undefined;
        if (url) {
          photoUrl = resolveFileUrl(url);
        }
      }
      if (photoUrl) {
        (leadPayload as any).photo_url = photoUrl;
      }
      await dealService.addLeadToDeal({
        lead: leadPayload,
        stageId: targetStageId,
        dealId,
      });
      setShowAddLeadModal(false);
      await fetchDealData();
    } catch (error) {
      console.error("Failed to add lead:", error);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl h-full flex items-center justify-center">
        <div className="text-gray-500">{t("deals.loading_pipeline")}</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl h-full flex flex-col">
      {/* Header */}
      <div className="px-5 py-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <h4 className="text-xl font-semibold text-gray-800">
            {t("deals.deals_pipeline")}
          </h4>
          <div className="ml-auto rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-700 shadow-sm">
            <div className="flex items-center">
              <div className="flex items-center px-3">
                <span className="text-base font-semibold text-slate-900">
                  ${formatCompactNumber(totals.totalDealValue)}
                </span>
              </div>
              <div className="flex items-center gap-2 px-3">
                <span className="text-base font-semibold text-blue-600">
                  ${formatCompactNumber(totals.totalWeightedValue)}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  ({t("deals.totals.expected_percent", { percent: totals.expectedPercent.toFixed(1) })})
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={openAddStageModal}
            className="rounded-lg bg-slate-900 text-white px-3 py-2 text-sm hover:bg-slate-800"
          >
            + {t("deals.add_stage")}
          </button>
        </div>
      </div>

      {/* Board */}
      <DndContext
        sensors={sensors}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        collisionDetection={closestCorners}
        modifiers={[restrictToWindowEdges]}
      >
      <div className="flex-1 overflow-x-auto overflow-y-hidden">
        <SortableContext items={stageIds} strategy={rectSortingStrategy}>
          <div className="flex items-start gap-4 p-4 min-h-[70vh]">
            {stages.map((stage) => (
              <StageColumn
                key={stage.id}
                data={{
                  id: stage.id,
                  name: stage.name,
                  probability: stage.probability,
                }}
                deals={pipeline[stage.id] ?? []}
                maskPII={customerPref?.demoMode ?? false}
                onRenameStage={renameStage}
                onDeleteStage={openDeleteStageModal}
                onAddLead={openAddLeadModal}
                onDeleteDeal={openDeleteDealModal}
                onEditDeal={openEditLeadModal}
                onOpenNotes={openNotesModal}
                onOpenMail={handleOpenSuggestedMail}
              />
            ))}
          </div>
        </SortableContext>
      </div>

        <DragOverlay modifiers={[restrictToHorizontalAxis]}>
          {activeDeal ? (
            <div className="w-72">
              <DealCard deal={activeDeal} maskPII={customerPref?.demoMode ?? false} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {showDeleteModal && stageToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-slate-900">
              {t("deals.delete_stage_title")}
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              {t("deals.delete_stage_warning", { stageName: stageToDelete.name })}
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                className="rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
                onClick={() => setShowDeleteModal(false)}
              >
                {t("deals.no")}
              </button>
              <button
                className="rounded-md bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-700"
                onClick={handleDeleteStage}
              >
                {t("deals.yes_delete")}
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddLeadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-slate-900">
              {t("deals.add_lead_to_stage_title")}
            </h3>
            <div className="mt-4 flex flex-col items-center gap-2">
              <div className="relative h-16 w-16 rounded-full bg-slate-100 text-xs font-semibold text-slate-500 flex items-center justify-center">
                {manualLeadPhotoPreview ? (
                  <img
                    src={manualLeadPhotoPreview}
                    alt="Lead"
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  t("deals.avatar_lead_label")
                )}
                <label className="absolute bottom-0 right-0 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white text-slate-600 shadow">
                  <span className="text-blue-600">✎</span>
                  <input
                    className="hidden"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setManualLeadPhoto(file);
                      setManualLeadPhotoPreview(
                        file ? URL.createObjectURL(file) : ""
                      );
                    }}
                  />
                </label>
              </div>
            </div>
            <LeadFormFields
              value={manualLead}
              onFieldChange={handleManualLeadFieldChange}
            />
            <div className="mt-6 flex justify-end gap-2">
              <button
                className="rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
                onClick={() => setShowAddLeadModal(false)}
              >
                {t("deals.cancel")}
              </button>
              <button
                className="rounded-md bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800"
                onClick={handleManualLeadSubmit}
              >
                {t("deals.lead_form.add_lead")}
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteDealModal && dealToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-slate-900">
              {t("deals.delete_lead_title")}
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              {t("deals.delete_lead_text", { name: dealToDelete.name || dealToDelete.title })}
            </p>
            {!dealToDelete.id && (
              <p className="mt-2 text-xs text-red-600">
                {t("deals.delete_lead_unable_text")}
              </p>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <button
                className="rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
                onClick={() => setShowDeleteDealModal(false)}
              >
                {t("deals.no")}
              </button>
              <button
                className="rounded-md bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-700"
                onClick={handleDeleteDeal}
                disabled={!dealToDelete.id}
              >
                {t("deals.yes_delete")}
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddStageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-slate-900">
              {t("deals.lead_form.create_stage_title")}
            </h3>
            <input
              className="mt-4 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              placeholder={t("deals.lead_form.stage_name_placeholder")}
              value={newStageName}
              onChange={(e) => setNewStageName(e.target.value)}
            />
            <div className="mt-6 flex justify-end gap-2">
              <button
                className="rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
                onClick={() => setShowAddStageModal(false)}
              >
                {t("deals.cancel")}
              </button>
              <button
                className="rounded-md bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800"
                onClick={addStage}
                disabled={addingStage || !newStageName.trim()}
              >
                {addingStage ? t("deals.lead_form.adding") : t("deals.lead_form.add_stage")}
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditLeadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-slate-900">
              {t("deals.edit_lead_title")}
            </h3>
            <div className="mt-4 flex flex-col items-center gap-2">
              <div className="relative h-16 w-16 rounded-full bg-slate-100 text-xs font-semibold text-slate-500 flex items-center justify-center">
                {editLeadPhotoPreview ? (
                  <img
                    src={editLeadPhotoPreview}
                    alt="Lead"
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  "Lead"
                )}
                <label className="absolute bottom-0 right-0 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white text-slate-600 shadow">
                  <span className="text-blue-600">✎</span>
                  <input
                    className="hidden"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setEditLeadPhoto(file);
                      setEditLeadPhotoPreview(
                        file ? URL.createObjectURL(file) : editLeadPhotoPreview
                      );
                    }}
                  />
                </label>
              </div>
            </div>
            <LeadFormFields
              value={editLead}
              onFieldChange={handleEditLeadFieldChange}
            />
            <div className="mt-6 flex justify-end gap-2">
              <button
                className="rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
                onClick={() => setShowEditLeadModal(false)}
              >
                {t("deals.cancel")}
              </button>
              <button
                className="rounded-md bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800"
                onClick={handleEditLeadSubmit}
                disabled={!editLead.id}
              >
                {t("deals.save_changes")}
              </button>
            </div>
          </div>
        </div>
      )}

      {showNotesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-lg">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  {t("deals.comments_files_title")}
                </h3>
                {noteDeal?.name && (
                  <p className="text-sm text-slate-500">{noteDeal.name}</p>
                )}
              </div>
              <button
                className="rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-slate-100"
                onClick={() => setShowNotesModal(false)}
              >
                {t("deals.close")}
              </button>
            </div>

            <div className="mt-4 max-h-60 space-y-3 overflow-auto rounded-lg border border-slate-200 p-3">
              {notesLoading ? (
                <div className="text-sm text-slate-500">{t("deals.loading")}</div>
              ) : notes.length === 0 ? (
                <div className="text-sm text-slate-500">{t("deals.no_comments")}</div>
              ) : (
                notes.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-lg border border-slate-100 bg-slate-50 p-3"
                  >
                    {note.comment && (
                      <p className="text-sm text-slate-700">
                        {note.comment}
                      </p>
                    )}
                    {note.file_url && (
                      <a
                        className="mt-2 block text-sm text-teal-700 underline"
                        href={resolveFileUrl(note.file_url)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {note.file_name || "Download file"}
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 space-y-3">
              <textarea
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                placeholder="Write a comment..."
                rows={3}
                value={noteComment}
                onChange={(e) => setNoteComment(e.target.value)}
              />
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-600 hover:border-slate-400">
                <span className="font-medium text-slate-700">
                  {t("deals.drop_files_here")}
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  {t("deals.or_click_upload")}
                </span>
                <input
                  className="hidden"
                  type="file"
                  multiple
                  onChange={(e) =>
                    handleNoteFilesAdd(Array.from(e.target.files || []))
                  }
                />
              </label>
              {noteFiles.length > 0 && (
                <div className="space-y-2 text-xs text-slate-600">
                  {noteFiles.map((file, index) => (
                    <div
                      key={`${file.name}-${index}`}
                      className="flex items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2"
                    >
                      <span className="truncate">{file.name}</span>
                      <button
                        className="text-rose-600 hover:text-rose-700"
                        onClick={() => handleNoteFileRemove(index)}
                      >
                        {t("deals.remove")}
                      </button>
                    </div>
                  ))}
                  <div className="text-xs text-slate-500">
                    {t(`deals.files_selected`, { count: noteFiles.length })}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                className="rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
                onClick={() => setShowNotesModal(false)}
              >
                {t("deals.cancel")}
              </button>
              <button
                className="rounded-md bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800"
                onClick={handleAddNote}
                disabled={
                  savingNote || (!noteComment.trim() && noteFiles.length === 0)
                }
              >
                {savingNote ? t("deals.saving") : t("deals.save")}
              </button>
            </div>
          </div>
        </div>
      )}

      <DealSuggestedMailModal
        isOpen={showSuggestedMailModal}
        loading={suggestedMailLoading}
        saving={suggestedMailSaving}
        canSave={suggestedMailDirty}
        leadName={suggestedMailDeal?.name || ""}
        stageName={suggestedMailStageName}
        subject={suggestedMailSubject}
        mail={suggestedMailBody}
        logoSrc={logo}
        onClose={() => {
          setShowSuggestedMailModal(false);
          setSuggestedMailLoading(false);
          setSuggestedMailSaving(false);
          setSuggestedMailDeal(null);
          setSuggestedMailStageName("");
          setSuggestedMailSubject("");
          setSuggestedMailBody("");
          setInitialSuggestedMailSubject("");
          setInitialSuggestedMailBody("");
        }}
        onCopy={handleCopySuggestedMail}
        onSave={handleSaveSuggestedMail}
        onSubjectChange={setSuggestedMailSubject}
        onMailChange={setSuggestedMailBody}
      />
    </div>
  );
};
