// src/services/preferencesService.ts
import axios from 'axios';
import i18n from '../i18n';

export interface AppSettings {
  preferredLanguage?: string;
  [key: string]: any;
}

export interface CustomerPreferences {
  ICP?: any;
  BP?: any;
  language?: string;
  demoMode?: boolean;
  refreshLeads?: number;
  nextRefresh?: string;
  appSettings?: AppSettings;
  [key: string]: any;
}

export class PreferencesService {
  private static readonly API_BASE = `${import.meta.env.VITE_BASE_URL}/users/customer-pref`;
  private static readonly STORAGE_KEY = 'userPreferences';

  // Helper to get preferred language from either location
  private static getPreferredLanguage(preferences: CustomerPreferences): string | null {
    return preferences.appSettings?.preferredLanguage || null;
  }

  // Helper to set preferred language in appSettings
  private static setPreferredLanguage(preferences: CustomerPreferences, language: string): CustomerPreferences {
    const updated = { ...preferences };

    // Ensure appSettings exists
    if (!updated.appSettings) {
      updated.appSettings = {};
    }

    updated.appSettings.preferredLanguage = language;

    // Also set the legacy language field for backward compatibility
    updated.language = language;

    return updated;
  }

  // Get customer preferences from API
  static async getCustomerPreferences(): Promise<CustomerPreferences | null> {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await axios.get(this.API_BASE, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const preferences = response.data.data as CustomerPreferences;

      // Store preferences in localStorage
      this.savePreferencesToStorage(preferences);

      // Apply language preference from the new appSettings structure
      const preferredLanguage = this.getPreferredLanguage(preferences);
      if (preferredLanguage && i18n.language !== preferredLanguage) {
        await i18n.changeLanguage(preferredLanguage);
      }

      return preferences;
    } catch (error: any) {
      console.error("Error fetching customer preferences:", error);

      if (error.response?.status === 401) {
        // Clear invalid token and throw auth error
        localStorage.removeItem("token");
        localStorage.removeItem(this.STORAGE_KEY);
        throw new Error('Authentication required');
      }

      throw error;
    }
  }

  // Update customer preferences on the server
  static async updateCustomerPreferences(preferences: Partial<CustomerPreferences>): Promise<{ success: boolean; message?: string }> {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await axios.put(
        this.API_BASE,
        preferences,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Update local storage with new preferences
      const currentPrefs = this.getPreferencesFromStorage();
      const updatedPrefs = { ...currentPrefs, ...preferences };
      this.savePreferencesToStorage(updatedPrefs);

      // Apply language preference if changed
      const preferredLanguage = this.getPreferredLanguage(preferences);
      if (preferredLanguage && i18n.language !== preferredLanguage) {
        await i18n.changeLanguage(preferredLanguage);
      }

      return {
        success: true,
        message: response.data.message || 'Preferences updated successfully'
      };
    } catch (error: any) {
      console.error("Error updating customer preferences:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem(this.STORAGE_KEY);
        throw new Error('Authentication required');
      }

      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Failed to update preferences'
      };
    }
  }

  // Update language preference specifically
  static async updateLanguagePreference(language: string): Promise<{ success: boolean; message?: string }> {
    const currentPrefs = this.getPreferencesFromStorage();
    const updatedPrefs = this.setPreferredLanguage(currentPrefs, language);

    // Update locally first
    this.savePreferencesToStorage(updatedPrefs);

    // Apply language immediately
    if (i18n.language !== language) {
      await i18n.changeLanguage(language);
    }

    // Sync to server
    return this.updateCustomerPreferences({
      appSettings: updatedPrefs.appSettings
    });
  }

  // Save preferences to localStorage
  static savePreferencesToStorage(preferences: CustomerPreferences): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(preferences));
    } catch (error) {
      console.warn('Error saving preferences to localStorage:', error);
    }
  }

  // Get preferences from localStorage
  static getPreferencesFromStorage(): CustomerPreferences {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch (error) {
      console.warn('Error reading preferences from localStorage:', error);
      return {};
    }
  }

  // Update a specific preference locally and optionally sync to server
  static async updatePreference(key: string, value: any, syncToServer: boolean = false): Promise<void> {
    const currentPrefs = this.getPreferencesFromStorage();

    if (key === 'language' || key === 'preferredLanguage') {
      // Handle language preference specifically
      const updatedPrefs = this.setPreferredLanguage(currentPrefs, value);
      this.savePreferencesToStorage(updatedPrefs);

      if (syncToServer) {
        await this.updateCustomerPreferences({ appSettings: updatedPrefs.appSettings });
      }

      if (i18n.language !== value) {
        await i18n.changeLanguage(value);
      }
    } else {
      // Handle other preferences
      const updatedPrefs = { ...currentPrefs, [key]: value };
      this.savePreferencesToStorage(updatedPrefs);

      if (syncToServer) {
        await this.updateCustomerPreferences({ [key]: value });
      }
    }
  }

  // Get current language preference
  static getCurrentLanguagePreference(): string | null {
    const preferences = this.getPreferencesFromStorage();
    return this.getPreferredLanguage(preferences);
  }

  // Clear preferences (useful for logout)
  static clearPreferences(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }
}
