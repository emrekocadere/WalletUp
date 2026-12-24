import { useTranslation } from 'react-i18next';
import type { CategoryExpense } from '@/types/model.types';
import { formatCurrency, formatNumber } from '@/utils/formatters';

interface SpendingByCategoryPanelProps {
  categories: CategoryExpense[];
  currency: string;
}

export const SpendingByCategoryPanel = ({ categories, currency }: SpendingByCategoryPanelProps) => {
  const { t } = useTranslation();

  return (
    <section className="min-w-0 rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <h2 className="mb-5 text-base font-bold">{t('dashboard.spendingByCategory')}</h2>

      {categories.length === 0 ? (
        <p className="text-sm text-ink-faint">{t('dashboard.noTransactions')}</p>
      ) : (
        <ul className="space-y-4">
          {categories.map((category) => (
            <li key={category.categoryId}>
              <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                <span className="min-w-0 truncate">{category.categoryName}</span>
                <span className="whitespace-nowrap font-mono text-xs tabular-nums">
                  {formatCurrency(category.amount, currency)}
                  <span className="ml-2 text-ink-faint">
                    {formatNumber(category.percentage, { maximumFractionDigits: 1 })}%
                  </span>
                </span>
              </div>
              <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-surface-raised">
                <div className="h-full rounded-full bg-accent-bright" style={{ width: `${category.percentage}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
