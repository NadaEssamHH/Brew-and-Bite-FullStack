import { translate } from '../../context/LanguageContext';
import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { CartItem as CartItemType } from '../../types/cart';
import { CartItem } from './CartItem';

interface CartListProps {
  items: CartItemType[];
  onUpdateQuantity: (cartItemId: string, quantity: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
}

export const CartList: React.FC<CartListProps> = ({
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  if (items.length === 0) {
    return (
      <div className="bg-surface rounded-3xl border border-oat p-12 text-center space-y-6 shadow-card">
        <div className="w-20 h-20 rounded-full bg-chip flex items-center justify-center mx-auto text-secondary">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-bold font-display text-primary">{translate("Your Cart is Empty")}</h3>
          <p className="text-cocoa text-sm max-w-md mx-auto">{translate("\n            Looks like you haven't added any coffee or bakery treats to your order yet.\n          ")}</p>
        </div>
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-secondary hover:bg-secondary-hover text-white font-bold text-sm shadow-raised transition-all"
        >
          <span>{translate("Browse Artisan Menu")}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center pb-2">
        <h3 className="text-xl font-bold font-display text-primary">
          {translate('Order Items')} ({items.length})
        </h3>
        <button
          onClick={onClearCart}
          className="text-xs font-semibold text-error hover:underline"
        >{translate("\n          Clear All Items\n        ")}</button>
      </div>

      <div className="space-y-4">
        {items.map(item => (
          <CartItem
            key={item.cartItemId}
            item={item}
            onUpdateQuantity={qty => onUpdateQuantity(item.cartItemId, qty)}
            onRemove={() => onRemoveItem(item.cartItemId)}
          />
        ))}
      </div>
    </div>
  );
};
