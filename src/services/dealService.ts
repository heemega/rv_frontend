// services/dealService.ts
import api from './api';

export const dealService = {
  // Get user's deal pipeline
  getUserDeal: () => api.get('/users/deal'),
  
  // Get contacts for a specific stage
  getStageContacts: (dealId: string, stageId: string) => 
    api.get(`/users/stage-contacts/${dealId}/${stageId}`),
  
  // Move contact to different stage
  moveContact: (contactId: string, stageId: string, orderIndex: number) => 
    api.post(`/users/move-contact/${contactId}`, { stageId, orderIndex }),
  
  // Update deal stages (for adding/renaming stages)
  updateDealStages: (dealId: string, stages: any[]) => 
    api.put(`/users/deal/${dealId}/stages`, { stages }),

  deleteStage: (dealId: string, stageId: string, targetStageId?: string) =>
    api.delete(`/users/deal/${dealId}/stages/${stageId}`, {
      data: { targetStageId },
    }),

  addLeadToDeal: (payload: { lead: any; stageId?: string; dealId?: string }) =>
    api.post(`/users/add-lead-to-deal`, payload),

  deleteDealContact: (contactId: string) =>
    api.delete(`/users/deal-contacts/${contactId}`),

  updateDealContact: (contactId: string, payload: Record<string, any>) =>
    api.put(`/users/deal-contacts/${contactId}`, payload),

  getDealContactNotes: (contactId: string) =>
    api.get(`/users/deal-contacts/${contactId}/notes`),

  getOrGenerateSuggestedMail: (contactId: string) =>
    api.post(`/users/deal-contacts/${contactId}/suggested-mail`),

  addDealContactNote: (contactId: string, formData: FormData) =>
    api.post(`/users/deal-contacts/${contactId}/notes`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  uploadDealContactPhoto: (file: File) => {
    const formData = new FormData();
    formData.append("image", file);
    return api.post(`/users/deal-contacts/uploads`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};
