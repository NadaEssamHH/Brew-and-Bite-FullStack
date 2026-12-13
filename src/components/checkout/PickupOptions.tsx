import { translate } from '../../context/LanguageContext';
import React from 'react';
import { PickupDetails, PickupType } from '../../types/order';
import { MapPin, Utensils } from 'lucide-react';

interface PickupOptionsProps {
  pickup: PickupDetails;
  onChange: (pickup: PickupDetails) => void;
}

export const PickupOptions: React.FC<PickupOptionsProps> = ({ pickup, onChange }) => {
  const handleTypeSelect = (type: PickupType) => onChange({ ...pickup, type });

  const options: { type: PickupType; title: string; description: string; icon: typeof Utensils }[] = [
    {
      type: 'table',
      title: 'Table Pickup',
      description: 'We will bring your order to your table.',
      icon: Utensils,
    },
    {
      type: 'delivery',
      title: 'Instant Delivery',
      description: 'Add your details and delivery address.',
      icon: MapPin,
    },
  ];

  return (
    <section className="rounded-2xl border border-oat bg-surface p-6 shadow-card sm:p-8" aria-labelledby="fulfillment-heading">
      <div className="mb-5 flex items-center gap-3 border-b border-oat pb-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-chip font-bold text-primary">2</span>
        <h2 id="fulfillment-heading" className="font-display text-xl font-bold text-primary">{translate("\n          How would you like your order?\n        ")}</h2>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="group" aria-label={translate("Fulfillment method")}>
        {options.map(({ type, title, description, icon: Icon }) => {
          const selected = pickup.type === type;
          return (
            <button
              key={type}
              type="button"
              aria-pressed={selected}
              onClick={() => handleTypeSelect(type)}
              className={`flex min-h-24 items-start gap-3 rounded-xl border-2 p-4 text-left transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary ${
                selected
                  ? 'border-secondary bg-chip shadow-card'
                  : 'border-oat bg-surface hover:border-cocoa/50'
              }`}
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${selected ? 'bg-secondary text-white' : 'bg-chip text-cocoa'}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-bold text-primary">{title}</span>
                <span className="mt-1 block text-xs leading-relaxed text-cocoa">{description}</span>
              </span>
            </button>
          );
        })}
      </div>

      {pickup.type === 'table' ? (
        <div className="mt-5 space-y-2 rounded-xl border border-oat bg-chip p-4">
          <label htmlFor="table-number" className="block text-xs font-bold uppercase tracking-wider text-primary">{translate("\n            Table Number ")}<span className="text-error">*</span>
          </label>
          <input
            id="table-number"
            name="tableNumber"
            type="text"
            autoComplete="off"
            required
            value={pickup.tableNumber || ''}
            onChange={event => onChange({ ...pickup, tableNumber: event.target.value })}
            placeholder={translate("Enter the number shown on your table")}
            className="w-full rounded-xl border border-oat bg-surface px-4 py-3 text-sm font-semibold text-primary shadow-card focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
          />
        </div>
      ) : (
        <div className="mt-5 space-y-2 rounded-xl border border-oat bg-chip p-4">
          <label htmlFor="delivery-address" className="block text-xs font-bold uppercase tracking-wider text-primary">{translate("\n            Delivery Address ")}<span className="text-error">*</span>
          </label>
          <div className="relative">
            <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-cocoa" aria-hidden="true" />
            <textarea
              id="delivery-address"
              name="deliveryAddress"
              autoComplete="street-address"
              required
              rows={3}
              value={pickup.address || ''}
              onChange={event => onChange({ ...pickup, address: event.target.value })}
              placeholder={translate("Building, street, area, and any directions")}
              className="w-full rounded-xl border border-oat bg-surface py-3 pl-10 pr-4 text-sm text-primary shadow-card focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
            />
          </div>
        </div>
      )}
    </section>
  );
};
