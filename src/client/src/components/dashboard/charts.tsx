import { useEffect, useRef, useState, type ReactNode } from 'react';
import { formatCompact } from '@/utils/formatters';

const LINE = 'stroke-line';
const AXIS = 'fill-ink-faint text-[11px]';
const VALUE = 'fill-ink text-[11px] font-bold';

// Charts are drawn at the real pixel width, so their labels stay readable on small screens.
const Chart = ({ height, label, minWidth = 0, children }: { height: number; label: string; minWidth?: number; children: (width: number) => ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const drawn = Math.max(width, minWidth);
  return (
    <div ref={ref} className="min-w-0 overflow-x-auto">
      {width > 0 && (
        <svg role="img" aria-label={label} width={drawn} height={height} className="block">
          {children(drawn)}
        </svg>
      )}
    </div>
  );
};

const points = (values: number[], x: (i: number) => number, y: (v: number) => number) =>
  values.map((v, i) => `${x(i)},${y(v)}`).join(' ');

const Grid = ({ ticks, y, left, right }: { ticks: number[]; y: (v: number) => number; left: number; right: number }) => (
  <>
    {ticks.map((tick) => (
      <g key={tick}>
        <line x1={left} x2={right} y1={y(tick)} y2={y(tick)} className={LINE} />
        <text x={left - 8} y={y(tick) + 4} textAnchor="end" className={AXIS}>
          {formatCompact(tick)}
        </text>
      </g>
    ))}
  </>
);

const scale = (values: number[]) => {
  const min = Math.min(0, ...values);
  const max = Math.max(1, ...values);
  const span = max - min;
  return { min, max: max + span * 0.08, ticks: [0, 1, 2, 3].map((i) => min + (span * i) / 3) };
};

export const Sparkline = ({ values, color }: { values: number[]; color: string }) => {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const range = Math.max(...values) - min || 1;
  return (
    <svg aria-hidden="true" width={96} height={30} className="flex-none">
      <polyline
        points={points(values, (i) => 2 + (i * 92) / (values.length - 1), (v) => 26 - ((v - min) / range) * 22)}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
};

interface Series {
  id: string;
  name: string;
  color: string;
  values: number[];
}

export const BalanceHistoryChart = ({ series, net, labels, label, format }: { series: Series[]; net: number[]; labels: string[]; label: string; format: (v: number) => string }) => {
  // Accounts in debt are not stacked; the net line already subtracts them.
  let base = net.map(() => 0);
  const layers = series
    .filter((s) => s.values.some((v) => v > 0))
    .map((s) => {
      const bottom = base;
      const top = bottom.map((v, i) => v + Math.max(s.values[i], 0));
      base = top;
      return { ...s, top, bottom };
    });
  const { min, max, ticks } = scale([...base, ...net]);

  return (
    <Chart height={250} label={label}>
      {(width) => {
        const x = (i: number) => (labels.length === 1 ? width / 2 : 48 + (i * (width - 64)) / (labels.length - 1));
        const y = (v: number) => 220 - ((v - min) / (max - min)) * 208;
        return (
          <>
            <Grid ticks={ticks} y={y} left={48} right={width - 16} />
            {layers.map((s) => (
              <polygon
                key={s.id}
                points={`${points(s.top, x, y)} ${s.bottom.map((v, i) => `${x(i)},${y(v)}`).reverse().join(' ')}`}
                fill={s.color}
                fillOpacity={0.4}
                stroke={s.color}
              >
                <title>{s.name}</title>
              </polygon>
            ))}
            <polyline points={points(net, x, y)} fill="none" className="stroke-ink" strokeWidth={2.5} strokeDasharray="7 4" />
            {net.map((v, i) => (
              <g key={labels[i]}>
                <circle cx={x(i)} cy={y(v)} r={4} className="fill-ink">
                  <title>{`${labels[i]}: ${format(v)}`}</title>
                </circle>
                <text x={x(i)} y={242} textAnchor={i === net.length - 1 ? 'end' : 'middle'} className={AXIS}>
                  {labels[i]}
                </text>
              </g>
            ))}
          </>
        );
      }}
    </Chart>
  );
};

export const Donut = ({ segments, title, total, label }: { segments: { id: string; value: number; color: string }[]; title: string; total: string; label: string }) => {
  const circumference = 2 * Math.PI * 70;
  const whole = segments.reduce((a, s) => a + s.value, 0) || 1;
  let offset = 0;
  return (
    <svg role="img" aria-label={label} viewBox="0 0 180 180" className="mx-auto block w-44">
      {segments.map((s) => {
        const length = (s.value / whole) * circumference;
        const dash = Math.max(length - 2, 1);
        const node = (
          <circle
            key={s.id}
            cx={90}
            cy={90}
            r={70}
            fill="none"
            stroke={s.color}
            strokeWidth={22}
            strokeDasharray={`${dash} ${circumference - dash}`}
            strokeDashoffset={-offset}
            transform="rotate(-90 90 90)"
          />
        );
        offset += length;
        return node;
      })}
      <text x={90} y={84} textAnchor="middle" className="fill-ink-muted text-[11px]">
        {title}
      </text>
      <text x={90} y={104} textAnchor="middle" className="fill-ink text-[15px] font-extrabold">
        {total}
      </text>
    </svg>
  );
};

export interface WaterfallStep {
  key: string;
  label: string;
  value: number;
  kind: 'total' | 'in' | 'out' | 'move';
}

const STEP_FILL = { total: 'fill-accent-bright', in: 'fill-income', out: 'fill-expense', move: 'fill-ink-faint' };

export const Waterfall = ({ steps, label, format }: { steps: WaterfallStep[]; label: string; format: (v: number) => string }) => {
  let running = 0;
  const bars = steps.map((step) => {
    const from = step.kind === 'total' ? 0 : running;
    running = step.kind === 'total' ? step.value : running + step.value;
    return { ...step, low: Math.min(from, running), high: Math.max(from, running) };
  });
  const { min, max } = scale(bars.flatMap((b) => [b.low, b.high]));

  return (
    <Chart height={260} label={label} minWidth={steps.length * 76}>
      {(width) => {
        const slot = width / bars.length;
        const y = (v: number) => 230 - ((v - min) / (max - min)) * 210;
        return (
          <>
            <line x1={0} x2={width} y1={y(0)} y2={y(0)} className={LINE} />
            {bars.map((b, i) => {
              const text = b.kind === 'total' ? format(b.value) : `${b.value > 0 ? '+' : '−'}${format(Math.abs(b.value))}`;
              return (
                <g key={b.key}>
                  <rect x={i * slot + slot * 0.2} y={y(b.high)} width={slot * 0.6} height={Math.max(y(b.low) - y(b.high), 3)} rx={4} className={STEP_FILL[b.kind]}>
                    <title>{`${b.label}: ${text}`}</title>
                  </rect>
                  <text x={i * slot + slot / 2} y={y(b.high) - 7} textAnchor="middle" className={VALUE}>
                    {text}
                  </text>
                  <text x={i * slot + slot / 2} y={250} textAnchor="middle" className="fill-ink-muted text-[11px]">
                    {b.label.length > 11 ? `${b.label.slice(0, 10)}…` : b.label}
                  </text>
                </g>
              );
            })}
          </>
        );
      }}
    </Chart>
  );
};

const running = (values: number[]) => values.reduce<number[]>((out, v) => [...out, (out[out.length - 1] ?? 0) + v], []);

export const PaceChart = ({ current, previous, today, label, format }: { current: number[]; previous: number[]; today: number; label: string; format: (v: number) => string }) => {
  const now = running(current).slice(0, today);
  const before = running(previous);
  const days = Math.max(current.length, previous.length);
  const { max, ticks } = scale([...now, ...before]);
  const last = now[now.length - 1] ?? 0;

  return (
    <Chart height={230} label={label}>
      {(width) => {
        const x = (i: number) => 44 + (i * (width - 56)) / (days - 1);
        const y = (v: number) => 202 - (v / max) * 188;
        return (
          <>
            <Grid ticks={ticks} y={y} left={44} right={width - 12} />
            <polyline points={points(before, x, y)} fill="none" className="stroke-ink-faint" strokeWidth={2} strokeDasharray="6 4" />
            <polyline points={points(now, x, y)} fill="none" className="stroke-accent-bright" strokeWidth={3} />
            <circle cx={x(now.length - 1)} cy={y(last)} r={5} className="fill-accent-bright" />
            <text x={x(now.length - 1)} y={y(last) - 10} textAnchor={now.length > days / 2 ? 'end' : 'start'} className={VALUE}>
              {format(last)}
            </text>
            {[1, 5, 10, 15, 20, 25, days].filter((d, i, all) => d <= days && all.indexOf(d) === i).map((d) => (
              <text key={d} x={x(d - 1)} y={222} textAnchor="middle" className={AXIS}>
                {d}
              </text>
            ))}
          </>
        );
      }}
    </Chart>
  );
};

export const ForecastChart = ({ start, events, days, label, format }: { start: number; events: { day: number; amount: number; balance: number; title: string }[]; days: number; label: string; format: (v: number) => string }) => {
  const { min, max, ticks } = scale([start, ...events.map((e) => e.balance)]);
  const end = events.length ? events[events.length - 1].balance : start;

  return (
    <Chart height={200} label={label}>
      {(width) => {
        const x = (d: number) => 48 + (d * (width - 64)) / days;
        const y = (v: number) => 180 - ((v - min) / (max - min)) * 156;
        let level = start;
        const path = [`${x(0)},${y(start)}`];
        for (const e of events) {
          path.push(`${x(e.day)},${y(level)}`, `${x(e.day)},${y(e.balance)}`);
          level = e.balance;
        }
        path.push(`${x(days)},${y(level)}`);
        return (
          <>
            <Grid ticks={ticks} y={y} left={48} right={width - 16} />
            <polyline points={path.join(' ')} fill="none" className="stroke-accent-soft" strokeWidth={2.5} />
            {events.map((e, i) => (
              <circle key={i} cx={x(e.day)} cy={y(e.balance)} r={5} className={e.amount > 0 ? 'fill-income' : 'fill-expense'}>
                <title>{`${e.title}: ${format(e.amount)}`}</title>
              </circle>
            ))}
            <text x={width - 16} y={y(end) - 8} textAnchor="end" className={VALUE}>
              {format(end)}
            </text>
          </>
        );
      }}
    </Chart>
  );
};
