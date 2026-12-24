import type { Account, RecurringTransaction, Transaction } from '@/types/model.types';

export type Period = 1 | 3 | 6 | 12;

export const ACCOUNT_COLORS = ['#8B5CF6', '#3FB8AF', '#F2B84B', '#FF8FAB', '#60A5FA', '#A3E635', '#FB923C', '#D9D4EA'];
const FORECAST_DAYS = 30;

// Transfers move money between own accounts: they change balances but are neither income nor spending.
export const isTransfer = (tx: Transaction) => tx.category?.name === 'Transfer';
const isIncome = (item: { transactionType?: { name: string } }) => item.transactionType?.name?.toLowerCase() === 'income';
const signed = (tx: Transaction) => (isIncome(tx) ? tx.amount : -tx.amount);
const sum = <T,>(items: T[], value: (item: T) => number) => items.reduce((total, item) => total + value(item), 0);

const monthStart = (now: Date, back: number) => new Date(now.getFullYear(), now.getMonth() - back, 1);

// The same day `back` months ago, clamped to that month's length, at the end of the day.
const sameDayBack = (now: Date, back: number) => {
  const last = new Date(now.getFullYear(), now.getMonth() - back + 1, 0).getDate();
  return new Date(now.getFullYear(), now.getMonth() - back, Math.min(now.getDate(), last), 23, 59, 59, 999);
};

const addMonths = (date: Date, months: number) => {
  const next = new Date(date);
  next.setDate(1);
  next.setMonth(next.getMonth() + months);
  const last = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
  next.setDate(Math.min(date.getDate(), last));
  return next;
};

const nextDate = (date: Date, frequency: RecurringTransaction['frequency']) => {
  if (frequency === 'Weekly' || frequency === 'BiWeekly') {
    const next = new Date(date);
    next.setDate(next.getDate() + (frequency === 'Weekly' ? 7 : 14));
    return next;
  }
  return addMonths(date, { Monthly: 1, Quarterly: 3, SemiAnnually: 6, Annually: 12 }[frequency]);
};

export interface DashboardInput {
  accounts: Account[];
  transactions: Transaction[];
  recurring: RecurringTransaction[];
  preferredCurrency: string;
  accountId: string | null;
  period: Period;
  now: Date;
}

