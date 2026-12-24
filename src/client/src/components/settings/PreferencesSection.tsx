import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface PreferencesSectionProps {
  value: {
    currencyId: string;
    countryId: string;
    occupation?: string;
    monthlyIncome?: number;
  };
  onChange: (preferences: {
    currencyId: string;
    countryId: string;
    occupation?: string;
    monthlyIncome?: number;
  }) => void;
}

export const PreferencesSection = ({ value, onChange }: PreferencesSectionProps) => {
  const { t } = useTranslation();
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleChange = (field: string, fieldValue: string | number | undefined) => {
    const updated = { ...localValue, [field]: fieldValue };
    setLocalValue(updated);
    onChange(updated);
  };

  return (
    <div className="bg-surface p-6 rounded-2xl border border-line ">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center">
          <svg className="w-6 h-6 text-accent-soft" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">{t('settings.personal.title')}</h2>
          <p className="text-sm text-ink-muted">{t('settings.personal.subtitle')}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-ink-muted mb-2">{t('settings.personal.occupation')} <span className="text-ink-faint">{t('settings.personal.optional')}</span></label>
          <input
            type="text"
            value={localValue.occupation || ''}
            onChange={(e) => handleChange('occupation', e.target.value || undefined)}
            placeholder={t('settings.personal.occupationPlaceholder')}
            className="w-full px-4 py-2 bg-surface-raised border border-line rounded-lg text-white placeholder-ink-faint focus:border-accent/50 focus:outline-none transition-colors"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink-muted mb-2">{t('settings.personal.monthlyIncome')} <span className="text-ink-faint">{t('settings.personal.optional')}</span></label>
          <input
            type="number"
            value={localValue.monthlyIncome || ''}
            onChange={(e) => handleChange('monthlyIncome', e.target.value ? parseFloat(e.target.value) : undefined)}
            placeholder={t('settings.personal.monthlyIncomePlaceholder')}
            className="w-full px-4 py-2 bg-surface-raised border border-line rounded-lg text-white placeholder-ink-faint focus:border-accent/50 focus:outline-none transition-colors"
          />
        </div>
      </div>
    </div>
  );
};
