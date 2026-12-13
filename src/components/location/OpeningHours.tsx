import { translate } from '../../context/LanguageContext';
import React from 'react';
import { Clock } from 'lucide-react';
import { STORE_LOCATION } from '../../data/locationData';

export const OpeningHours: React.FC = () => (
  <section className="space-y-6 rounded-3xl border border-oat/20 bg-primary p-8 text-oat shadow-raised" aria-labelledby="opening-hours-heading">
    <div className="flex items-center gap-3 border-b border-oat/20 pb-4">
      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary/20 text-blush">
        <Clock className="h-5 w-5" aria-hidden="true" />
      </span>
      <h2 id="opening-hours-heading" className="font-display text-xl font-bold text-white">{translate("\n        Opening Hours\n      ")}</h2>
    </div>

    <div className="space-y-3">
      {STORE_LOCATION.openingHours.map(item => (
        <div key={translate(item.days)} className="flex items-center justify-between gap-4 border-b border-oat/20 py-2 text-sm last:border-0">
          <span className="font-semibold text-oat">{translate(item.days)}</span>
          <span className="font-sans font-bold tabular-nums text-blush">{item.hours}</span>
        </div>
      ))}
    </div>
  </section>
);
