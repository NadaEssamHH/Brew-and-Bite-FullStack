import { translate } from '../../context/LanguageContext';
import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Plus, Clock, Ban, Heart } from 'lucide-react';
import { MenuItem } from '../../types/menu';
import { formatCurrency } from '../../lib/whatsapp';
import { motion, useReducedMotion } from 'framer-motion';

interface MenuCardProps {
  item: MenuItem;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
}

export const MenuCard: React.FC<MenuCardProps> = ({ item, isFavorite, onToggleFavorite }) => {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className={`group bg-surface rounded-2xl overflow-hidden border border-oat shadow-card hover:shadow-raised transition-all duration-300 flex flex-col justify-between ${
        !item.available ? 'opacity-65 grayscale-[25%]' : ''
      }`}
    >
      {/* Image Header with Badges */}
      <div className="relative h-52 overflow-hidden bg-surface-container">
        <img
          src={item.image}
          alt={translate(item.name)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {item.isSpecial && <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-card"><Sparkles className="h-3 w-3" />Daily Special</span>}
          {item.popular && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-white text-[11px] font-bold uppercase tracking-wider shadow-card">
              <Sparkles className="w-3 h-3" />{translate("\n              Popular\n            ")}</span>
          )}
        </div>

        <motion.button
          type="button"
          onClick={() => onToggleFavorite(item.id)}
          aria-label={isFavorite ? `Remove ${translate(item.name)} ${translate('from favorites')}` : `Add ${translate(item.name)} ${translate('to favorites')}`}
          aria-pressed={isFavorite}
          whileTap={reduceMotion ? undefined : { scale: 0.82 }}
          className="absolute right-3 top-3 grid size-10 place-items-center rounded-full border border-white/80 bg-surface/95 text-secondary shadow-card transition-colors hover:bg-white"
        >
          <motion.span
            key={isFavorite ? 'saved' : 'unsaved'}
            initial={reduceMotion ? false : { scale: 0.65, rotate: -12 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 450, damping: 18 }}
          >
            <Heart className={`size-5 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
          </motion.span>
        </motion.button>

        {!item.available && (
          <div className="absolute inset-0 bg-primary/70 backdrop-blur-[2px] flex items-center justify-center text-white">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-primary text-canvas text-xs font-bold border border-oat/30">
              <Ban className="w-4 h-4 text-error" />{translate("\n              Sold Out / Out of Stock\n            ")}</span>
          </div>
        )}

        {item.prepTimeMinutes && (
          <div className="absolute bottom-3 right-3 bg-primary/80 backdrop-blur-md text-white px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1">
            <Clock className="w-3 h-3 text-secondary-fixed" />
            <span>{item.prepTimeMinutes} mins</span>
          </div>
        )}
      </div>

      {/* Body Content */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-1.5">
          <div className="flex justify-between items-start gap-2">
            <h3 className="text-lg font-semibold font-display text-primary group-hover:text-secondary transition-colors">
              {translate(item.name)}
            </h3>
            <span className="text-base font-bold text-primary font-sans tabular-nums shrink-0">
              {item.isSpecial && item.specialPrice !== undefined ? <span className="flex flex-col items-end"><span className="text-secondary">{formatCurrency(item.specialPrice)}</span><span className="text-xs font-medium text-cocoa line-through">{formatCurrency(item.price)}</span></span> : formatCurrency(item.price)}
            </span>
          </div>

          <p className="text-cocoa text-xs leading-relaxed line-clamp-2">
            {translate(item.description)}
          </p>
          {item.isSpecial && item.specialTagline && <p className="text-xs font-semibold text-secondary">{translate(item.specialTagline)}</p>}
        </div>

        {/* Action Button */}
        <div className="pt-2">
          {item.available ? (
            <Link
              to={`/product/${item.id}`}
              className="w-full py-2.5 px-4 rounded-xl bg-chip hover:bg-secondary text-primary hover:text-white font-bold text-xs flex items-center justify-center gap-2 transition-all duration-200 border border-oat shadow-card cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{translate("Customize & Add")}</span>
            </Link>
          ) : (
            <button
              disabled
              className="w-full py-2.5 px-4 rounded-xl bg-surface-container text-cocoa/60 font-semibold text-xs cursor-not-allowed text-center"
            >{translate("\n              Currently Unavailable\n            ")}</button>
          )}
        </div>
      </div>
    </div>
  );
};
