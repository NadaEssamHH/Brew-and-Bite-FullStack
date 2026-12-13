import { translate } from '../../context/LanguageContext';
import React from 'react';
import { MenuItem } from '../../types/menu';
import { MenuCard } from './MenuCard';
import { Coffee } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

interface MenuGridProps {
  items: MenuItem[];
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
}

export const MenuGrid: React.FC<MenuGridProps> = ({ items, favoriteIds, onToggleFavorite }) => {
  const reduceMotion = useReducedMotion();

  if (items.length === 0) {
    return (
      <div className="py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-chip flex items-center justify-center mx-auto text-secondary">
          <Coffee className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-primary font-display">{translate("No Menu Items Found")}</h3>
        <p className="text-cocoa text-sm max-w-md mx-auto">{translate("\n          We couldn't find any drinks or bakery items matching your search or filters. Try adjusting your search term.\n        ")}</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={reduceMotion ? false : 'hidden'}
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: { staggerChildren: reduceMotion ? 0 : 0.06 },
        },
      }}
      className="grid grid-cols-1 gap-8 py-8 md:grid-cols-2 lg:grid-cols-3"
    >
      {items.map(item => (
        <motion.div
          key={item.id}
          variants={{
            hidden: { opacity: 0, y: reduceMotion ? 0 : 12 },
            visible: { opacity: 1, y: 0 },
          }}
          whileHover={reduceMotion ? undefined : { y: -4 }}
          whileTap={reduceMotion ? undefined : { scale: 0.99 }}
          transition={{ duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' }}
        >
          <MenuCard item={item} isFavorite={favoriteIds.includes(item.id)} onToggleFavorite={onToggleFavorite} />
        </motion.div>
      ))}
    </motion.div>
  );
};
