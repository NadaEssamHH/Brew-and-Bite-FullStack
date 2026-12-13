import { translate } from '../../context/LanguageContext';
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Menu as MenuIcon, UserRound, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCart } from '../../hooks/useCart';
import logoImg from '../../assets/images/logo.png';
import { useLanguage } from '../../context/LanguageContext';
import { LanguageToggle } from './LanguageToggle';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { totalItemsCount } = useCart();
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const { t } = useLanguage();

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Menu', path: '/menu' },
    { name: 'Our Story', path: '/about' },
    { name: 'Location & Hours', path: '/location' },
  ];

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="sticky top-0 z-50 isolate bg-canvas border-b border-oat transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Official Brand Logo */}
          <Link to="/" className="flex items-center group py-1" aria-label={translate("Brew & Bite Homepage")}>
            <img
              src={logoImg}
              alt={translate("Brew & Bite — Artisanal Cafe & Bakery")}
              className="h-8 sm:h-10 w-auto object-contain group-hover:opacity-90 transition-opacity"
            />
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-semibold transition-colors relative py-1 ${
                  isActive(link.path)
                    ? 'text-secondary'
                    : 'text-cocoa hover:text-primary'
                }`}
              >
                {t(link.name)}
                {isActive(link.path) && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-secondary rounded-full" />
                )}
              </Link>
            ))}
          </div>

          {/* Cart and mobile navigation */}
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle />

            {/* Owner dashboard entry */}
            <Link
              to="/owner/dashboard"
              className="inline-flex items-center gap-2 rounded-xl px-2 py-2 text-sm font-semibold text-cocoa transition-colors hover:bg-surface-container hover:text-primary sm:px-3"
              aria-label={t('Owner sign in and dashboard')}
            >
              <UserRound className="h-4 w-4" />
              <span className="hidden sm:inline">{t('Owner Sign In')}</span>
            </Link>

            {/* Shopping Cart Button */}
            <Link
              to="/cart"
              className="relative flex items-center justify-center w-12 h-12 rounded-2xl bg-surface-container hover:bg-surface-container-high text-primary transition-all duration-200 border border-oat shadow-card group"
              aria-label={t('View Shopping Cart')}
            >
              <ShoppingBag className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
              <AnimatePresence initial={false}>
                {totalItemsCount > 0 && (
                  <motion.span
                    key={totalItemsCount}
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.75 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reduceMotion ? undefined : { opacity: 0, scale: 0.75 }}
                    transition={{ duration: reduceMotion ? 0 : 0.16 }}
                    className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-surface bg-secondary text-xs font-bold text-white shadow-card"
                  >
                    {totalItemsCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2.5 rounded-xl text-primary hover:bg-surface-container focus:outline-none"
              aria-label={t('Toggle Navigation Menu')}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
            </button>

          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-canvas border-b border-oat px-4 pt-3 pb-6 space-y-2">
          {navLinks.map(link => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-4 py-3 rounded-xl font-medium text-base transition-colors ${
                isActive(link.path)
                  ? 'bg-secondary text-white font-semibold'
                  : 'text-cocoa hover:bg-surface-container hover:text-primary'
              }`}
            >
              {t(link.name)}
            </Link>
          ))}
          <Link
            to="/owner/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 rounded-xl border border-oat px-4 py-3 font-semibold text-cocoa transition-colors hover:bg-surface-container hover:text-primary"
          >
            <UserRound className="h-4 w-4" />
            {t('Owner Sign In')}
          </Link>
        </div>
      )}
    </nav>
  );
};
