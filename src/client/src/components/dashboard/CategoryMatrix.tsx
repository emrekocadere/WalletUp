import { useTranslation } from 'react-i18next';
import { formatWhole } from '@/utils/formatters';
import type { DashboardData } from '@/utils/dashboardData';

export const CategoryMatrix = ({ data }: { data: DashboardData }) => {
  const { t } = useTranslation();
  const money = (v: number) => formatWhole(v, data.currency);
  const columns = data.scoped.filter((a) => data.categories.some((c) => c.byAccount[a.id]));
  const max = Math.max(...data.categories.flatMap((c) => Object.values(c.byAccount)), 1);
  const head = 'px-2 pb-1 text-xs font-bold text-ink-muted';
  const cell = 'whitespace-nowrap rounded-lg px-2 py-2.5 text-right font-mono text-[13px] tabular-nums';

  if (data.categories.length === 0) return <p className="text-sm text-ink-faint">{t('dashboard.noSpending')}</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-separate border-spacing-[3px]">
        <thead>
          <tr>
            <th scope="col" className={`${head} text-left`}>{t('dashboard.category')}</th>
            {columns.map((a) => (
              <th key={a.id} scope="col" className={`${head} text-right`}>{a.name}</th>
            ))}
            <th scope="col" className={`${head} text-right`}>{t('dashboard.total')}</th>
            <th scope="col" className={`${head} text-right`}>{t('dashboard.vsPrevious')}</th>
          </tr>
        </thead>
        <tbody>
          {data.categories.map((category) => {
            const diff = category.amount - category.previous;
            return (
              <tr key={category.id}>
                <th scope="row" className="whitespace-nowrap px-2 text-left text-[13px] font-bold">{category.name}</th>
                {columns.map((a) => {
                  const value = category.byAccount[a.id] ?? 0;
                  return (
                    <td key={a.id} className={`${cell} ${value ? '' : 'text-ink-faint'}`} style={value ? { background: `rgba(139,92,246,${0.12 + (value / max) * 0.55})` } : undefined}>
                      {value ? money(value) : '—'}
                    </td>
                  );
                })}
                <td className={`${cell} font-bold`}>{money(category.amount)}</td>
                <td className={`${cell} ${Math.abs(diff) < 0.5 ? 'text-ink-faint' : diff > 0 ? 'text-expense' : 'text-income'}`}>
                  {Math.abs(diff) < 0.5 ? '—' : `${diff > 0 ? '▲ +' : '▼ −'}${money(Math.abs(diff))}`}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
