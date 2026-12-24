import { useTranslation } from 'react-i18next';
import { formatBalance, formatDate } from '@/utils/formatters';

type AccountStatusPanelProps = {
  incomeTotal: number;
  expenseTotal: number;
  latestActivity?: string;
  transactionCount: number;
  currency: string;
};

export const AccountStatusPanel = ({
  incomeTotal,
  expenseTotal,
  latestActivity,
  transactionCount,
  currency,
}: AccountStatusPanelProps) => {
  const { t } = useTranslation('accounts');
  return (
  <aside className="bg-surface border border-line rounded-3xl p-6 space-y-4">
    <div>
      <p className="text-xs uppercase text-ink-muted">{t('accountStatusPanel.summary')}</p>
      <h3 className="text-xl font-semibold text-white">{t('accountStatusPanel.quickOverview')}</h3>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div className="rounded-2xl border border-line bg-surface p-4 space-y-2">
        <p className="text-xs uppercase text-ink-muted">+</p>
        <p className="text-2xl font-semibold text-income">{formatBalance(incomeTotal, currency)}</p>
      </div>
      <div className="rounded-2xl border border-line bg-surface p-4 space-y-2">
        <p className="text-xs uppercase text-ink-muted">-</p>
        <p className="text-2xl font-semibold text-accent-soft">{formatBalance(-expenseTotal, currency)}</p>
      </div>
    </div>
    <div className="rounded-2xl border border-line bg-surface p-4 space-y-1">
      <p className="text-xs uppercase text-ink-muted">{t('accountStatusPanel.latestActivity')}</p>
      <p className="text-sm font-semibold text-white">{formatDate(latestActivity)}</p>
      <p className="text-xs text-ink-faint">{t('accountStatusPanel.totalTransactions', { count: transactionCount })}</p>
    </div>
  </aside>
  );
};
