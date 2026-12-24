import { useTranslation } from 'react-i18next';
import type { Transaction } from '@/types/model.types';
import { formatCurrency, formatShortDate } from '@/utils/formatters';
import { Icon, ICONS } from '@/components/common/Icon';

interface RecentTransactionsPanelProps {
  transactions: Transaction[];
  currency?: string;
}

export const RecentTransactionsPanel = ({ transactions, currency = 'USD' }: RecentTransactionsPanelProps) => {
  const { t } = useTranslation();

  if (transactions.length === 0) {
    return (
      <div className="border-t border-line py-10 text-center">
        <p className="text-ink-muted">{t('dashboard.noTransactions')}</p>
        <p className="mt-2 text-sm text-ink-faint">{t('dashboard.noTransactionsSubtitle')}</p>
      </div>
    );
  }

  return (
    <ul>
      {transactions.map((transaction) => {
        const isIncome = transaction.transactionType?.name?.toLowerCase() === 'income';
        const date = transaction.date ? formatShortDate(transaction.date) : '';

        return (
          <li key={transaction.id} className="flex items-center gap-3 border-t border-line py-3">
            <span className="flex h-9 w-9 flex-none items-center justify-center rounded-[10px] bg-surface-raised">
              <Icon path={isIncome ? ICONS.up : ICONS.down} size={16} className={isIncome ? 'text-income' : 'text-ink-muted'} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{transaction.title || t('dashboard.untitledTransaction')}</p>
              <p className="truncate text-xs text-ink-faint">
                {transaction.category?.name || t('dashboard.uncategorized')}
                {date && ` · ${date}`}
              </p>
            </div>
            <span
              className={`whitespace-nowrap font-mono text-sm font-semibold tabular-nums ${
                isIncome ? 'text-income' : 'text-ink'
              }`}
            >
              {isIncome ? '+' : '−'}
              {formatCurrency(transaction.amount, transaction.account?.currency?.iso4217Code || currency)}
            </span>
          </li>
        );
      })}
    </ul>
  );
};
