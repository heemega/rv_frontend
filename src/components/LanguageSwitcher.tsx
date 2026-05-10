import React from 'react';
import { useLanguagePreference } from '../hooks/useLanguagePreference';

interface  LanguageSwitcherProps {
  className?: string;
}

const  LanguageSwitcher: React.FC< LanguageSwitcherProps> = ({ className = '' }) => {
  const { currentLanguage, changeLanguage } = useLanguagePreference();

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' }
  ];

  const handleLanguageChange = async (languageCode: string) => {
    const result = await changeLanguage(languageCode);
    if (!result.success) {
      console.error('Failed to change language:', result.message);
      // Could show a toast notification here
    }
  };

  return (
    <select
      value={currentLanguage.split('-')[0]}
      onChange={(e) => handleLanguageChange(e.target.value)}
      className={`px-3 py-2 border rounded-md bg-white text-gray-700 ${className}`}
    >
      {languages.map((lang) => (
        <option key={lang.code} value={lang.code}>
          {lang.flag} {lang.name}
        </option>
      ))}
    </select>
  );
};

export default  LanguageSwitcher;
