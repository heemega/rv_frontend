import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import HttpBackend from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';


// Custom detector that checks your user preferences JSON first
const userPreferenceDetector = {
  name: 'userPreferenceDetector',

  lookup() {
    try {
      const userPreferences = localStorage.getItem('userPreferences');
      if (userPreferences) {
        const preferences = JSON.parse(userPreferences);
        // Check new appSettings.preferredLanguage first, then fall back to legacy language field
        return preferences.appSettings?.preferredLanguage || null;
      }
    } catch (error) {
      console.warn('Error reading user preferences for language:', error);
    }

    return localStorage.getItem('i18nextLng');
  },

  cacheUserLanguage(lng: string) {
    try {
      const userPreferences = localStorage.getItem('userPreferences');
      if (userPreferences) {
        const preferences = JSON.parse(userPreferences);

        // Update both new and legacy locations
        if (!preferences.appSettings) {
          preferences.appSettings = {};
        }
        preferences.appSettings.preferredLanguage = lng;

        localStorage.setItem('userPreferences', JSON.stringify(preferences));
      }
    } catch (error) {
      console.warn('Error updating user preferences language:', error);
    }

    localStorage.setItem('i18nextLng', lng);
  }
};

// Create a detector instance and add the custom detector
const languageDetector = new LanguageDetector();
languageDetector.addDetector(userPreferenceDetector);

i18n
  .use(HttpBackend)
  .use(languageDetector) // Use the instance instead of the class
  .use(initReactI18next)
  .init({
    lng: 'en', // default language
    fallbackLng: 'en',
    debug: import.meta.env.DEV,
    ns: ["translation"],
    defaultNS: "translation",
    interpolation: {
      escapeValue: false, // React already escapes values
    },

    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },

    detection: {
      order: ['userPreferenceDetector', 'localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
    },

    react: {
      useSuspense: true,
    },
  });

// Listen for language changes and update user preferences
i18n.on('languageChanged', (lng) => {
  try {
    // Update user preferences JSON with new structure
    const userPreferences = localStorage.getItem('userPreferences');
    if (userPreferences) {
      const preferences = JSON.parse(userPreferences);

      if (!preferences.appSettings) {
        preferences.appSettings = {};
      }
      preferences.appSettings.preferredLanguage = lng;

      localStorage.setItem('userPreferences', JSON.stringify(preferences));
    }

    // Update standalone i18next storage as backup
    localStorage.setItem('i18nextLng', lng);

    // Update HTML lang attribute
    document.documentElement.lang = lng;
  } catch (error) {
    console.warn('Error updating preferences on language change:', error);
  }
});



export default i18n;