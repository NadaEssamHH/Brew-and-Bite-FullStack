import { translate } from '../../context/LanguageContext';
import React, { useState } from 'react';
import { ShoppingBag, Check } from 'lucide-react';
import { formatCurrency } from '../../lib/whatsapp';
import { motion, useReducedMotion } from 'framer-motion';

interface AddToCartButtonProps {
  totalPrice: number;
  onAddToCart: () => void;
  disabled?: boolean;
}

export const AddToCartButton: React.FC<AddToCartButtonProps> = ({
  totalPrice,
  onAddToCart,
  disabled = false,
}) => {
  const [added, setAdded] = useState(false);
  const reduceMotion = useReducedMotion();

  const handleClick = () => {
    onAddToCart();
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      whileTap={reduceMotion || disabled ? undefined : { scale: 0.98 }}
      className={`w-full py-3.5 px-6 rounded-xl font-bold text-sm tracking-wide flex items-center justify-between transition-all duration-200 shadow-raised cursor-pointer ${
        added
          ? 'bg-tertiary text-white shadow-card'
          : 'bg-primary hover:bg-primary-dark text-white active:scale-[0.99]'
      } disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      <div className="flex items-center gap-2.5">
        {added ? (
          <>
            <motion.span
              initial={reduceMotion ? false : { scale: 0, rotate: -35 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 16 }}
            >
              <Check className="w-4 h-4" />
            </motion.span>
            <span>{translate("Added to Cart!")}</span>
          </>
        ) : (
          <>
            <ShoppingBag className="w-4 h-4" />
            <span>{translate("Add Item to Cart")}</span>
          </>
        )}
      </div>

      <span className="font-sans font-bold text-base bg-surface/10 px-2.5 py-0.5 rounded-lg tabular-nums">
        {formatCurrency(totalPrice)}
      </span>
    </motion.button>
  );
};
