import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import type { LoginRequest } from '@/types/auth.types';
import { GoogleSignInButton } from './GoogleSignInButton';

interface LoginFormProps {
  onSubmit: (data: LoginRequest) => void;
  isLoading?: boolean;
}

export const LoginForm = ({ onSubmit, isLoading = false }: LoginFormProps) => {
  const { t } = useTranslation('auth');
  const [formData, setFormData] = useState<LoginRequest>({
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof LoginRequest, string>>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof LoginRequest, string>> = {};

    if (!formData.email) {
      newErrors.email = t('loginForm.errors.emailRequired');
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = t('loginForm.errors.emailInvalid');
    }

    if (!formData.password) {
      newErrors.password = t('loginForm.errors.passwordRequired');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof LoginRequest]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="email" className="block text-sm font-semibold text-ink">
          {t('loginForm.email')} <span className="text-expense">*</span>
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          value={formData.email}
          onChange={handleChange}
          disabled={isLoading}
          className={`mt-1 block w-full rounded-xl border-2 bg-surface-raised px-4 py-3 text-white placeholder-ink-faint focus:border-accent/50 focus:outline-none focus:ring-4 focus:ring-accent-bright/10 disabled:bg-surface disabled:cursor-not-allowed transition-all duration-200 hover:border-accent-soft/40 ${
            errors.email ? 'border-red-500/50 hover:border-red-500/70' : 'border-line'
          }`}
          placeholder={t('loginForm.emailPlaceholder')}
        />
        {errors.email && <p className="mt-1 text-sm text-expense">{errors.email}</p>}
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="block text-sm font-semibold text-ink">
            {t('loginForm.password')} <span className="text-expense">*</span>
          </label>
          <Link to="/forgot-password" className="text-xs font-semibold text-accent-soft hover:text-accent-soft transition-colors">
            {t('loginForm.forgotPassword')}
          </Link>
        </div>
        <input
          id="password"
          name="password"
          type="password"
          required
          value={formData.password}
          onChange={handleChange}
          disabled={isLoading}
          className={`mt-1 block w-full rounded-xl border-2 bg-surface-raised px-4 py-3 text-white placeholder-ink-faint focus:border-accent/50 focus:outline-none focus:ring-4 focus:ring-accent-bright/10 disabled:bg-surface disabled:cursor-not-allowed transition-all duration-200 hover:border-accent-soft/40 ${
            errors.password ? 'border-red-500/50 hover:border-red-500/70' : 'border-line'
          }`}
          placeholder={t('loginForm.passwordPlaceholder')}
        />
        {errors.password && <p className="mt-1 text-sm text-expense">{errors.password}</p>}
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-4 px-4 bg-accent hover:bg-accent-hover text-white font-bold rounded-xl disabled:bg-surface-raised disabled:text-ink-faint disabled:cursor-not-allowed transition-colors duration-200"
      >
        {isLoading ? t('loginForm.submitting') : t('loginForm.submit')}
      </button>

      <GoogleSignInButton isLoading={isLoading}  />
    </form>
  );
};
