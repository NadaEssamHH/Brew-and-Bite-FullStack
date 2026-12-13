import { translate } from '../../context/LanguageContext';
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, CreditCard } from 'lucide-react';
import { formatCurrency } from '../../lib/whatsapp';

interface CartSummaryProps {
  subtotal: number;
  totalAmount: number;
  disabled?: boolean;
}

export const CartSummary: React.FC<CartSummaryProps> = ({
  subtotal,
  totalAmount,
  disabled = false,
}) => {
  return (
    <div className="bg-surface rounded-2xl p-6 sm:p-8 space-y-6 shadow-card border border-oat sticky top-24">
      <h3 className="text-xl font-bold font-display text-primary border-b border-oat pb-4">{translate("\n        Summary\n      ")}</h3>

      <div className="space-y-3 text-sm">
        <div className="flex justify-between text-cocoa">
          <span>{translate("Subtotal")}</span>
          <span className="font-sans tabular-nums font-semibold text-primary">{formatCurrency(subtotal)}</span>
        </div>

        <div className="border-t border-oat pt-3 flex justify-between text-lg font-bold text-primary">
          <span>{translate("Total")}</span>
          <span className="font-sans tabular-nums text-secondary text-2xl font-bold">{formatCurrency(totalAmount)}</span>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-cocoa">{translate("\n        Taxes and delivery fees are not included until the shop confirms them.\n      ")}</p>

      <div className="bg-surface-container p-4 rounded-xl border border-oat/80 space-y-1.5 text-xs text-cocoa">
        <div className="flex items-center gap-2 font-bold text-primary">
          <CreditCard className="w-4 h-4 text-secondary" />
          <span>{translate("No Online Payment")}</span>
        </div>
        <p className="leading-relaxed">{translate("\n          Send your order through WhatsApp. Payment is handled outside this website.\n        ")}</p>
      </div>

      <Link
        to={disabled ? '#' : '/checkout'}
        className={`w-full py-3.5 px-6 rounded-xl font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-all duration-200 shadow-raised ${
          disabled
            ? 'bg-chip text-cocoa/50 border border-oat cursor-not-allowed pointer-events-none'
            : 'bg-secondary hover:bg-secondary-hover text-white active:scale-[0.99] cursor-pointer'
        }`}
      >
        <span>{translate("Proceed to Checkout")}</span>
        <ArrowRight className="w-4 h-4" />
      </Link>

      <div className="flex items-center justify-center gap-2 text-xs text-cocoa">
        <ShieldCheck className="w-4 h-4 text-tertiary" />
        <span>{translate("Instant WhatsApp Order Hand-off")}</span>
      </div>
    </div>
  );
};
