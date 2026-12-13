import { translate } from '../../context/LanguageContext';
import React from 'react';
import { Send, Info } from 'lucide-react';
import { Order } from '../../types/order';

interface ConfirmationMessageProps {
  order: Order;
}

export const ConfirmationMessage: React.FC<ConfirmationMessageProps> = ({ order }) => {
  return (
    <div className="space-y-4 text-center">
      {/* Green paper plane icon in soft sage circle */}
      <div className="w-14 h-14 rounded-full bg-tertiary-fixed text-tertiary-dark flex items-center justify-center mx-auto shadow-card">
        <Send className="w-6 h-6 rotate-45 translate-x-0.5 -translate-y-0.5 stroke-[2.2]" />
      </div>

      {/* Primary Heading */}
      <h1 className="text-3xl sm:text-4xl font-display font-semibold text-primary tracking-tight">{translate("\n        Order ready to send\n      ")}</h1>

      {/* Notice Alert Banner */}
      <div className="bg-surface-container rounded-xl p-3.5 sm:p-4 border border-oat/80 flex items-start gap-3 text-left shadow-card">
        <Info className="w-5 h-5 text-cocoa shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-primary leading-relaxed">
          One last step: Tap below to launch WhatsApp, then tap{' '}
          <span className="text-secondary font-bold underline cursor-pointer">{translate("Send")}</span> in the
          chat. We don&apos;t receive your order until it&apos;s sent!
        </p>
      </div>
    </div>
  );
};
