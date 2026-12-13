import { translate } from '../../context/LanguageContext';
import React from 'react';
import { CartItem } from '../../types/cart';
import { formatCurrency } from '../../lib/whatsapp';

interface CheckoutSummaryProps {
  items: CartItem[];
  subtotal: number;
  totalAmount: number;
  isSubmitting: boolean;
}

export const CheckoutSummary: React.FC<CheckoutSummaryProps> = ({
  items,
  subtotal,
  totalAmount,
  isSubmitting,
}) => {
  return (
    <div className="bg-surface rounded-2xl p-6 sm:p-8 space-y-6 shadow-card border border-oat sticky top-24">
      <h3 className="text-xl font-bold font-display text-primary border-b border-oat pb-4">{translate("\n        Order Review\n      ")}</h3>

      {/* Mini Item List */}
      <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
        {items.map(item => (
          <div key={item.cartItemId} className="flex justify-between items-start text-xs border-b border-oat/60 pb-2">
            <div>
              <span className="font-bold text-secondary">{item.quantity}× </span>
              <span className="font-semibold text-primary">{translate(item.product.name)}</span>
              <span className="block text-[11px] text-cocoa">
                {[
                  item.selectedOptions.size?.name && translate(item.selectedOptions.size.name),
                  item.selectedOptions.milk?.name && translate(item.selectedOptions.milk.name),
                  item.selectedOptions.sugar?.name && translate(item.selectedOptions.sugar.name),
                  ...(item.selectedOptions.extras?.map(extra => translate(extra.name)) || []),
                ].filter(Boolean).join(', ') || 'Standard'}
              </span>
            </div>
            <span className="font-sans tabular-nums text-primary font-semibold">
              {formatCurrency(item.totalPrice)}
            </span>
          </div>
        ))}
      </div>

      {/* Price breakdown */}
      <div className="space-y-2 text-xs pt-2 border-t border-oat">
        <div className="flex justify-between text-cocoa">
          <span>{translate("Subtotal")}</span>
          <span className="font-sans tabular-nums font-semibold text-primary">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between text-base font-bold text-primary pt-2 border-t border-oat">
          <span>{translate("Total Amount")}</span>
          <span className="font-sans tabular-nums text-secondary text-2xl font-bold">{formatCurrency(totalAmount)}</span>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-cocoa">{translate("\n        Taxes and delivery fees are not included until the shop confirms them.\n      ")}</p>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3.5 px-6 rounded-xl bg-secondary hover:bg-secondary-hover text-white font-bold text-sm tracking-wide shadow-raised transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:cursor-wait disabled:opacity-70"
      >
        {isSubmitting ? 'Saving your order…' : 'Prepare Order for WhatsApp'}
      </button>
    </div>
  );
};
