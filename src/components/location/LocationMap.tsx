import { translate } from '../../context/LanguageContext';
import React from 'react';
import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import { STORE_LOCATION } from '../../data/locationData';
import { location } from '../../data/homeData';

export const LocationMap: React.FC = () => (
  <section className="space-y-4 rounded-3xl border border-oat bg-surface p-6 shadow-card sm:p-8" aria-labelledby="map-heading">
    <div className="flex items-center justify-between gap-3">
      <h2 id="map-heading" className="flex items-center gap-2 font-display text-xl font-bold text-primary">
        <Navigation className="h-5 w-5 text-secondary" aria-hidden="true" />
        <span>{translate("Find Us")}</span>
      </h2>
      {location.directionsUrl && (
        <a href={location.directionsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-xs font-bold text-secondary hover:underline">{translate("\n          Directions ")}<ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      )}
    </div>

    <div className="relative flex min-h-72 items-center justify-center overflow-hidden rounded-2xl border border-oat bg-chip p-8 text-center">
      {location.mapEmbedUrl ? (
        <>
          <iframe
            title={translate(`${STORE_LOCATION.name} demo location in Downtown Cairo`)}
            src={location.mapEmbedUrl}
            className="absolute inset-0 h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <span className="absolute left-3 top-3 z-10 rounded-full border border-white/80 bg-surface/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-primary shadow-card sm:left-4 sm:top-4">{translate("\n            Demo location · Downtown Cairo\n          ")}</span>
        </>
      ) : (
        <div className="max-w-sm space-y-3 text-cocoa">
          <MapPin className="mx-auto h-8 w-8 text-secondary" aria-hidden="true" />
          <p className="font-semibold text-primary">
            {translate(STORE_LOCATION.address || 'The shop address and map will appear here once confirmed.')}
          </p>
        </div>
      )}
    </div>
  </section>
);
