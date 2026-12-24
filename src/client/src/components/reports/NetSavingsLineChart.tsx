import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { useTranslation } from 'react-i18next';
import { formatNumber, getMonthNames } from '@/utils/formatters';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

interface Props {
  netData: number[];
  currency: string;
}

export const NetSavingsLineChart = ({ netData, currency }: Props) => {
  const { t } = useTranslation('reports');
  const MONTHS = getMonthNames('short');
  const data = {
    labels: MONTHS,
    datasets: [
      {
        label: t('netSavingsChart.label'),
        data: netData,
        fill: true,
        backgroundColor: 'rgba(139, 92, 246, 0.12)',
        borderColor: 'rgba(139, 92, 246, 0.9)',
        pointBackgroundColor: netData.map(v => (v >= 0 ? '#8B5CF6' : '#FF9486')),
        pointBorderColor: '#17151F',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        tension: 0.4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#B3AEC6',
          font: { size: 12 },
          boxWidth: 14,
          padding: 16,
        },
      },
      tooltip: {
        callbacks: {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          label: (ctx: any) => {
            const val: number = ctx.parsed.y ?? 0;
            const sign = val >= 0 ? '+' : '';
            return ` ${t('netSavingsChart.tooltipPrefix')}: ${sign}${currency}${formatNumber(val, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
          },
        },
      },
    },
    scales: {
      x: {
        ticks: { color: '#B3AEC6', font: { size: 11 } },
        grid: { color: 'rgba(43, 39, 57, 0.4)' },
        border: { color: 'rgba(43, 39, 57, 0.6)' },
      },
      y: {
        ticks: {
          color: '#B3AEC6',
          font: { size: 11 },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          callback: (value: any) => {
            const num = Number(value);
            const sign = num >= 0 ? '+' : '';
            return `${sign}${currency}${formatNumber(num)}`;
          },
        },
        grid: { color: 'rgba(43, 39, 57, 0.4)' },
        border: { color: 'rgba(43, 39, 57, 0.6)' },
      },
    },
  };

  return <Line data={data} options={options} />;
};
