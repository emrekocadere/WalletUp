import { useTranslation } from 'react-i18next';
import type { RecurringTransaction } from '@/types/model.types';
import { formatDate, formatNumber } from '@/utils/formatters';

interface Props {
  transaction: RecurringTransaction;
  currencySymbol: string;
  onEdit: () => void;
  onDelete: () => void;
  onToggleActive: () => void;
}

const FREQUENCY_LABEL_KEYS = {
  Weekly: 'frequencyLabels.weekly',
  BiWeekly: 'frequencyLabels.biWeekly',
  Monthly: 'frequencyLabels.monthly',
  Quarterly: 'frequencyLabels.quarterly',
  SemiAnnually: 'frequencyLabels.semiAnnually',
  Annually: 'frequencyLabels.annually',
};

export const RecurringTransactionCard = ({
  transaction,
  currencySymbol,
  onEdit,
  onDelete,
  onToggleActive,
}: Props) => {
  const { t } = useTranslation('recurring');

  return (
    <div className={`border rounded-xl p-4 transition-colors ${
      transaction.isActive
        ? 'bg-surface border-line hover:bg-surface-raised'
        : 'bg-surface border-line opacity-60'
    }`}>
      <div className="flex items-start justify-between gap-4">
        {/* Left content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-base font-semibold text-white truncate">{transaction.title}</h3>
            <span className={`px-2 py-1 rounded text-xs font-medium flex-shrink-0 ${
              transaction.isActive
                ? 'bg-income/20 text-income'
                : 'bg-surface-raised text-ink-muted'
            }`}>
              {transaction.isActive ? t('card.active') : t('card.inactive')}
            </span>
          </div>

          {transaction.description && (
            <p className="text-sm text-ink-muted mb-3">{transaction.description}</p>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div>
              <p className="text-xs text-ink-faint mb-0.5">{t('card.frequency')}</p>
              <p className="text-ink-muted">
                {t(FREQUENCY_LABEL_KEYS[transaction.frequency as keyof typeof FREQUENCY_LABEL_KEYS]) || transaction.frequency}
              </p>
            </div>
            <div>
              <p className="text-xs text-ink-faint mb-0.5">{t('card.nextDue')}</p>
              <p className="text-ink-muted">{formatDate(transaction.nextOccurrence)}</p>
            </div>
            <div>
              <p className="text-xs text-ink-faint mb-0.5">{t('card.started')}</p>
              <p className="text-ink-muted">{formatDate(transaction.startDate)}</p>
            </div>
            {transaction.endDate && (
              <div>
                <p className="text-xs text-ink-faint mb-0.5">{t('card.ends')}</p>
                <p className="text-ink-muted">{formatDate(transaction.endDate)}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right side: Amount + Actions */}
        <div className="flex flex-col items-end gap-3 flex-shrink-0">
          <div className="text-right">
            <p className="text-xs text-ink-faint mb-1">{t('card.amount')}</p>
            <p className="text-xl font-bold text-accent-soft">
              {currencySymbol}
              {formatNumber(transaction.amount, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>

          {/* Action buttons */}
          {transaction.canModify !== false && (
            <div className="flex gap-2">
              <button
                onClick={onToggleActive}
                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                  transaction.isActive
                    ? 'bg-expense/20 text-expense hover:bg-red-500/30'
                    : 'bg-income/20 text-income hover:bg-green-500/30'
                }`}
                title={transaction.isActive ? t('card.deactivate') : t('card.activate')}
              >
                {transaction.isActive ? t('card.deactivate') : t('card.activate')}
              </button>
              <button
                onClick={onEdit}
                className="px-3 py-1.5 rounded text-xs font-medium bg-surface-raised hover:bg-line text-ink-muted transition-colors"
                title={t('card.edit')}
              >
                {t('card.edit')}
              </button>
              <button
                onClick={onDelete}
                className="px-3 py-1.5 rounded text-xs font-medium bg-expense/20 hover:bg-red-500/30 text-expense transition-colors"
                title={t('card.delete')}
              >
                {t('card.delete')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
