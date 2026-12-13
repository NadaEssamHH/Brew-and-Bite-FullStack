import { translate } from '../../context/LanguageContext';
import React from 'react';
import { Plus, Minus } from 'lucide-react';

interface QuantitySelectorProps {
  quantity: number;
  onIncrease: () => void;
  onDecrease: () => void;
  min?: number;
  max?: number;
}

export const QuantitySelector: React.FC<QuantitySelectorProps> = ({
  quantity,
  onIncrease,
  onDecrease,
  min = 1,
  max = 20,
}) => {
  return (
    <div className="flex items-center gap-1.5 bg-surface-container p-1 rounded-full border border-oat">
      <button
        type="button"
        onClick={onDecrease}
        disabled={quantity <= min}
        className="w-8 h-8 rounded-full bg-surface text-primary hover:bg-chip flex items-center justify-center font-bold text-sm shadow-card transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
        aria-label={translate("Decrease quantity")}
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <span className="w-6 text-center font-bold text-primary font-sans tabular-nums text-sm">
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrease}
        disabled={quantity >= max}
        className="w-8 h-8 rounded-full bg-surface text-primary hover:bg-chip flex items-center justify-center font-bold text-sm shadow-card transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
        aria-label={translate("Increase quantity")}
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