export const buildDashboard = ({ accounts, transactions, recurring, preferredCurrency, accountId, period, now }: DashboardInput) => {
  const selected = accounts.find((a) => a.id === accountId) ?? null;
  const currency = selected ? selected.currency.iso4217Code : preferredCurrency;

  // A single account is shown in its own currency; the overview converts everything to the preferred one.
  const rateOf = (account: Account) => {
    if (selected || account.currency.iso4217Code === preferredCurrency) return 1;
    return account.rateToPreferred ?? null;
  };
  const scoped = selected ? [selected] : accounts.filter((a) => rateOf(a) !== null);
  const excluded = selected ? [] : accounts.filter((a) => rateOf(a) === null);
  const rates = new Map(scoped.map((a) => [a.id, rateOf(a) ?? 1]));
  const colors = new Map(accounts.map((a, i) => [a.id, ACCOUNT_COLORS[i % ACCOUNT_COLORS.length]]));

  const dated = transactions.map((tx) => ({ tx, at: new Date(tx.date ?? 0), account: tx.account?.id ?? tx.accountId ?? '' }));
  const inScope = dated.filter((d) => rates.has(d.account));
  const value = (d: (typeof dated)[number]) => d.tx.amount * (rates.get(d.account) ?? 1);
  const signedValue = (d: (typeof dated)[number]) => signed(d.tx) * (rates.get(d.account) ?? 1);

  const start = monthStart(now, period - 1);
  const previousStart = monthStart(now, 2 * period - 1);
  const previousEnd = sameDayBack(now, period);
  const current = inScope.filter((d) => d.at >= start);
  const previous = inScope.filter((d) => d.at >= previousStart && d.at <= previousEnd);

  const totals = (items: typeof inScope) => {
    const flows = items.filter((d) => !isTransfer(d.tx));
    const income = sum(flows.filter((d) => isIncome(d.tx)), value);
    const expense = sum(flows.filter((d) => !isIncome(d.tx)), value);
    return { income, expense, savingsRate: income > 0 ? (income - expense) / income : null };
  };
  const now_ = totals(current);
  const before = totals(previous);

  const toSelected = selected ? (selected.rateToPreferred ?? (selected.currency.iso4217Code === preferredCurrency ? 1 : null)) : 1;
  const preferredRate = new Map(accounts.map((a) => [a.id, a.currency.iso4217Code === preferredCurrency ? 1 : (a.rateToPreferred ?? null)]));
  const everySpend = dated.filter((d) => d.at >= start && !isTransfer(d.tx) && !isIncome(d.tx) && preferredRate.has(d.account));
  // Unknown (0) when any rate needed for the comparison is missing.
  const overallExpense =
    selected && toSelected && everySpend.every((d) => preferredRate.get(d.account) !== null)
      ? sum(everySpend, (d) => d.tx.amount * preferredRate.get(d.account)!) / toSelected
      : 0;

  const balance = sum(scoped, (a) => a.balance * (rates.get(a.id) ?? 1));
  const startBalance = balance - sum(current, signedValue);
  const transferNet = sum(current.filter((d) => isTransfer(d.tx)), signedValue);

  // ----- month-end balances, rebuilt backwards from today's balance -----
  const historyLength = period === 12 ? 12 : 6;
  const firstActivity = Math.min(
    ...scoped.map((a) => new Date(a.createdAt).getTime()),
    ...inScope.map((d) => d.at.getTime())
  );
  const months = Array.from({ length: historyLength }, (_, i) => monthStart(now, historyLength - 1 - i)).filter(
    (month) => addMonths(month, 1).getTime() > firstActivity
  );
  const balanceAfter = (account: Account, month: Date) => {
    const end = addMonths(month, 1);
    return account.balance - sum(dated.filter((d) => d.account === account.id && d.at >= end), (d) => signed(d.tx));
  };
  const history = scoped.map((a) => ({
    id: a.id,
    name: a.name,
    color: colors.get(a.id)!,
    values: months.map((m) => balanceAfter(a, m) * (rates.get(a.id) ?? 1)),
  }));
  const netHistory = months.map((_, i) => sum(history, (s) => s.values[i]));

  const inMonth = (month: Date) => inScope.filter((d) => d.at >= month && d.at < addMonths(month, 1));
  const monthly = months.map((month) => ({
    ...totals(inMonth(month)),
    transferNet: sum(inMonth(month).filter((d) => isTransfer(d.tx)), signedValue),
  }));

  // ----- per account rows, each in the account's own currency -----
  const accountRows = accounts.map((a) => {
    const own = dated.filter((d) => d.account === a.id && d.at >= start);
    const flows = own.filter((d) => !isTransfer(d.tx));
    return {
      account: a,
      color: colors.get(a.id)!,
      start: a.balance - sum(own, (d) => signed(d.tx)),
      income: sum(flows.filter((d) => isIncome(d.tx)), (d) => d.tx.amount),
      expense: sum(flows.filter((d) => !isIncome(d.tx)), (d) => d.tx.amount),
      transfer: sum(own.filter((d) => isTransfer(d.tx)), (d) => signed(d.tx)),
      spark: months.map((m) => balanceAfter(a, m)),
    };
  });

  // ----- categories -----
  const categoryMap = new Map<string, { id: string; name: string; amount: number; previous: number; byAccount: Record<string, number> }>();
  const collect = (items: typeof inScope, isCurrent: boolean) => {
    for (const d of items) {
      if (isTransfer(d.tx) || isIncome(d.tx)) continue;
      const id = d.tx.category?.id ?? '';
      const row = categoryMap.get(id) ?? { id, name: d.tx.category?.name ?? '', amount: 0, previous: 0, byAccount: {} };
      if (isCurrent) {
        row.amount += value(d);
        row.byAccount[d.account] = (row.byAccount[d.account] ?? 0) + value(d);
      } else {
        row.previous += value(d);
      }
      categoryMap.set(id, row);
    }
  };
  collect(current, true);
  collect(previous, false);
  const categories = [...categoryMap.values()].sort((a, b) => b.amount - a.amount || b.previous - a.previous);

  // ----- daily spending of this and last month -----
  const daily = (back: number) => {
    const from = monthStart(now, back);
    const to = addMonths(from, 1);
    const days = Array.from({ length: new Date(from.getFullYear(), from.getMonth() + 1, 0).getDate() }, () => 0);
    for (const d of inScope) {
      if (d.at >= from && d.at < to && !isTransfer(d.tx) && !isIncome(d.tx)) days[d.at.getDate() - 1] += value(d);
    }
    return days;
  };

  // ----- recurring items expanded over the next 30 days -----
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const horizon = new Date(today);
  horizon.setDate(horizon.getDate() + FORECAST_DAYS);
  const events: { day: number; date: Date; title: string; amount: number }[] = [];
  for (const item of recurring) {
    const rate = rates.get(item.account?.id ?? '');
    if (!item.isActive || !item.nextOccurrence || rate === undefined) continue;
    const end = item.endDate ? new Date(item.endDate) : null;
    for (let date = new Date(item.nextOccurrence); date <= horizon && (!end || date <= end); date = nextDate(date, item.frequency)) {
      if (date < today) continue;
      const day = Math.max(0, Math.round((new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() - today.getTime()) / 86400000));
      events.push({ day, date, title: item.title, amount: (isIncome(item) ? item.amount : -item.amount) * rate });
    }
  }
  events.sort((a, b) => a.date.getTime() - b.date.getTime());
  let running = balance;
  const forecast = events.map((event) => ({ ...event, balance: (running += event.amount) }));

  return {
    selected,
    currency,
    overallExpense,
    scoped,
    excluded,
    colors,
    balance,
    startBalance,
    transferNet,
    current: now_,
    previous: before,
    months,
    history,
    netHistory,
    monthly,
    accountRows,
    categories,
    thisMonthDaily: daily(0),
    lastMonthDaily: daily(1),
    forecast,
    forecastDays: FORECAST_DAYS,
    recent: inScope.filter((d) => d.at <= now).sort((a, b) => b.at.getTime() - a.at.getTime()).slice(0, selected ? 10 : 6).map((d) => d.tx),
  };
};

export type DashboardData = ReturnType<typeof buildDashboard>;
