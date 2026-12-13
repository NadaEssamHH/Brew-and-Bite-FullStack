import { translate } from '../../context/LanguageContext';
import React from 'react';

type FulfillmentDonutProps = {
  table: number;
  delivery: number;
  compact?: boolean;
};

export const FulfillmentDonut: React.FC<FulfillmentDonutProps> = ({ table, delivery, compact = false }) => {
  const total = table + delivery;
  const tableShare = total ? Math.round((table / total) * 100) : 0;
  const size = compact ? 'h-16 w-16' : 'h-28 w-28';
  const innerSize = compact ? 'h-11 w-11' : 'h-20 w-20';
  const chartBackground = total
    ? `conic-gradient(var(--color-secondary) 0% ${tableShare}%, var(--color-oat) ${tableShare}% 100%)`
    : 'var(--color-chip)';

  return (
    <div className={`grid ${size} shrink-0 place-items-center rounded-full`} style={{ background: chartBackground }} role="img" aria-label={translate(`Fulfillment: ${table} table pickups, ${delivery} deliveries`)}>
      <div className={`grid ${innerSize} place-content-center rounded-full bg-surface text-center`}>
        <span className={`${compact ? 'text-sm' : 'text-xl'} font-bold tabular-nums text-primary`}>{total ? `${tableShare}%` : '—'}</span>
        {!compact && <span className="text-[10px] text-cocoa">pickup</span>}
      </div>
    </div>
  );
};
