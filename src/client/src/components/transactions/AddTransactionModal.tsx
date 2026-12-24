import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import type { RootState } from '@/store/store';
import { transactionsApi } from '@/api/endpoints/transactions.api';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  accounts?: Array<{ id: string; name: string }>;
  categories?: Array<{ id: string; name: string }>;
  defaultAccountId?: string;
  onSuccess?: () => void;
  onShowToast?: (message: string, type: 'success' | 'error') => void;
}

export const AddTransactionModal = ({
  isOpen,
  onClose,
  accounts = [],
  categories = [],
  defaultAccountId,
  onSuccess,
  onShowToast,
}: AddTransactionModalProps) => {
  const { t } = useTranslation('transactions');
  const { transactionTypes } = useSelector((state: RootState) => state.appData);
  const [transactionTypeId, setTransactionTypeId] = useState('');
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [accountId, setAccountId] = useState(defaultAccountId || '');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (transactionTypes.length > 0 && !transactionTypeId) {
      const expenseType = transactionTypes.find((t: { name: string }) => t.name.toLowerCase() === 'expense');
      setTransactionTypeId(expenseType?.id || transactionTypes[0].id);
    }
  }, [transactionTypes, transactionTypeId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const amountValue = parseFloat(amount);
    if (isNaN(amountValue) || amountValue <= 0) {
      alert(t('addModal.invalidAmount'));
      return;
    }

    const finalAccountId = defaultAccountId || accountId;
    if (!finalAccountId) {
      alert(t('addModal.selectAccountError'));
      return;
    }

    if (!categoryId) {
      alert(t('addModal.selectCategoryError'));
      return;
    }

    setIsSubmitting(true);
    try {


      const isoDateTime = date + 'T00:00:00Z';

      const result = await transactionsApi.create({
        amount: amountValue,
        title: title,
        description: description,
        transactionTypeId,
        categoryId,
        accountId: finalAccountId,
        date: isoDateTime,
      });

      if (result.isSuccess) {

        const expenseType = transactionTypes.find((t: { name: string }) => t.name.toLowerCase() === 'expense');
        setTransactionTypeId(expenseType?.id || transactionTypes[0]?.id || '');
        setAmount('');
        setTitle('');
        setDescription('');
        setCategoryId('');
        setDate(new Date().toISOString().split('T')[0]);
        if (!defaultAccountId) setAccountId('');

        onShowToast?.(t('addModal.successToast'), 'success');
        onSuccess?.();
        onClose();
      } else {
        onShowToast?.(String(result.error || t('addModal.failToast')), 'error');
      }
    } catch (err) {
      console.error('Failed to create transaction:', err);
      onShowToast?.(t('addModal.failToastRetry'), 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-surface border border-line rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">{t('addModal.title')}</h2>
            <button onClick={onClose} className="text-ink-muted hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-ink-muted mb-2">{t('addModal.type')}</label>
                <select
                  value={transactionTypeId}
                  onChange={(e) => setTransactionTypeId(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 bg-surface-raised border border-line rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-accent-bright hover:bg-surface-raised transition-colors appearance-none cursor-pointer"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 14l-7 7m0 0l-7-7m7 7V3'%3E%3C/path%3E%3C/svg%3E")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'right 0.5rem center',
                    backgroundSize: '1.5em 1.5em',
                    paddingRight: '2.5rem'
                  }}
                >
                  {transactionTypes.map((type: { id: string; name: string }) => (
                    <option key={type.id} value={type.id} className="bg-surface text-white">
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-muted mb-2">{t('addModal.amount')}</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder={t('addModal.amountPlaceholder')}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 bg-surface-raised border border-line rounded-lg text-white placeholder-ink-faint focus:outline-none focus:ring-2 focus:ring-accent-bright"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-ink-muted mb-2">{t('addModal.titleLabel')}</label>
              <input
                type="text"
                placeholder={t('addModal.titlePlaceholder')}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2.5 bg-surface-raised border border-line rounded-lg text-white placeholder-ink-faint focus:outline-none focus:ring-2 focus:ring-accent-bright"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink-muted mb-2">
                {t('addModal.description')}
              </label>
              <textarea
                rows={3}
                placeholder={t('addModal.descriptionPlaceholder')}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 bg-surface-raised border border-line rounded-lg text-white placeholder-ink-faint focus:outline-none focus:ring-2 focus:ring-accent-bright resize-none"
              />
            </div>

            <div className={`grid grid-cols-1 ${defaultAccountId ? 'md:grid-cols-1' : 'md:grid-cols-2'} gap-6`}>
              {!defaultAccountId && (
                <div>
                  <label className="block text-sm font-medium text-ink-muted mb-2">{t('addModal.account')}</label>
                  <select
                    value={accountId}
                    onChange={(e) => setAccountId(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 bg-surface-raised border border-line rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-accent-bright hover:bg-surface-raised transition-colors appearance-none cursor-pointer"
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 14l-7 7m0 0l-7-7m7 7V3'%3E%3C/path%3E%3C/svg%3E")`,
                      backgroundRepeat: 'no-repeat',
                      backgroundPosition: 'right 0.5rem center',
                      backgroundSize: '1.5em 1.5em',
                      paddingRight: '2.5rem'
                    }}
                  >
                    <option value="" className="bg-surface text-white">{t('addModal.selectAccount')}</option>
                    {accounts.map((account) => (
                      <option key={account.id} value={account.id} className="bg-surface text-white">
                        {account.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-ink-muted mb-2">{t('addModal.category')}</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 bg-surface-raised border border-line rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-accent-bright hover:bg-surface-raised transition-colors appearance-none cursor-pointer"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 14l-7 7m0 0l-7-7m7 7V3'%3E%3C/path%3E%3C/svg%3E")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'right 0.5rem center',
                    backgroundSize: '1.5em 1.5em',
                    paddingRight: '2.5rem'
                  }}
                >
                  <option value="" className="bg-surface text-white">{t('addModal.selectCategory')}</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id} className="bg-surface text-white">
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-ink-muted mb-2">{t('addModal.date')}</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-4 py-2.5 bg-surface-raised border border-line rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-accent-bright"
              />
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="flex-1 px-6 py-3 bg-surface-raised hover:bg-line text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t('addModal.cancel')}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-6 py-3 bg-accent hover:bg-accent-hover text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? t('addModal.submitting') : t('addModal.submit')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
