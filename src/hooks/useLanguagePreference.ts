import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { PreferencesService } from '../services/PreferencesService.ts';

export const useLanguagePreference = () => {
  const { i18n } = useTranslation();

  const changeLanguage = useCallback(async (language: string) => {
    try {
      const result = await PreferencesService.updateLanguagePreference(language);
      if (result?.success !== false) {
        i18n.changeLanguage(language);
      }
      return result;
    } catch (error: any) {
      console.error('Error changing language:', error);
      return { success: false, message: error.message || 'Failed to update language' };
    }
  }, [i18n]);

  const getCurrentLanguage = useCallback(() => {
    return PreferencesService.getCurrentLanguagePreference() || i18n.language || 'en';
  }, [i18n.language]);

  return {
    currentLanguage: i18n.language,
    changeLanguage,
    getCurrentLanguage,
  };
};