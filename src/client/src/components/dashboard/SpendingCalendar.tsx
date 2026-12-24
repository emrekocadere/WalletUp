import { formatCompact, formatShortDate, formatWhole, formatNumber } from '@/utils/formatters';
import { getIntlLocale } from '@/i18n/languages';
import i18n from '@/i18n';

interface SpendingCalendarProps {
  days: number[];
  today: Date;
  currency: string;
}

const SHADES = ['bg-surface-raised', 'bg-accent-bright/25', 'bg-accent-bright/45', 'bg-accent-bright/70', 'bg-accent-soft text-app'];

export const SpendingCalendar = ({ days, today, currency }: SpendingCalendarProps) => {
  // Shade by rank among the days with spending, so one rent payment does not flatten all other days.
  const spent = days.filter((v) => v > 0).sort((a, b) => a - b);
  const shade = (v: number) => (v <= 0 ? 0 : 1 + Math.min(3, Math.floor((spent.indexOf(v) / spent.length) * 4)));
  const offset = (new Date(today.getFullYear(), today.getMonth(), 1).getDay() + 6) % 7;
  // 2024-01-01 was a Monday.
  const weekday = new Intl.DateTimeFormat(getIntlLocale(i18n.language), { weekday: 'short' });

  return (
    <div className="grid grid-cols-7 gap-1">
      {Array.from({ length: 7 }, (_, i) => (
        <div key={i} className="text-center text-[11px] text-ink-faint">{weekday.format(new Date(2024, 0, 1 + i))}</div>
      ))}
      {Array.from({ length: offset }, (_, i) => (
        <div key={`gap-${i}`} />
      ))}
      {days.map((value, i) => {
        const future = i + 1 > today.getDate();
        const label = `${formatShortDate(new Date(today.getFullYear(), today.getMonth(), i + 1).toISOString())}: ${formatWhole(value, currency)}`;
        return (
          <div
            key={i}
            title={future ? undefined : label}
            className={`h-11 overflow-hidden rounded-lg px-1.5 py-1 text-[11px] ${future ? 'border border-dashed border-line text-ink-faint' : SHADES[shade(value)]}`}
          >
            <div className="opacity-75">{formatNumber(i + 1)}</div>
            {!future && value > 0 && <div aria-hidden="true" className="font-extrabold">{formatCompact(value)}</div>}
            {!future && <span className="sr-only">{label}</span>}
          </div>
        );
      })}
    </div>
  );
};
