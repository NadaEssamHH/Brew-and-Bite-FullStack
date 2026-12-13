import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { AppRoutes } from './routes/AppRoutes';
import { LanguageProvider, useLanguage } from './context/LanguageContext';

const AppShell: React.FC = () => {
  useLanguage();
  return (
      <CartProvider>
        <Router>
          <div className="min-h-screen flex flex-col bg-canvas font-sans text-primary selection:bg-secondary selection:text-white">
            <Navbar />
            <div className="flex-1">
              <AppRoutes />
            </div>
            <Footer />
          </div>
        </Router>
      </CartProvider>
  );
};

export const App: React.FC = () => <LanguageProvider><AppShell /></LanguageProvider>;

export default App;
