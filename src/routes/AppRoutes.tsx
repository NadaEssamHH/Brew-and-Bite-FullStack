import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Home } from '../pages/Home';
import { Menu } from '../pages/Menu';
import { ProductCustomization } from '../pages/ProductCustomization';
import { Cart } from '../pages/Cart';
import { Checkout } from '../pages/Checkout';
import { OrderConfirmation } from '../pages/OrderConfirmation';
import { About } from '../pages/About';
import { Location } from '../pages/Location';
import { OwnerCatalog } from '../pages/owner/OwnerCatalog';
import { OwnerSalesDashboard } from '../pages/owner/OwnerSalesDashboard';
import { OwnerAnalytics } from '../pages/owner/OwnerAnalytics';

export const AppRoutes: React.FC = () => {
  const location = useLocation();
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
        transition={{ duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' }}
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/product/:id" element={<ProductCustomization />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/confirmation" element={<OrderConfirmation />} />
          <Route path="/about" element={<About />} />
          <Route path="/location" element={<Location />} />
          <Route path="/owner" element={<OwnerCatalog />} />
          <Route path="/owner/dashboard" element={<OwnerSalesDashboard />} />
          <Route path="/owner/analytics" element={<OwnerAnalytics />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
};
