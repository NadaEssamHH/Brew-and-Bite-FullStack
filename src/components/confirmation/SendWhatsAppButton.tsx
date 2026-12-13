import { translate } from '../../context/LanguageContext';
import React, { useState } from 'react';
import { MessageCircle, ArrowRight, Zap, Coffee, ChevronDown, Copy, Check, MessageSquare } from 'lucide-react';
import { Order } from '../../types/order';
import { getWhatsAppUrl, generateWhatsAppMessage } from '../../lib/whatsapp';

interface SendWhatsAppButtonProps {
  order: Order;
}

export const SendWhatsAppButton: React.FC<SendWhatsAppButtonProps> = ({ order }) => {
  const [showDraft, setShowDraft] = useState(false);
  const [copied, setCopied] = useState(false);

  const whatsappUrl = getWhatsAppUrl(order);
  const messageText = generateWhatsAppMessage(order);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-3.5">
      {/* Primary WhatsApp Action Button */}
      {whatsappUrl ? (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-secondary px-6 py-4 text-sm font-bold uppercase tracking-wider text-white shadow-raised transition-all duration-200 hover:bg-secondary-hover active:scale-[0.99] sm:text-base"
        >
          <MessageCircle className="h-5 w-5 fill-current" />
          <span>Send Order on WhatsApp</span>
          <ArrowRight className="h-5 w-5" />
        </a>
      ) : (
        <button
          type="button"
          onClick={handleCopy}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-secondary px-6 py-4 text-sm font-bold uppercase tracking-wider text-white shadow-raised transition-all duration-200 hover:bg-secondary-hover active:scale-[0.99] sm:text-base"
        >
          <Copy className="h-5 w-5" />
          <span>{copied ? 'Order copied' : 'Copy Order for WhatsApp'}</span>
        </button>
      )}

      {/* Subtext with Lightning Bolt */}
      <div className="flex items-center justify-center gap-1.5 text-xs text-cocoa font-medium">
        <Zap className="w-3.5 h-3.5 text-secondary fill-secondary" />
        <span>{whatsappUrl ? 'Opens a WhatsApp chat with the cafe' : 'The cafe WhatsApp number is not configured. Copy the order message below.'}</span>
      </div>

      {/* Reassurance Banner */}
      <div className="bg-surface-container rounded-xl p-3 sm:p-3.5 border border-oat/70 flex items-center gap-3 text-xs text-cocoa shadow-card">
        <div className="w-7 h-7 rounded-lg bg-surface flex items-center justify-center text-secondary shrink-0 shadow-card">
          <Coffee className="w-4 h-4" />
        </div>
        <p className="leading-snug">{translate("\n          WhatsApp will open with the order details ready. Review the recipient and tap Send to deliver the message.\n        ")}</p>
      </div>

      {/* Preview WhatsApp Draft Accordion */}
      <div className="border border-oat/80 rounded-xl overflow-hidden bg-surface shadow-card">
        <button
          type="button"
          onClick={() => setShowDraft(!showDraft)}
          className="w-full flex items-center justify-between p-3.5 text-left hover:bg-surface-container-low transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-surface-container flex items-center justify-center text-cocoa shrink-0">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <p className="font-display font-semibold text-sm text-primary leading-tight">{translate("\n                Preview WhatsApp Draft\n              ")}</p>
              <p className="text-[11px] text-cocoa">{translate("\n                Tap to inspect what we formatted for you\n              ")}</p>
            </div>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-cocoa transition-transform duration-200 ${showDraft ? 'rotate-180' : ''
              }`}
          />
        </button>

        {showDraft && (
          <div className="p-4 bg-surface-container-low border-t border-oat/80 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-cocoa uppercase tracking-wider text-[10px]">{translate("\n                Draft Message Content\n              ")}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-xs text-secondary hover:text-secondary-hover font-semibold transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-tertiary" />
                    <span className="text-tertiary">{translate("Copied!")}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{translate("Copy Text")}</span>
                  </>
                )}
              </button>
            </div>
            <pre className="text-xs font-sans whitespace-pre-wrap text-primary/90 bg-surface p-3.5 rounded-lg border border-oat/60 leading-relaxed max-h-56 overflow-y-auto">
              {messageText}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
