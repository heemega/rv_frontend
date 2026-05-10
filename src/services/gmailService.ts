import api from './api';

export interface SendEmailRequest {
  to: string;
  subject: string;
  body: string;
}

export interface SendEmailResponse {
  success: boolean;
  messageId?: string;
  message?: string;
}

export const gmailService = {
  /**
   * Send email using OAuth Gmail API via backend
   */
  sendEmail: async (emailData: SendEmailRequest): Promise<SendEmailResponse> => {
    try {
      console.log('Sending email via Gmail API:', emailData);
      const response = await api.post('/gmail/send-email', emailData);
      return response.data;
    } catch (error: any) {
      console.error('Gmail service error:', error);
      throw new Error(
        error?.response?.data?.message || 'Failed to send email via Gmail API'
      );
    }
  },

  /**
   * Check if user has authorized Gmail access
   */
  checkGmailAuth: async (): Promise<boolean> => {
    try {
      const response = await api.get('/gmail/auth-status');
      return response.data?.authorized || false;
    } catch (error: any) {
      console.error('Gmail auth check error:', error);
      return false;
    }
  },

  /**
   * Get Gmail authorization URL
   */
  getAuthUrl: async (): Promise<string> => {
    try {
      const response = await api.get('/gmail/auth-url');
      return response.data?.authUrl || '';
    } catch (error: any) {
      console.error('Gmail auth URL error:', error);
      throw new Error('Failed to get Gmail authorization URL');
    }
  }
};