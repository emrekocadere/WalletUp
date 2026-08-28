import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { setOnboardingCompleted } from '@/store/slices/authSlice';
import { Toast } from '@/components/common/Toast';
import { ProgressIndicator } from '@/components/onboarding/common/ProgressIndicator';
import { NavigationFooter } from '@/components/onboarding/common/NavigationFooter';
import { WelcomeStep } from '@/components/onboarding/steps/WelcomeStep';
import { CurrencyStep } from '@/components/onboarding/steps/CurrencyStep';
import { CountryStep } from '@/components/onboarding/steps/CountryStep';
import { UseCaseStep } from '@/components/onboarding/steps/UseCaseStep';
import { GoalsStep } from '@/components/onboarding/steps/GoalsStep';
import { AIPreferencesStep } from '@/components/onboarding/steps/AIPreferencesStep';
import { transactionsApi } from '@/api/endpoints/transactions.api';
import { preferenceApi } from '@/api/endpoints/preferences.api';
import type { Country, Currency, AIPreferences } from '@/types/model.types';

export const OnboardingPage = () => {
  const { t, i18n } = useTranslation('onboarding');
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [step, setStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  
  const [countries, setCountries] = useState<Country[]>([]);
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  
  const [onboardingData, setOnboardingData] = useState({
    baseCurrency: '',
    country: '',
    useCase: '',
    financialGoals: [] as string[],
    aiPreferences: {
      enabled: true,
      enableInsights: true,
      insightsFrequency: 'daily',
      spendingCategories: [] as string[],
      budgetAlerts: true,
      investmentAdvice: false,
      occupation: '',
      incomeRange: '',
      riskTolerance: 'moderate',
      financialExperience: 'beginner',
      focusArea: '',
    }
  });

  // Load Countries and Currencies from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [countriesData, currenciesData] = await Promise.all([
          transactionsApi.getAllCountries(),
          transactionsApi.getAllCurrencies()
        ]);
        setCountries(countriesData);
        setCurrencies(currenciesData);
      } catch (error) {
        console.error('Failed to fetch countries and currencies:', error);
        setToast({ message: t('onboardingPage.loadFailed'), type: 'error' });
      }
    };
    
    fetchData();
  }, []);

  const totalSteps = 5;

  const toggleGoal = (id: string) => {
    setOnboardingData({
      ...onboardingData,
      financialGoals: onboardingData.financialGoals.includes(id)
        ? onboardingData.financialGoals.filter((g) => g !== id)
        : [...onboardingData.financialGoals, id],
    });
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return onboardingData.baseCurrency !== '';
      case 2:
        return onboardingData.country !== '';
      case 3:
        return onboardingData.useCase !== '';
      case 4:
        return onboardingData.financialGoals.length > 0;
      case 5:
        return true; // AI preferences step is optional
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (!canProceed() && step !== 0) {
      setToast({ message: t('onboardingPage.selectionRequired'), type: 'error' });
      return;
    }
    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const handleComplete = async () => {
    if (!canProceed()) {
      setToast({ message: t('onboardingPage.goalRequired'), type: 'error' });
      return;
    }

    setIsLoading(true);

    try {
      await preferenceApi.create({
        currencyId: onboardingData.baseCurrency,
        countryId: onboardingData.country,
        occupation: onboardingData.aiPreferences.occupation || undefined,
        monthlyIncome: onboardingData.aiPreferences.incomeRange
          ? parseFloat(onboardingData.aiPreferences.incomeRange)
          : undefined,
        language: i18n.language,
      });

      localStorage.setItem('walletup-onboarding', JSON.stringify(onboardingData));
      localStorage.setItem('walletup-settings', JSON.stringify({
        baseCurrency: onboardingData.baseCurrency,
        country: onboardingData.country,
        aiEnabled: true,
        aiInsightsFrequency: 'daily',
        aiAutoAnalyze: true,
      }));

      dispatch(setOnboardingCompleted(true));

      setToast({ message: t('onboardingPage.completeSuccess'), type: 'success' });
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (error) {
      console.error('Failed to create preference:', error);
      setToast({ message: t('onboardingPage.completeFailed'), type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAIPreferencesChange = (preferences: Partial<AIPreferences>) => {
    setOnboardingData({
      ...onboardingData,
      aiPreferences: {
        ...onboardingData.aiPreferences,
        ...preferences,
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#0d1224] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-purple-700/15 blur-[120px]" />
        <div className="absolute -bottom-32 -right-32 w-[400px] h-[400px] rounded-full bg-indigo-600/10 blur-[100px]" />
        <div className="absolute inset-0 opacity-[0.025]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      </div>

      <div className="relative z-10 w-full max-w-2xl">

                <div className="text-center mb-8">
          <img
            src="/Logo2.svg"
            alt="WalletUp Logo"
            className=" w-40 mx-auto object-contain"
          />
        </div>
        <ProgressIndicator currentStep={step} totalSteps={totalSteps} />


        <div className="bg-white/5 backdrop-blur-2xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
          <div className="p-8 min-h-[400px] flex flex-col">
            {step === 0 && <WelcomeStep />}

            {step === 1 && (
              <CurrencyStep
                currencies={currencies}
                selectedCurrency={onboardingData.baseCurrency}
                onCurrencyChange={(currency) =>
                  setOnboardingData({ ...onboardingData, baseCurrency: currency })
                }
              />
            )}

            {step === 2 && (
              <CountryStep
                countries={countries}
                selectedCountry={onboardingData.country}
                onCountryChange={(country) =>
                  setOnboardingData({ ...onboardingData, country })
                }
              />
            )}

            {step === 3 && (
              <UseCaseStep
                selectedUseCase={onboardingData.useCase}
                onUseCaseChange={(useCase) =>
                  setOnboardingData({ ...onboardingData, useCase })
                }
              />
            )}

            {step === 4 && (
              <GoalsStep
                selectedGoals={onboardingData.financialGoals}
                onGoalToggle={toggleGoal}
              />
            )}

            {step === 5 && (
              <AIPreferencesStep
                aiPreferences={onboardingData.aiPreferences}
                onAIPreferencesChange={handleAIPreferencesChange}
                currencyCode={
                  currencies.find((curr) => curr.id === onboardingData.baseCurrency)?.iso4217Code
                }
              />
            )}
          </div>

          <NavigationFooter
            currentStep={step}
            totalSteps={totalSteps}
            canProceed={canProceed()}
            isLoading={isLoading}
            onBack={handleBack}
            onNext={handleNext}
            onComplete={handleComplete}
          />
        </div>

      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};
