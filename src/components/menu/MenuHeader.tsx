import { translate } from '../../context/LanguageContext';
import React from 'react';
import { Search } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

interface MenuHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const MenuHeader: React.FC<MenuHeaderProps> = ({ searchQuery, onSearchChange }) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.4, ease: 'easeOut' }}
      className="bg-primary text-white py-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden"
    >
      <div className="max-w-4xl mx-auto text-center space-y-6 relative z-10">
        <span className="text-blush text-xs font-bold uppercase tracking-widest bg-secondary/10 px-4 py-1.5 rounded-full border border-secondary/30">{translate("\n          Handcrafted Daily\n        ")}</span>
        <h1 className="text-4xl sm:text-5xl font-extrabold font-display">{translate("\n          Our Artisan Menu\n        ")}</h1>
        <p className="text-oat/80 text-base max-w-xl mx-auto">{translate("\n          Explore single-origin coffee, handcrafted espresso creations, and freshly baked pastries. Customize your options and order directly.\n        ")}</p>

        {/* Search Bar */}
        <div className="max-w-xl mx-auto pt-2">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-oat w-5 h-5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => onSearchChange(e.target.value)}
              placeholder={translate("Search espresso, matcha, croissant, cheesecake...")}
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-primary/90 text-white placeholder-oat/70 border border-oat/20 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 text-sm font-medium transition-all shadow-raised"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};
