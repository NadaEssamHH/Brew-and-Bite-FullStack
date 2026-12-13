import { translate } from '../../context/LanguageContext';
import React from 'react';
import { ExternalLink, Mail, MapPin, MessageSquare, Phone } from 'lucide-react';
import { STORE_LOCATION } from '../../data/locationData';
import { getWhatsAppNumber } from '../../lib/whatsapp';

export const LocationInfo: React.FC = () => {
  const whatsappNumber = getWhatsAppNumber();
  const hasContactDetails = Boolean(STORE_LOCATION.address || STORE_LOCATION.phone || STORE_LOCATION.email);

  return (
    <section className="space-y-6 rounded-3xl border border-oat bg-surface p-8 shadow-card" aria-labelledby="location-info-heading">
      <div className="flex items-center gap-3 border-b border-oat pb-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-chip text-secondary">
          <MapPin className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="location-info-heading" className="font-display text-2xl font-bold text-primary">
            {STORE_LOCATION.name}
          </h2>
          <span className="text-xs font-semibold uppercase tracking-wider text-cocoa">Cafe &amp; Bakery</span>
        </div>
      </div>

      <div className="space-y-4 text-sm text-primary">
        {STORE_LOCATION.address && (
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />
            <div><span className="block font-bold">{translate("Address")}</span><p className="text-cocoa">{translate(STORE_LOCATION.address)}</p></div>
          </div>
        )}
        {STORE_LOCATION.phone && (
          <div className="flex items-center gap-3">
            <Phone className="h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />
            <div><span className="block font-bold">{translate("Phone")}</span><a href={`tel:${STORE_LOCATION.phone}`} className="font-semibold text-secondary hover:underline">{STORE_LOCATION.phone}</a></div>
          </div>
        )}
        {STORE_LOCATION.email && (
          <div className="flex items-center gap-3">
            <Mail className="h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />
            <div><span className="block font-bold">{translate("Email")}</span><a href={`mailto:${STORE_LOCATION.email}`} className="font-semibold text-secondary hover:underline">{STORE_LOCATION.email}</a></div>
          </div>
        )}
        {!hasContactDetails && (
          <p className="rounded-xl border border-oat bg-chip px-4 py-3 text-sm text-cocoa">{translate("\n            Location and contact details are being confirmed.\n          ")}</p>
        )}
      </div>

      {(STORE_LOCATION.googleMapsUrl || whatsappNumber) && (
        <div className="flex flex-wrap gap-3 border-t border-oat pt-4">
          {STORE_LOCATION.googleMapsUrl && (
            <a href={STORE_LOCATION.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-secondary px-5 py-2.5 text-xs font-bold text-white shadow-card transition-colors hover:bg-secondary-hover">
              <span>{translate("Open in Maps")}</span><ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
          {whatsappNumber && (
            <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-oat bg-chip px-5 py-2.5 text-xs font-bold text-primary transition-colors hover:border-secondary">
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" /><span>{translate("Chat on WhatsApp")}</span>
            </a>
          )}
        </div>
      )}
    </section>
  );
};
