import React, { useState, useMemo } from 'react';
import { useCart } from '../hooks/useCart';
import { CategoryId } from '../types/menu';
import { MenuHeader } from '../components/menu/MenuHeader';
import { CategoryTabs } from '../components/menu/CategoryTabs';
import { MenuFilters } from '../components/menu/MenuFilters';
import { MenuGrid } from '../components/menu/MenuGrid';
import { useFavorites } from '../hooks/useFavorites';

export const Menu: React.FC = () => {
  const { menuItems } = useCart();
  const { favoriteIds, toggleFavorite } = useFavorites();
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showPopularOnly, setShowPopularOnly] = useState(false);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [showSpecialsOnly, setShowSpecialsOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price_low' | 'price_high'>('featured');

  const filteredItems = useMemo(() => {
    return menuItems
      .filter(item => {
        // Category match
        if (activeCategory !== 'all' && item.category !== activeCategory) {
          return false;
        }
        // Search query match
        if (
          searchQuery &&
          !item.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !item.description.toLowerCase().includes(searchQuery.toLowerCase())
        ) {
          return false;
        }
        // Popular filter
        if (showPopularOnly && !item.popular) {
          return false;
        }
        if (showFavoritesOnly && !favoriteIds.includes(item.id)) {
          return false;
        }
        if (showSpecialsOnly && !item.isSpecial) return false;
        return true;
      })
      .sort((a, b) => {
        const priceA = a.isSpecial && a.specialPrice !== undefined ? a.specialPrice : a.price;
        const priceB = b.isSpecial && b.specialPrice !== undefined ? b.specialPrice : b.price;
        if (sortBy === 'price_low') return priceA - priceB;
        if (sortBy === 'price_high') return priceB - priceA;
        return 0;
      });
  }, [menuItems, activeCategory, searchQuery, showPopularOnly, showFavoritesOnly, showSpecialsOnly, favoriteIds, sortBy]);

  return (
    <div
      className="relative w-full min-h-screen"
    >
      <MenuHeader searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      {/* Sticky category navigation positioned relative to top navbar */}
      <div className="sticky top-16 sm:top-20 z-40 bg-canvas border-b border-oat shadow-card backdrop-blur-md">
        <CategoryTabs activeCategory={activeCategory} onSelectCategory={setActiveCategory} />
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-16 space-y-8">
        <MenuFilters
          showPopularOnly={showPopularOnly}
          onTogglePopularOnly={() => setShowPopularOnly(!showPopularOnly)}
          showFavoritesOnly={showFavoritesOnly}
          onToggleFavoritesOnly={() => setShowFavoritesOnly(!showFavoritesOnly)}
          showSpecialsOnly={showSpecialsOnly}
          onToggleSpecialsOnly={() => setShowSpecialsOnly(value => !value)}
          favoriteCount={favoriteIds.length}
          sortBy={sortBy}
          onSortChange={setSortBy}
          resultCount={filteredItems.length}
        />
        <MenuGrid items={filteredItems} favoriteIds={favoriteIds} onToggleFavorite={toggleFavorite} />
      </main>
    </div>
  );
};
