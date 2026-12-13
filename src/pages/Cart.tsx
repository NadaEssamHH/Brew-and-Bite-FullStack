import { translate } from '../context/LanguageContext';
import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { CartList } from '../components/cart/CartList';
import { CartSummary } from '../components/cart/CartSummary';
import { ArrowLeft } from 'lucide-react';

export const Cart: React.FC = () => {
  const { cartItems, updateQuantity, removeFromCart, clearCart, subtotal, totalAmount } = useCart();

  return (
    <div
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8"
    >
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-oat pb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-primary">{translate("\n            Your Order Cart\n          ")}</h1>
          <p className="text-cocoa text-sm mt-1">{translate("\n            Review your customized items before choosing table pickup or instant delivery.\n          ")}</p>
        </div>

        <Link
          to="/menu"
          className="inline-flex items-center gap-2 text-cocoa hover:text-secondary font-semibold text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{translate("Add More Items")}</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7">
          <CartList
            items={cartItems}
            onUpdateQuantity={updateQuantity}
            onRemoveItem={removeFromCart}
            onClearCart={clearCart}
          />
        </div>

        <div className="lg:col-span-5">
          <CartSummary
            subtotal={subtotal}
            totalAmount={totalAmount}
            disabled={cartItems.length === 0}
          />
        </div>
      </div>

    </div>
  );
};
