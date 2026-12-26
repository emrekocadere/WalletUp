import { useState, useEffect, useMemo, type ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { RootState } from '@/store/store';
import { Header } from '@/components/common/Header';
import { Footer } from '@/components/common/Footer';
import { PageLoader } from '@/components/common/PageLoader';
import { Icon, ICONS } from '@/components/common/Icon';
import { AIInsightsSection } from '@/components/common/AIInsightsSection';
import { RecentTransactionsPanel } from '@/components/dashboard/RecentTransactionsPanel';
import { SpendingByCategoryPanel } from '@/components/dashboard/SpendingByCategoryPanel';
import { AccountTable } from '@/components/dashboard/AccountTable';
import { InvitationsBanner } from '@/components/accounts/InvitationsBanner';
import { CategoryMatrix } from '@/components/dashboard/CategoryMatrix';
import { SpendingCalendar } from '@/components/dashboard/SpendingCalendar';
import { BalanceHistoryChart, Donut, ForecastChart, PaceChart, Sparkline, Waterfall, type WaterfallStep } from '@/components/dashboard/charts';
import { accountsApi, type AccountsResponse } from '@/api/endpoints/accounts.api';
import { transactionsApi } from '@/api/endpoints/transactions.api';
import { recurringTransactionsApi } from '@/api/endpoints/recurringTransactions.api';
import { authService } from '@/services/auth.service';
import { useAIInsights } from '@/hooks/useAIInsights';
import { buildDashboard, type DashboardData, type Period } from '@/utils/dashboardData';
import { formatNumber, formatShortDate, formatWhole, getMonthNames } from '@/utils/formatters';
import type { RecurringTransaction, Transaction } from '@/types/model.types';

const PERIODS: Period[] = [1, 3, 6, 12];
const MAX_TRANSACTIONS = 10000;
const WATERFALL_CATEGORIES = 5;

interface Loaded {
  accounts: AccountsResponse;
  transactions: Transaction[];
  truncated: boolean;
  recurring: RecurringTransaction[];
}

const Card = ({ title, subtitle, className = '', children }: { title: string; subtitle?: string; className?: string; children: ReactNode }) => (
  <section className={`min-w-0 rounded-2xl border border-line bg-surface p-5 ${className}`}>
    <h2 className="text-base font-bold">{title}</h2>
    {subtitle && <p className="mt-0.5 text-xs text-ink-faint">{subtitle}</p>}
    <div className="mt-4">{children}</div>
  </section>
);

const Kpi = ({ title, value, tone = '', note, spark, color }: { title: string; value: string; tone?: string; note: string; spark: number[]; color: string }) => (
  <div className="min-w-0 rounded-2xl border border-line bg-surface p-4">
    <p className="text-[13px] font-semibold text-ink-muted">{title}</p>
    <div className="mt-2 flex items-end justify-between gap-2">
      <p className={`min-w-0 break-words font-mono text-lg sm:text-2xl font-semibold tabular-nums ${tone}`}>{value}</p>
      <span className="hidden sm:block">
        <Sparkline values={spark} color={color} />
      </span>
    </div>
    <p className="mt-1.5 text-xs text-ink-faint">{note}</p>
  </div>
);

export const DashboardPage = () => {
  const { t } = useTranslation();
  const { accessToken } = useSelector((state: RootState) => state.auth);
  const [params, setParams] = useSearchParams();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const userName = accessToken ? authService.getUserNameFromToken(accessToken) : null;

  const { insights, loading: insightsLoading, error: insightsError } = useAIInsights({
    pageType: 'dashboard',
    taskName: 'monthly_report',
  });

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setFailed(false);
      const now = new Date();
      // The longest period (12 months) is compared with the 12 months before it.
      const from = new Date(now.getFullYear(), now.getMonth() - 23, 1);
      try {
        const [accounts, page, recurring] = await Promise.all([
          accountsApi.getAll(),
          transactionsApi.getAll({ startDate: from.toISOString(), page: 1, pageSize: MAX_TRANSACTIONS }),
          // The forecast is secondary: without it the rest of the dashboard still works.
          recurringTransactionsApi.getAll().catch((err) => {
            console.error('Failed to fetch recurring transactions:', err);
            return [] as RecurringTransaction[];
          }),
        ]);
        if (!cancelled) setLoaded({ accounts, transactions: page.items, truncated: page.totalCount > page.items.length, recurring });
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
        if (!cancelled) setFailed(true);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [accessToken, attempt]);

  const period = PERIODS.find((p) => String(p) === params.get('period')) ?? 1;
  const accountId = params.get('account');

  const data = useMemo(() => {
    if (!loaded) return null;
    const byId = new Map(loaded.accounts.accounts.map((a) => [a.id, a]));
    // The transaction list sends accounts without their currency; take the full account instead.
    const transactions = loaded.transactions.map((tx) => ({ ...tx, account: byId.get(tx.account?.id ?? '') ?? tx.account }));
    return buildDashboard({
      accounts: loaded.accounts.accounts,
      transactions,
      recurring: loaded.recurring,
      preferredCurrency: loaded.accounts.preferredCurrency,
      accountId,
      period,
      now: new Date(),
    });
  }, [loaded, accountId, period]);

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  if (!data && !failed) return <PageLoader message={t('dashboard.loading')} />;

  return (
    <div className="min-h-screen bg-app">
      <Header />
      <main className="lg:ml-64">
        <div className="max-w-7xl mx-auto space-y-4 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {t('dashboard.welcomeBack', { name: userName || t('dashboard.defaultUser') })}
              </h1>
              <p className="mt-1 text-sm text-ink-muted">{t('dashboard.subtitle')}</p>
            </div>
            <Link to="/transactions?add=1" className="hidden lg:inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-accent px-4 text-sm font-bold text-white transition hover:brightness-110">
              <Icon path={ICONS.plus} size={16} />
              {t('nav.addTransaction')}
            </Link>
          </div>

          <InvitationsBanner onAccepted={() => setAttempt((n) => n + 1)} />

          {failed || !data || !loaded ? (
            <div role="alert" className="rounded-2xl border border-line bg-surface p-8 text-center">
              <p className="text-ink-muted">{t('dashboard.loadFailed')}</p>
              <button type="button" onClick={() => setAttempt((n) => n + 1)} className="mt-4 min-h-[44px] rounded-[10px] bg-accent px-5 text-sm font-bold text-white">
                {t('dashboard.retry')}
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div role="group" aria-label={t('dashboard.account')} className="flex flex-wrap gap-2">
                  {[null, ...loaded.accounts.accounts].map((account) => {
                    const active = (data.selected?.id ?? null) === (account?.id ?? null);
                    return (
                      <button
                        key={account?.id ?? 'all'}
                        type="button"
                        aria-pressed={active}
                        onClick={() => update('account', account?.id ?? null)}
                        className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 text-sm font-bold ${active ? 'border-accent-bright bg-accent/20' : 'border-line bg-surface hover:bg-surface-raised'}`}
                      >
                        {account && <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: data.colors.get(account.id) }} />}
                        {account?.name ?? t('dashboard.allAccounts')}
                      </button>
                    );
                  })}
                </div>
                <div role="group" aria-label={t('dashboard.period')} className="flex gap-1 rounded-xl border border-line bg-surface p-1">
                  {PERIODS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      aria-pressed={p === period}
                      onClick={() => update('period', p === 1 ? null : String(p))}
                      className={`min-h-[36px] rounded-[9px] px-3 text-[13px] font-bold ${p === period ? 'bg-accent text-white' : 'text-ink-muted hover:text-ink'}`}
                    >
                      {t(`dashboard.period${p}`)}
                    </button>
                  ))}
                </div>
              </div>

              {data.excluded.length > 0 && (
                <p role="status" className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-400">
                  {t('dashboard.excludedAccounts', { names: data.excluded.map((a) => a.name).join(', ') })}
                </p>
              )}
              {loaded.truncated && (
                <p role="status" className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-400">
                  {t('dashboard.truncated', { count: MAX_TRANSACTIONS })}
                </p>
              )}

              <DashboardBody data={data} period={period} onSelect={(id) => update('account', id)} />

              <AIInsightsSection insights={insights} loading={insightsLoading} error={insightsError} emptyMessage={t('dashboard.aiInsightsEmpty')} />

              <section className="rounded-2xl border border-line bg-surface p-5">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <h2 className="text-base font-bold">{t('dashboard.recentTransactions')}</h2>
                  <Link to="/transactions" className="inline-flex min-h-[44px] items-center text-sm font-bold text-accent-soft hover:text-ink">
                    {t('dashboard.viewAll')}
                  </Link>
                </div>
                <RecentTransactionsPanel transactions={data.recent} currency={data.currency} />
              </section>
            </>
          )}
        </div>
        <Footer />
      </main>
    </div>
  );
};

const DashboardBody = ({ data, period, onSelect }: { data: DashboardData; period: Period; onSelect: (accountId: string) => void }) => {
  const { t } = useTranslation();
  const now = new Date();
  const monthNames = getMonthNames('short');
  const labels = data.months.map((m) => monthNames[m.getMonth()]);
  const money = (v: number) => formatWhole(v, data.currency);
  const percent = (v: number) => formatNumber(v, { style: 'percent', maximumFractionDigits: 0 });
  const { current, previous, selected } = data;

  const change = (value: number, before: number) =>
    before > 0 && value !== before
      ? `${value >= before ? '▲' : '▼'} ${percent(Math.abs(value - before) / before)} · ${t('dashboard.previous', { value: money(before) })}`
      : before > 0
        ? t('dashboard.previous', { value: money(before) })
        : t('dashboard.noPrevious');

  const top = data.categories.filter((c) => c.amount > 0);
  const rest = top.slice(WATERFALL_CATEGORIES).reduce((a, c) => a + c.amount, 0);
  const steps: WaterfallStep[] = [
    { key: 'start', label: t('dashboard.periodStart'), value: data.startBalance, kind: 'total' },
    { key: 'income', label: t('dashboard.income'), value: current.income, kind: 'in' },
    ...top.slice(0, WATERFALL_CATEGORIES).map((c): WaterfallStep => ({ key: c.id, label: c.name, value: -c.amount, kind: 'out' })),
    ...(rest > 0 ? [{ key: 'rest', label: t('dashboard.other'), value: -rest, kind: 'out' } as WaterfallStep] : []),
    ...(Math.abs(data.transferNet) >= 0.5 ? [{ key: 'transfers', label: t('dashboard.transfers'), value: data.transferNet, kind: 'move' } as WaterfallStep] : []),
    { key: 'end', label: t('dashboard.today'), value: data.balance, kind: 'total' },
  ];

  // Today's balances, converted: the last month-end of the history.
  const assets = data.history.map((s) => ({ ...s, value: s.values[s.values.length - 1] ?? 0 }));
  const owned = assets.filter((a) => a.value > 0).sort((a, b) => b.value - a.value);
  const debts = assets.filter((a) => a.value < 0);
  const totalOwned = owned.reduce((a, s) => a + s.value, 0);

  // ----- short findings from the numbers -----
  const alerts: { key: string; tone: string; title: string; text: string }[] = [];
  const debtNow = data.accountRows.filter((r) => data.scoped.some((a) => a.id === r.account.id) && r.account.balance < 0);
  for (const row of debtNow.filter((r) => r.account.balance < r.start)) {
    const own = (v: number) => formatWhole(Math.abs(v), row.account.currency.iso4217Code);
    alerts.push({ key: `debt-${row.account.id}`, tone: 'text-expense', title: t('dashboard.debtGrew', { name: row.account.name }), text: `${own(Math.min(row.start, 0))} → ${own(row.account.balance)}` });
  }
  const moves = data.categories.filter((c) => c.previous > 0).map((c) => ({ ...c, diff: c.amount - c.previous }));
  const up = [...moves].sort((a, b) => b.diff - a.diff)[0];
  const down = [...moves].sort((a, b) => a.diff - b.diff)[0];
  if (up && up.diff > 0) alerts.push({ key: 'up', tone: 'text-expense', title: t('dashboard.categoryUp', { name: up.name }), text: `+${money(up.diff)}` });
  if (down && down.diff < 0) alerts.push({ key: 'down', tone: 'text-income', title: t('dashboard.categoryDown', { name: down.name }), text: `−${money(-down.diff)}` });
  const lowest = [...data.forecast].sort((a, b) => a.balance - b.balance)[0];
  if (lowest)
    alerts.push({
      key: 'lowest',
      tone: lowest.balance < 0 ? 'text-expense' : 'text-accent-soft',
      title: lowest.balance < 0 ? t('dashboard.balanceWillGoNegative') : t('dashboard.lowestBalance'),
      text: `${formatShortDate(lowest.date.toISOString())} · ${money(lowest.balance)}`,
    });

  const spentCategories = data.categories.filter((c) => c.amount > 0);

  return (
    <>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <Kpi title={selected ? t('dashboard.balance') : t('dashboard.netWorth')} value={money(data.balance)} note={t('dashboard.sincePeriodStart', { value: `${data.balance >= data.startBalance ? '+' : '−'}${money(Math.abs(data.balance - data.startBalance))}` })} spark={data.netHistory} color="#BBA6FF" />
        <Kpi title={t('dashboard.income')} value={money(current.income)} tone="text-income" note={change(current.income, previous.income)} spark={data.monthly.map((m) => m.income)} color="#5BD9A0" />
        <Kpi
          title={t('dashboard.expense')}
          value={money(current.expense)}
          tone="text-expense"
          note={selected && data.overallExpense > 0 ? t('dashboard.shareOfSpending', { value: percent(current.expense / data.overallExpense) }) : change(current.expense, previous.expense)}
          spark={data.monthly.map((m) => m.expense)}
          color="#FF9486"
        />
        {selected ? (
          <Kpi title={t('dashboard.netTransfers')} value={`${data.transferNet > 0 ? '+' : ''}${money(data.transferNet)}`} note={t('dashboard.netTransfersHint')} spark={data.monthly.map((m) => m.transferNet)} color="#8C86A3" />
        ) : (
          <Kpi title={t('dashboard.savingsRate')} value={current.savingsRate === null ? '—' : percent(current.savingsRate)} note={previous.savingsRate === null ? t('dashboard.noPrevious') : t('dashboard.previous', { value: percent(previous.savingsRate) })} spark={data.monthly.map((m) => m.savingsRate ?? 0)} color="#BBA6FF" />
        )}
      </div>

      <div className={`grid grid-cols-1 gap-4 ${selected ? '' : 'xl:grid-cols-3'}`}>
        <Card title={t('dashboard.balanceHistory')} subtitle={t('dashboard.balanceHistoryHint')} className="xl:col-span-2">
          <BalanceHistoryChart series={data.history} net={data.netHistory} labels={labels} label={t('dashboard.balanceHistory')} format={money} />
          {!selected && (
            <ul className="mt-2 flex flex-wrap gap-4">
              {data.history.filter((s) => s.values.some((v) => v > 0)).map((s) => (
                <li key={s.id} className="flex items-center gap-2 text-xs text-ink-muted">
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-[3px]" style={{ background: s.color }} />
                  {s.name}
                </li>
              ))}
            </ul>
          )}
        </Card>
        {!selected && (
          <Card title={t('dashboard.whereIsMoney')}>
            <Donut segments={owned} title={t('dashboard.assets')} total={money(totalOwned)} label={t('dashboard.whereIsMoney')} />
            <ul className="mt-3">
              {[...owned, ...debts].map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 border-t border-line py-2 text-[13px]">
                  <span className="flex min-w-0 items-center gap-2">
                    <span aria-hidden="true" className="h-2.5 w-2.5 flex-none rounded-[3px]" style={{ background: a.color }} />
                    <span className="truncate">{a.name}</span>
                  </span>
                  <span className={`whitespace-nowrap font-mono tabular-nums ${a.value < 0 ? 'text-expense' : ''}`}>
                    {money(a.value)}
                    {a.value > 0 && <span className="ml-2 text-ink-faint">{percent(a.value / totalOwned)}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>

      {!selected && (
        <Card title={t('dashboard.accountComparison')} subtitle={t('dashboard.accountComparisonHint')}>
          <AccountTable rows={data.accountRows} onSelect={onSelect} />
        </Card>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <Card title={t('dashboard.moneyFlow')} subtitle={t('dashboard.moneyFlowHint')} className="xl:col-span-2">
          <Waterfall steps={steps} label={t('dashboard.moneyFlow')} format={money} />
        </Card>
        <Card title={t('dashboard.spendingPace')} subtitle={t('dashboard.spendingPaceHint')}>
          <PaceChart current={data.thisMonthDaily} previous={data.lastMonthDaily} today={now.getDate()} label={t('dashboard.spendingPace')} format={money} />
          <div className="mt-2 flex gap-4 text-xs text-ink-muted">
            <span className="flex items-center gap-2"><span aria-hidden="true" className="w-4 border-t-[3px] border-accent-bright" />{monthNames[now.getMonth()]}</span>
            <span className="flex items-center gap-2"><span aria-hidden="true" className="w-4 border-t-2 border-dashed border-ink-faint" />{monthNames[(now.getMonth() + 11) % 12]}</span>
          </div>
        </Card>
        <Card title={t('dashboard.spendingCalendar')} subtitle={t('dashboard.spendingCalendarHint')}>
          <SpendingCalendar days={data.thisMonthDaily} today={now} currency={data.currency} />
        </Card>
        {selected && (
          <div className="min-w-0 xl:col-span-2">
            <SpendingByCategoryPanel
              currency={data.currency}
              categories={spentCategories.map((c) => ({ categoryId: c.id, categoryName: c.name, amount: c.amount, percentage: (c.amount / current.expense) * 100 }))}
            />
          </div>
        )}
      </div>

      {!selected && (
        <Card title={t('dashboard.categoryByAccount')} subtitle={t(period === 1 ? 'dashboard.comparedToLastMonth' : 'dashboard.comparedToPreviousPeriod')}>
          <CategoryMatrix data={data} />
        </Card>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card title={t('dashboard.forecast')} subtitle={t('dashboard.forecastHint')} className="xl:col-span-2">
          {data.forecast.length === 0 ? (
            <p className="text-sm text-ink-faint">{t('dashboard.noForecast')}</p>
          ) : (
            <>
              <ForecastChart start={data.balance} events={data.forecast} days={data.forecastDays} label={t('dashboard.forecast')} format={money} />
              <ul className="mt-2">
                {data.forecast.map((e, i) => (
                  <li key={i} className="flex items-center gap-3 border-t border-line py-2 text-[13px]">
                    <span className="w-16 flex-none text-ink-muted">{formatShortDate(e.date.toISOString())}</span>
                    <span className="min-w-0 flex-1 truncate font-bold">{e.title}</span>
                    <span className={`whitespace-nowrap font-mono tabular-nums ${e.amount > 0 ? 'text-income' : ''}`}>
                      {e.amount > 0 ? '+' : '−'}
                      {money(Math.abs(e.amount))}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
        <Card title={t('dashboard.watchOut')}>
          {alerts.length === 0 ? (
            <p className="text-sm text-ink-faint">{t('dashboard.nothingToWatch')}</p>
          ) : (
            <ul>
              {alerts.map((a) => (
                <li key={a.key} className="border-t border-line py-2.5 text-[13px]">
                  <p className={`font-bold ${a.tone}`}>{a.title}</p>
                  <p className="text-ink-muted">{a.text}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
};
