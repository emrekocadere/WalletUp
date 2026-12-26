import { useTranslation } from 'react-i18next';
import { Sparkline } from '@/components/dashboard/charts';
import { formatWhole } from '@/utils/formatters';
import type { DashboardData } from '@/utils/dashboardData';

interface AccountTableProps {
  rows: DashboardData['accountRows'];
  onSelect: (accountId: string) => void;
}

export const AccountTable = ({ rows, onSelect }: AccountTableProps) => {
  const { t } = useTranslation();
  const headers = ['account', 'periodStart', 'income', 'expense', 'transfers', 'balance', 'trend'];
  const cell = 'whitespace-nowrap border-t border-line px-3 py-2 text-right font-mono text-[13px] tabular-nums';

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px]">
        <thead>
          <tr>
            {headers.map((key, i) => (
              <th key={key} scope="col" className={`px-3 pb-2 text-xs font-bold text-ink-muted ${i === 0 ? 'text-left' : 'text-right'}`}>
                {t(`dashboard.${key}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ account, color, start, income, expense, transfer, spark }) => {
            const money = (v: number) => formatWhole(v, account.currency.iso4217Code);
            return (
              <tr key={account.id}>
                <th scope="row" className="border-t border-line px-3 py-1 text-left">
                  <button type="button" onClick={() => onSelect(account.id)} className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap text-sm font-extrabold hover:text-accent-soft">
                    <span aria-hidden="true" className="h-2.5 w-2.5 flex-none rounded-[3px]" style={{ background: color }} />
                    {account.name}
                    {account.isShared && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[11px] font-semibold text-accent-soft">{t('dashboard.shared')}</span>}
                    <span aria-hidden="true" className="text-ink-faint">›</span>
                  </button>
                </th>
                <td className={`${cell} text-ink-muted`}>{money(start)}</td>
                <td className={`${cell} ${income ? 'text-income' : 'text-ink-faint'}`}>{income ? `+${money(income)}` : '—'}</td>
                <td className={`${cell} ${expense ? 'text-expense' : 'text-ink-faint'}`}>{expense ? `−${money(expense)}` : '—'}</td>
                <td className={`${cell} text-ink-muted`}>{transfer ? `${transfer > 0 ? '+' : ''}${money(transfer)}` : '—'}</td>
                <td className={`${cell} text-[15px] font-bold ${account.balance < 0 ? 'text-expense' : ''}`}>{money(account.balance)}</td>
                <td className="border-t border-line px-3 py-2">
                  <div className="flex justify-end">
                    <Sparkline values={spark} color={color} />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
