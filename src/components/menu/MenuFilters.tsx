import { translate } from '../../context/LanguageContext';
import React from 'react';
import { Heart, Sparkles, SlidersHorizontal } from 'lucide-react';

interface MenuFiltersProps {
  showPopularOnly: boolean;
  onTogglePopularOnly: () => void;
  showFavoritesOnly: boolean;
  onToggleFavoritesOnly: () => void;
  showSpecialsOnly: boolean;
  onToggleSpecialsOnly: () => void;
  favoriteCount: number;
  sortBy: 'featured' | 'price_low' | 'price_high';
  onSortChange: (sort: 'featured' | 'price_low' | 'price_high') => void;
  resultCount: number;
}

export const MenuFilters: React.FC<MenuFiltersProps> = ({
  showPopularOnly,
  onTogglePopularOnly,
  showFavoritesOnly,
  onToggleFavoritesOnly,
  showSpecialsOnly,
  onToggleSpecialsOnly,
  favoriteCount,
  sortBy,
  onSortChange,
  resultCount,
}) => {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4 sm:py-6 border-b border-oat">
      
      {/* Count */}
      <div className="text-cocoa text-sm font-medium">{translate("\n        Showing ")}<span className="font-bold text-primary">{resultCount}</span>{translate(" artisanal items\n      ")}</div>

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center gap-3">
        
        {/* Popular Only Toggle */}
        <button
          onClick={onTogglePopularOnly}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
            showPopularOnly
              ? 'bg-secondary text-white border-secondary shadow-card'
              : 'bg-surface text-primary border-oat hover:bg-chip'
          }`}
        >
          <Sparkles className={`w-3.5 h-3.5 ${showPopularOnly ? 'text-white' : 'text-secondary'}`} />
          <span>{translate("Popular Only")}</span>
        </button>

        <button type="button" onClick={onToggleSpecialsOnly} aria-pressed={showSpecialsOnly} className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-all ${showSpecialsOnly ? 'border-secondary bg-secondary text-white shadow-card' : 'border-oat bg-surface text-primary hover:bg-chip'}`}>
          <Sparkles className={`h-3.5 w-3.5 ${showSpecialsOnly ? 'text-white' : 'text-secondary'}`} />
          <span>{translate("Daily Specials")}</span>
        </button>

        <button
          type="button"
          onClick={onToggleFavoritesOnly}
          aria-pressed={showFavoritesOnly}
          className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-all ${
            showFavoritesOnly
              ? 'border-secondary bg-secondary text-white shadow-card'
              : 'border-oat bg-surface text-primary hover:bg-chip'
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${showFavoritesOnly ? 'fill-current text-white' : 'text-secondary'}`} />
          <span>Favorites ({favoriteCount})</span>
        </button>

        {/* Sort Dropdown */}
        <div className="flex items-center gap-2 bg-surface px-3 py-1.5 rounded-xl border border-oat text-xs font-semibold text-primary shadow-card">
          <SlidersHorizontal className="w-3.5 h-3.5 text-cocoa" />
          <select
            value={sortBy}
            onChange={e => onSortChange(e.target.value as any)}
            className="bg-transparent text-primary font-semibold focus:outline-none cursor-pointer"
          >
            <option value="featured">{translate("Sort by Featured")}</option>
            <option value="price_low">{translate("Price: Low to High")}</option>
            <option value="price_high">{translate("Price: High to Low")}</option>
          </select>
        </div>

      </div>
    </div>
  );
};
