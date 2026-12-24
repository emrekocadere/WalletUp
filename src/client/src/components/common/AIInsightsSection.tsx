import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AIInsight } from '@/types/ai.types';
import { AIInsightCard } from './AIInsightCard';
import { AIInsightSkeleton } from './AIInsightSkeleton';

interface AIInsightsSectionProps {
  insights: AIInsight[];
  loading?: boolean;
  error?: string | null;
  emptyMessage?: string;
}

export const AIInsightsSection = ({
  insights,
  loading = false,
  error = null,
  emptyMessage
}: AIInsightsSectionProps) => {
  const { t } = useTranslation();
  const [showDetails, setShowDetails] = useState(false);

  if (loading) {
    return <AIInsightSkeleton />;
  }

  if (error) {
    return (
      <div className="rounded-xl border border-accent/30 bg-accent/10 p-4 text-sm text-accent-soft">
        {error}
      </div>
    );
  }

  if (!insights || insights.length === 0) {
    return (
      <div className="rounded-xl border border-line bg-surface p-4 text-sm text-ink-muted">
        {emptyMessage ?? t('common.aiInsightsUnavailable')}
      </div>
    );
  }

  const [summaryInsight, ...detailInsights] = insights;

  return (
    <div className="space-y-3">
      <AIInsightCard
        key={summaryInsight.id}
        title={summaryInsight.title}
        summary={summaryInsight.summary}
        fullContent={summaryInsight.fullContent}
        icon={summaryInsight.icon}
        showToggle={false}
      />

      {detailInsights.length > 0 && (
        <button
          type="button"
          onClick={() => setShowDetails((prev) => !prev)}
          className="flex items-center gap-2 text-xs font-medium text-accent-soft hover:text-ink transition-colors"
        >
          <span>{showDetails ? t('common.hideDetails') : t('common.showMore')}</span>
          <svg
            className={`w-4 h-4 transition-transform ${showDetails ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      )}

      {showDetails &&
        detailInsights.map((insight) => (
          <AIInsightCard
            key={insight.id}
            title={insight.title}
            summary={insight.summary}
            fullContent={insight.fullContent}
            icon={insight.icon}
            showToggle={false}
          />
        ))}
    </div>
  );
};
