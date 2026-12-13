import { translate } from '../../context/LanguageContext';
import React from 'react';
import { MenuItem } from '../../types/menu';
import { Clock, Sparkles, CheckCircle2 } from 'lucide-react';
import { formatCurrency } from '../../lib/whatsapp';

interface ProductDetailsProps {
  product: MenuItem;
}

export const ProductDetails: React.FC<ProductDetailsProps> = ({ product }) => {
  return (
    <div className="space-y-6">
      {/* Category & Badge */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-bold uppercase tracking-widest text-secondary bg-chip px-3.5 py-1 rounded-full">
          {translate(product.category.replace('_', ' '))}
        </span>
        {product.popular && (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-secondary bg-chip px-3 py-1 rounded-full border border-oat">
            <Sparkles className="w-3.5 h-3.5" />{translate("\n            Customer Favorite\n          ")}</span>
        )}
        {product.isSpecial && <span className="inline-flex items-center gap-1.5 rounded-full border border-oat bg-chip px-3 py-1 text-xs font-bold text-secondary"><Sparkles className="h-3.5 w-3.5" />Daily Special</span>}
      </div>

      {/* Title & Base Price */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-oat pb-4">
        <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-primary">
          {translate(product.name)}
        </h1>
        <div className="text-2xl font-extrabold text-secondary font-sans">
          {product.isSpecial && product.specialPrice !== undefined ? <><span>{formatCurrency(product.specialPrice)}</span><span className="ml-2 text-base font-semibold text-cocoa line-through">{formatCurrency(product.price)}</span></> : formatCurrency(product.price)}
          <span className="text-xs font-normal text-cocoa ml-1">{translate("base price")}</span>
        </div>
      </div>

      {/* Description */}
      <p className="text-cocoa text-base leading-relaxed">
        {translate(product.description)}
      </p>
      {product.isSpecial && product.specialTagline && <p className="text-sm font-semibold text-secondary">{translate(product.specialTagline)}</p>}

      {/* Quick Specs */}
      <div className="flex flex-wrap gap-6 text-xs text-cocoa pt-2 border-t border-oat">
        {product.prepTimeMinutes && (
          <div className="flex items-center gap-1.5 font-medium">
            <Clock className="w-4 h-4 text-secondary" />
            <span>Prep Time: ~{product.prepTimeMinutes} mins</span>
          </div>
        )}
        {product.calories && (
          <div className="flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="w-4 h-4 text-secondary" />
            <span>Est. {product.calories} kcal</span>
          </div>
        )}
      </div>
    </div>
  );
};
