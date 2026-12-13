import { translate } from '../context/LanguageContext';
import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { ConfirmationMessage } from '../components/confirmation/ConfirmationMessage';
import { OrderDetails } from '../components/confirmation/OrderDetails';
import { SendWhatsAppButton } from '../components/confirmation/SendWhatsAppButton';
import { ArrowLeft, User, Pencil, HelpCircle, ChevronDown, Phone, Copy } from 'lucide-react';
import { STORE_LOCATION } from '../data/locationData';
import { generateWhatsAppMessage } from '../lib/whatsapp';
import logoImg from '../assets/images/logo.png';
import { Order } from '../types/order';

export const OrderConfirmation: React.FC = () => {
  const { activeOrder, clearCart, restoreActiveOrderToCart } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const [showHelp, setShowHelp] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const navigationOrder = (location.state as { order?: Order } | null)?.order;
  const order = activeOrder || navigationOrder;

  if (!order) {
    return <Navigate to="/menu" replace />;
  }

  const handleBackToMenu = () => {
    clearCart();
    navigate('/menu');
  };

  const handleCopyOrderText = async () => {
    try {
      await navigator.clipboard.writeText(generateWhatsAppMessage(order));
      setCopiedDraft(true);
      setTimeout(() => setCopiedDraft(false), 2000);
    } catch {
      setCopiedDraft(false);
    }
  };

  return (
    <div
      className="max-w-md mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6"
    >
      {/* Top Header Bar */}
      <div className="flex items-center justify-between border-b border-oat/70 pb-4">
        <Link
          to="/checkout"
          className="w-9 h-9 rounded-full flex items-center justify-center text-primary hover:bg-surface-container transition-colors"
          title="Back to checkout"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>

        <Link to="/" className="flex items-center group py-0.5" aria-label={translate("Brew & Bite Homepage")}>
          <img
            src={logoImg}
            alt={translate("Brew & Bite")}
            className="h-7 sm:h-8 w-auto object-contain"
          />
        </Link>

        <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shadow-card">
          <User className="w-4 h-4" />
        </div>
      </div>

      {/* Confirmation Hero Message */}
      <ConfirmationMessage order={order} />

      {/* Primary WhatsApp Action & Draft Preview */}
      <SendWhatsAppButton order={order} />

      {/* Order Details Card */}
      <OrderDetails order={order} />

      {/* Change / Navigation Actions */}
      <div className="space-y-3 pt-2 text-center text-xs">
        <Link
          to="/cart"
          onClick={restoreActiveOrderToCart}
          className="inline-flex items-center gap-1.5 font-bold text-secondary hover:text-secondary-hover transition-colors"
        >
          <Pencil className="w-3.5 h-3.5" />
          <span>{translate("Need to make a change? Edit items")}</span>
        </Link>

        <div>
          <button
            type="button"
            onClick={handleBackToMenu}
            className="inline-flex items-center gap-1.5 text-cocoa hover:text-primary font-medium transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{translate("Back to Menu (Clears current cart)")}</span>
          </button>
        </div>
      </div>

      {/* Having Trouble with WhatsApp? Accordion */}
      <div className="border border-oat/80 rounded-xl overflow-hidden bg-surface-container shadow-card">
        <button
          type="button"
          onClick={() => setShowHelp(!showHelp)}
          className="w-full flex items-center justify-between p-3.5 text-left text-xs font-semibold text-primary hover:bg-surface-container-high transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-cocoa" />
            <span>{translate("Having trouble with WhatsApp?")}</span>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-cocoa transition-transform duration-200 ${
              showHelp ? 'rotate-180' : ''
            }`}
          />
        </button>

        {showHelp && (
          <div className="p-4 bg-surface border-t border-oat/70 space-y-3 text-xs text-cocoa leading-relaxed">
            <p>{translate("\n              If your browser or phone did not automatically launch WhatsApp, you can send your order manually:\n            ")}</p>
            <div className="p-3 bg-surface-container rounded-lg border border-oat/60 space-y-2">
              {STORE_LOCATION.phone && (
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-semibold text-primary">
                    <Phone className="h-3.5 w-3.5 text-secondary" />{translate("\n                    Direct Counter Phone:\n                  ")}</span>
                  <a href={`tel:${STORE_LOCATION.phone}`} className="font-bold text-secondary hover:underline">
                    {STORE_LOCATION.phone}
                  </a>
                </div>
              )}
              <div className="flex items-center justify-between pt-1 border-t border-oat/60">
                <span className="text-cocoa">{translate("Or copy prefilled text:")}</span>
                <button
                  type="button"
                  onClick={handleCopyOrderText}
                  className="font-bold text-secondary hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedDraft ? 'Copied!' : 'Copy Summary'}</span>
                </button>
              </div>
            </div>
            <p className="text-[11px] text-cocoa/80 italic">{translate("\n              Our baristas are also happy to take your table number or name directly at the counter.\n            ")}</p>
          </div>
        )}
      </div>
    </div>
  );
};
