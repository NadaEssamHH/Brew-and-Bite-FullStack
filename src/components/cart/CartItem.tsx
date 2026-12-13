import { translate } from '../../context/LanguageContext';
import React from 'react';
import { Trash2 } from 'lucide-react';
import { CartItem as CartItemType } from '../../types/cart';
import { QuantitySelector } from '../product/QuantitySelector';
import { formatCurrency } from '../../lib/whatsapp';

interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (quantity: number) => void;
  onRemove: () => void;
}

export const CartItem: React.FC<CartItemProps> = ({ item, onUpdateQuantity, onRemove }) => {
  const optionsList: string[] = [];

  if (item.selectedOptions.size) optionsList.push(translate(item.selectedOptions.size.name));
  if (item.selectedOptions.milk) optionsList.push(translate(item.selectedOptions.milk.name));
  if (item.selectedOptions.sugar) optionsList.push(translate(item.selectedOptions.sugar.name));
  if (item.selectedOptions.extras && item.selectedOptions.extras.length > 0) {
    item.selectedOptions.extras.forEach(e => optionsList.push(`+${translate(e.name)}`));
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-surface rounded-2xl border border-oat shadow-card hover:shadow-raised transition-all">
      
      {/* Product Image & Title */}
      <div className="flex items-center gap-4 min-w-0">
        <img
          src={item.product.image}
          alt={translate(item.product.name)}
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0 border border-oat bg-surface-container"
        />
        <div className="space-y-1 min-w-0">
          <h4 className="text-base font-semibold text-primary font-display truncate">
            {translate(item.product.name)}
          </h4>
          
          {optionsList.length > 0 && (
            <p className="text-xs text-cocoa leading-snug truncate">
              {optionsList.join(' • ')}
            </p>
          )}

          {item.selectedOptions.specialInstructions && (
            <p className="text-[11px] text-secondary italic truncate">
              Note: &ldquo;{item.selectedOptions.specialInstructions}&rdquo;
            </p>
          )}

          <div className="flex flex-wrap items-baseline gap-x-2 text-xs font-sans font-semibold text-cocoa tabular-nums">
            <span>{formatCurrency(item.unitPrice)} {translate('each')}</span>
            {item.product.isSpecial && item.product.specialPrice !== undefined && <><span className="rounded-full bg-chip px-2 py-0.5 text-[10px] font-bold text-secondary">{translate("Daily Special")}</span><span className="text-[10px] font-medium line-through">{formatCurrency(item.unitPrice + item.product.price - item.product.specialPrice)}</span></>}
          </div>
        </div>
      </div>

      {/* Quantity & Price Controls */}
      <div className="flex items-center justify-between sm:justify-end gap-5 pt-2 sm:pt-0 border-t sm:border-t-0 border-oat">
        <QuantitySelector
          quantity={item.quantity}
          onIncrease={() => onUpdateQuantity(item.quantity + 1)}
          onDecrease={() => onUpdateQuantity(item.quantity - 1)}
        />

        <div className="text-right">
          <div className="text-base font-bold text-secondary font-sans tabular-nums">
            {formatCurrency(item.totalPrice)}
          </div>
        </div>

        <button
          onClick={onRemove}
          className="p-2 text-cocoa hover:text-error hover:bg-chip rounded-xl transition-all cursor-pointer"
          title={translate("Remove from cart")}
          aria-label={translate("Remove item")}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};
