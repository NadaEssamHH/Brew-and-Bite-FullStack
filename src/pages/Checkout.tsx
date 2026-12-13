import { translate } from '../context/LanguageContext';
import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { CheckoutForm } from '../components/checkout/CheckoutForm';
import { ArrowLeft } from 'lucide-react';

export const Checkout: React.FC = () => {
  const { cartItems, activeOrder } = useCart();

  if (cartItems.length === 0) {
    if (activeOrder) {
      return <Navigate to="/confirmation" replace state={{ order: activeOrder }} />;
    }
    return <Navigate to="/cart" replace />;
  }

  return (
    <div
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8"
    >
      
      <div className="flex flex-col justify-between gap-4 border-b border-oat pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-bold text-primary sm:text-4xl">{translate("\n            Complete Your Order\n          ")}</h1>
          <p className="mt-1 text-sm text-cocoa">{translate("\n            Choose table pickup or instant delivery, then review your order before sending it.\n          ")}</p>
        </div>

        <Link
          to="/cart"
          className="inline-flex items-center gap-2 text-cocoa hover:text-secondary font-semibold text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{translate("Back to Cart")}</span>
        </Link>
      </div>

      <CheckoutForm />

    </div>
  );
};
