import { useTranslation } from 'react-i18next';

interface NavigationFooterProps {
  currentStep: number;
  totalSteps: number;
  canProceed: boolean;
  isLoading?: boolean;
  onBack: () => void;
  onNext: () => void;
  onComplete: () => void;
}

export const NavigationFooter = ({
  currentStep,
  totalSteps,
  canProceed,
  isLoading = false,
  onBack,
  onNext,
  onComplete,
}: NavigationFooterProps) => {
  const { t } = useTranslation('onboarding');
  return (
    <div className="border-t border-white/10 p-6 flex justify-between items-center bg-white/5">
      <button
        onClick={onBack}
        disabled={currentStep === 0 || isLoading}
        className={`px-4 py-2 font-semibold rounded-xl transition-all ${
          currentStep === 0 ? 'invisible' : 'text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-50'
        }`}
      >
        ← {t('navigation.back')}
      </button>

      {currentStep < totalSteps ? (
        <button
          onClick={onNext}
          disabled={isLoading}
          className="px-6 py-2 bg-purple-500 hover:bg-purple-700 text-white font-semibold rounded-xl transition-all disabled:opacity-50"
        >
          {currentStep === 0 ? t('navigation.getStarted') : t('navigation.continue')} →
        </button>
      ) : (
        <button
          onClick={onComplete}
          disabled={!canProceed || isLoading}
          className="px-6 py-2 bg-purple-500 hover:bg-purple-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all flex items-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              {t('navigation.saving')}
            </>
          ) : (
            <>{t('navigation.complete')} ✓</>
          )}
        </button>
      )}
    </div>
  );
};
