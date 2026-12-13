import { translate } from '../../context/LanguageContext';
import React from 'react';
import { CustomerInfo as CustomerInfoType, PickupType } from '../../types/order';
import { FileText, Phone, User } from 'lucide-react';

interface CustomerInfoProps {
  info: CustomerInfoType;
  onChange: (info: CustomerInfoType) => void;
  fulfillmentType: PickupType;
}

export const CustomerInfo: React.FC<CustomerInfoProps> = ({ info, onChange, fulfillmentType }) => {
  const needsContactDetails = fulfillmentType === 'delivery';

  return (
    <section className="space-y-5 rounded-2xl border border-oat bg-surface p-6 shadow-card sm:p-8" aria-labelledby="customer-info-heading">
      <div className="flex items-center gap-3 border-b border-oat pb-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-chip font-bold text-primary">1</span>
        <h2 id="customer-info-heading" className="font-display text-xl font-bold text-primary">
          {needsContactDetails ? 'Delivery Contact Details' : 'Customer Contact'}
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {needsContactDetails && (
          <div className="space-y-2">
            <label htmlFor="customer-name" className="block text-xs font-bold uppercase tracking-wider text-cocoa">{translate("\n              Full Name ")}<span className="text-error">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa" aria-hidden="true" />
              <input
                id="customer-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={info.name || ''}
                onChange={event => onChange({ ...info, name: event.target.value })}
                className="w-full rounded-xl border border-oat bg-surface py-3 pl-10 pr-4 text-sm text-primary shadow-card focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
              />
            </div>
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="customer-phone" className="block text-xs font-bold uppercase tracking-wider text-cocoa">{translate("\n            WhatsApp Phone Number ")}<span className="text-error">*</span>
          </label>
          <div className="relative">
            <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa" aria-hidden="true" />
            <input
              id="customer-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              value={info.phone || ''}
              onChange={event => onChange({ ...info, phone: event.target.value })}
              placeholder={translate("e.g. 01012345678 or +201012345678")}
              className="w-full rounded-xl border border-oat bg-surface py-3 pl-10 pr-4 text-sm text-primary shadow-card focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="order-note" className="block text-xs font-bold uppercase tracking-wider text-cocoa">{translate("\n          Order Note ")}<span className="font-medium normal-case tracking-normal">{translate("(Optional)")}</span>
        </label>
        <div className="relative">
          <FileText className="absolute left-3.5 top-3.5 h-4 w-4 text-cocoa" aria-hidden="true" />
          <textarea
            id="order-note"
            name="note"
            value={info.notes || ''}
            onChange={event => onChange({ ...info, notes: event.target.value })}
            placeholder={translate("Dietary requests or delivery instructions")}
            rows={2}
            className="w-full rounded-xl border border-oat bg-surface py-3 pl-10 pr-4 text-sm text-primary shadow-card focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
          />
        </div>
      </div>
    </section>
  );
};
