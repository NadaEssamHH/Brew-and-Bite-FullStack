import React from 'react';
import { Languages } from 'lucide-react';
import { translate, useLanguage } from '../../context/LanguageContext';

export const LanguageToggle: React.FC = () => {
  const { language, setLanguage } = useLanguage();
  const nextLanguage = language === 'en' ? 'ar' : 'en';

  return (
    <button
      type="button"
      onClick={() => setLanguage(nextLanguage)}
      className="inline-flex items-center gap-1 rounded-xl border border-oat bg-surface px-2 py-2 text-[11px] font-bold text-primary transition-colors hover:bg-chip sm:gap-1.5 sm:px-3 sm:text-xs"
      aria-label={translate(language === 'en' ? 'Switch to Arabic' : 'Switch to English')}
      title={translate(language === 'en' ? 'Switch to Arabic' : 'Switch to English')}
    >
      <Languages className="h-4 w-4 text-secondary" aria-hidden="true" />
      <span>{language === 'en' ? 'العربية' : 'English'}</span>
    </button>
  );
};
