import { translate } from '../../context/LanguageContext';
import React from 'react';
import { CATEGORIES } from '../../data/menuData';
import { CategoryId } from '../../types/menu';
import { motion, useReducedMotion } from 'framer-motion';

interface CategoryTabsProps {
  activeCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
}

export const CategoryTabs: React.FC<CategoryTabsProps> = ({ activeCategory, onSelectCategory }) => {
  const reduceMotion = useReducedMotion();

  return (
    <div className="w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 overflow-x-auto scrollbar-none py-3.5">
          {CATEGORIES.map(category => {
            const isActive = activeCategory === category.id;
            return (
              <button
                key={category.id}
                onClick={() => onSelectCategory(category.id)}
                className={`relative isolate whitespace-nowrap rounded-full px-5 py-2.5 text-xs font-bold transition-colors duration-200 cursor-pointer ${isActive
                    ? 'text-white'
                    : 'text-cocoa hover:text-primary'
                  }`}
              >
                {isActive && (reduceMotion ? (
                  <span className="absolute inset-0 -z-10 rounded-full bg-primary shadow-raised" />
                ) : (
                  <motion.span
                    layoutId="active-menu-category"
                    className="absolute inset-0 -z-10 rounded-full bg-primary shadow-raised"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                ))}
                {translate(category.name)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
