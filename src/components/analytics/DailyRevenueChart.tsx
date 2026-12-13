import { translate } from '../../context/LanguageContext';
import React from 'react';
import { BarChart3 } from 'lucide-react';
import { formatCurrency } from '../../lib/whatsapp';

type DailyRevenuePoint = { date: string; revenue: number };

const formatDay = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString(undefined, {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

export const DailyRevenueChart: React.FC<{ points: DailyRevenuePoint[] }> = ({ points }) => {
  const maxRevenue = Math.max(1, ...points.map(point => point.revenue));
  const chartWidth = 840;
  const chartHeight = 220;
  const left = 12;
  const right = chartWidth - 12;
  const top = 12;
  const bottom = chartHeight - 12;
  const plotWidth = right - left;
  const plotHeight = bottom - top;
  const coordinates = points.map((point, index) => ({
    ...point,
    x: left + (index / Math.max(1, points.length - 1)) * plotWidth,
    y: bottom - (point.revenue / maxRevenue) * plotHeight,
  }));
  const linePath = coordinates.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
  const areaPath = coordinates.length
    ? `${linePath} L ${coordinates[coordinates.length - 1].x} ${bottom} L ${coordinates[0].x} ${bottom} Z`
    : '';
  const dateLabelIndexes = [...new Set([0, Math.floor((points.length - 1) / 2), points.length - 1])]
    .filter(index => index >= 0);

  return (
    <article className="rounded-2xl border border-oat bg-surface p-5 shadow-card sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BarChart3 className="h-5 w-5 text-secondary" />
          <div>
            <h2 className="font-display text-xl font-bold text-primary">{translate("Daily revenue")}</h2>
            <p className="text-xs text-cocoa">{translate("Paid, non-cancelled orders")}</p>
          </div>
        </div>
        {points.length > 0 && <span className="rounded-full bg-chip px-3 py-1 text-xs font-semibold tabular-nums text-primary">{translate('Peak')} {formatCurrency(maxRevenue)}</span>}
      </div>

      {points.length ? (
        <>
          <div className="mt-6 flex gap-3" role="img" aria-label={translate(`Daily paid revenue chart, ${points.length} days`)}>
            <div className="flex h-44 shrink-0 flex-col justify-between pb-5 text-[10px] tabular-nums text-cocoa">
              <span>{formatCurrency(maxRevenue)}</span>
              <span>{formatCurrency(maxRevenue / 2)}</span>
              <span>{formatCurrency(0)}</span>
            </div>
            <div className="min-w-0 flex-1">
              <svg className="h-44 w-full overflow-visible" viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="none" aria-hidden="true">
                {[top, top + plotHeight / 2, bottom].map(y => <line key={y} x1={left} x2={right} y1={y} y2={y} stroke="var(--color-oat)" strokeDasharray="4 6" strokeWidth="1" />)}
                {areaPath && <path d={areaPath} fill="var(--color-secondary)" fillOpacity="0.1" />}
                {linePath && <path d={linePath} fill="none" stroke="var(--color-secondary)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" />}
                {coordinates.map(point => <circle key={point.date} cx={point.x} cy={point.y} r="4" fill="var(--color-surface)" stroke="var(--color-secondary)" strokeWidth="3"><title>{`${formatDay(point.date)}: ${formatCurrency(point.revenue)}`}</title></circle>)}
              </svg>
              <div className="flex justify-between gap-2 text-[10px] text-cocoa">
                {dateLabelIndexes.map(index => <span key={points[index].date}>{formatDay(points[index].date)}</span>)}
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-oat pt-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-cocoa">{translate("Daily totals")}</p>
            <div className="max-h-56 space-y-2 overflow-y-auto pr-2">
              {points.map(point => <div key={point.date} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-3 text-xs">
                <span className="text-cocoa">{formatDay(point.date)}</span>
                <div className="h-2.5 overflow-hidden rounded-full bg-chip"><div className="h-full rounded-full bg-secondary" style={{ width: `${Math.max(point.revenue ? 2 : 0, point.revenue / maxRevenue * 100)}%` }} /></div>
                <span className="w-24 text-right font-semibold tabular-nums text-primary">{formatCurrency(point.revenue)}</span>
              </div>)}
            </div>
          </div>
        </>
      ) : <p className="py-8 text-center text-sm text-cocoa">{translate("No recorded orders in this period.")}</p>}
    </article>
  );
};
