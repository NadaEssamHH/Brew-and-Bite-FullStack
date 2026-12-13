import { translate } from '../../context/LanguageContext';
import React from 'react';
import { Utensils, MapPin, FileText, CreditCard } from 'lucide-react';
import { Order } from '../../types/order';
import { formatCurrency } from '../../lib/whatsapp';

interface OrderDetailsProps {
  order: Order;
}

export const OrderDetails: React.FC<OrderDetailsProps> = ({ order }) => {
  return (
    <div className="bg-surface rounded-2xl p-5 sm:p-6 border border-oat shadow-card space-y-5">
      {/* Top Header */}
      <div className="flex items-start justify-between gap-2 border-b border-oat/60 pb-3.5">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-secondary block">{translate("\n            Awaiting Send\n          ")}</span>
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-primary">
            Order #{order.id.startsWith('BB-') ? order.id : `BB-${order.id}`}
          </h2>
        </div>
        <span className="text-xs font-medium text-cocoa bg-surface-container px-3 py-1 rounded-full shadow-card">{translate("\n          Just now\n        ")}</span>
      </div>

      {/* Fulfillment & Guest Info Box */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-surface-container-low p-3.5 rounded-xl border border-oat/70 text-xs">
        <div>
          <span className="text-cocoa font-medium block text-[11px] mb-1">{translate("\n            Fulfillment Mode\n          ")}</span>
          <div className="flex items-center gap-1.5 font-bold text-primary text-xs sm:text-sm">
            {order.pickup.type === 'table' ? (
              <>
                <Utensils className="w-3.5 h-3.5 text-secondary shrink-0" />
                <span>Table Pickup • #{order.pickup.tableNumber || '—'}</span>
              </>
            ) : (
              <>
                <MapPin className="w-3.5 h-3.5 text-secondary shrink-0" />
                <span>{translate("Instant Delivery")}</span>
              </>
            )}
          </div>
        </div>

        {(order.customer.name || order.customer.phone) && (
          <div>
            <span className="text-cocoa font-medium block text-[11px] mb-1">{translate("Contact")}</span>
            <p className="font-bold text-primary text-xs sm:text-sm">
              {order.customer.name}
              {order.customer.phone ? ` · ${order.customer.phone}` : ''}
            </p>
          </div>
        )}
        {order.pickup.type === 'delivery' && order.pickup.address && (
          <div className="sm:col-span-2">
            <span className="text-cocoa font-medium block text-[11px] mb-1">{translate("Delivery Address")}</span>
            <p className="font-bold text-primary text-xs sm:text-sm">{order.pickup.address}</p>
          </div>
        )}
      </div>

      {/* Special Instructions Note (if present) */}
      {(order.customer.notes || order.pickup.deliveryInstructions) && (
        <div className="bg-surface-container-low p-3 rounded-xl border border-oat/70 flex items-start gap-2 text-xs text-cocoa italic">
          <FileText className="w-3.5 h-3.5 text-secondary shrink-0 mt-0.5" />
          <p className="leading-snug">
            &ldquo;{order.customer.notes || order.pickup.deliveryInstructions}&rdquo;
          </p>
        </div>
      )}

      {/* Line Items List */}
      <div className="divide-y divide-oat/60">
        {order.items.map((item, idx) => {
          const optionsList: string[] = [];
          if (item.selectedOptions.size) optionsList.push(translate(item.selectedOptions.size.name));
          if (item.selectedOptions.milk) optionsList.push(translate(item.selectedOptions.milk.name));
          if (item.selectedOptions.sugar) optionsList.push(translate(item.selectedOptions.sugar.name));
          if (item.selectedOptions.extras && item.selectedOptions.extras.length > 0) {
            item.selectedOptions.extras.forEach(e => optionsList.push(translate(e.name)));
          }

          return (
            <div key={idx} className="py-3 flex items-center justify-between gap-3 text-xs first:pt-0 last:pb-0">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={
                    item.product.image ||
                    'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=200&q=80'
                  }
                  alt={translate(item.product.name)}
                  className="w-12 h-12 rounded-lg object-cover border border-oat/80 shrink-0 bg-surface-container"
                />
                <div className="min-w-0">
                  <p className="font-bold text-primary text-xs sm:text-sm truncate">
                    {item.quantity}× {translate(item.product.name)}
                  </p>
                  <p className="text-[11px] text-cocoa truncate">
                    {optionsList.length > 0
                      ? optionsList.join(', ')
                      : 'Standard Recipe, Handcrafted Fresh'}
                  </p>
                </div>
              </div>

              <span className="font-bold text-primary text-sm font-sans tabular-nums shrink-0">
                {formatCurrency(item.totalPrice)}
              </span>
            </div>
          );
        })}
      </div>

      {/* Calculation & Pricing Box */}
      <div className="bg-surface-container-low p-4 rounded-xl border border-oat/70 space-y-2 text-xs">
        <div className="flex justify-between text-cocoa">
          <span>{translate("Items Subtotal")}</span>
          <span className="font-sans tabular-nums font-semibold text-primary">
            {formatCurrency(order.subtotal)}
          </span>
        </div>
        <div className="border-t border-oat/80 pt-2.5 flex justify-between items-baseline">
          <div>
            <span className="font-display font-semibold text-sm sm:text-base text-primary block leading-tight">{translate("\n              Order Total\n            ")}</span>
            <span className="text-[11px] text-cocoa">{translate("\n              Payment is handled outside this website.\n            ")}</span>
          </div>
          <span className="text-xl sm:text-2xl font-bold font-sans tabular-nums text-secondary">
            {formatCurrency(order.totalAmount)}
          </span>
        </div>
      </div>

      {/* No Payment Taken Online Notice */}
      <div className="flex items-center gap-2.5 text-xs text-cocoa pt-1">
        <CreditCard className="w-4 h-4 text-secondary shrink-0" />
        <span className="leading-snug">{translate("No payment is collected online.")}</span>
      </div>
    </div>
  );
};
