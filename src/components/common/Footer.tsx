import { translate } from '../../context/LanguageContext';
import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { STORE_LOCATION } from '../../data/locationData';
import logoLightImg from '../../assets/images/logo-light.png';
import { useLanguage } from '../../context/LanguageContext';

export const Footer: React.FC = () => {
  const { t } = useLanguage();
  return (
    <footer className="bg-primary text-oat/90 border-t border-oat/20 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <Link to="/" className="inline-block" aria-label={translate("Brew & Bite Homepage")}>
              <img
                src={logoLightImg}
                alt={translate("Brew & Bite — Artisanal Cafe & Bakery")}
                className="h-10 w-auto object-contain hover:opacity-90 transition-opacity"
              />
            </Link>
            <p className="text-oat/70 text-sm leading-relaxed">
              {t('Crafting single-origin artisanal coffee and hand-laminated bakery fresh every dawn. Experience coffee culture redefined.')}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-base mb-4 tracking-wide font-display">{t('Quick Navigation')}</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-secondary-fixed transition-colors">{t('Home')}</Link>
              </li>
              <li>
                <Link to="/menu" className="hover:text-secondary-fixed transition-colors">{t('Artisan Menu')}</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-secondary-fixed transition-colors">{t('Our Story & Craft')}</Link>
              </li>
              <li>
                <Link to="/location" className="hover:text-secondary-fixed transition-colors">{t('Store Location & Hours')}</Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-secondary-fixed transition-colors">{t('Your Order Cart')}</Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="text-white font-semibold text-base mb-4 tracking-wide font-display">{t('Find & Contact Us')}</h3>
            <ul className="space-y-3 text-sm text-oat/80">
              {STORE_LOCATION.address && <li className="flex items-start gap-3"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-secondary-fixed" /><span>{translate(STORE_LOCATION.address)}</span></li>}
              {STORE_LOCATION.phone && <li className="flex items-center gap-3"><Phone className="h-5 w-5 shrink-0 text-secondary-fixed" /><span>{STORE_LOCATION.phone}</span></li>}
              {STORE_LOCATION.email && <li className="flex items-center gap-3"><Mail className="h-5 w-5 shrink-0 text-secondary-fixed" /><span>{STORE_LOCATION.email}</span></li>}
              {!STORE_LOCATION.address && !STORE_LOCATION.phone && !STORE_LOCATION.email && (
                <li>{t('Contact details are being confirmed.')}</li>
              )}
            </ul>
          </div>

          {/* Opening Hours */}
          <div>
            <h3 className="text-white font-semibold text-base mb-4 tracking-wide font-display">{t('Opening Hours')}</h3>
            <div className="space-y-2 text-sm text-oat/80">
              <div className="flex items-center gap-2 mb-2 text-secondary-fixed font-medium">
                <Clock className="w-4 h-4" />
                <span>{t('Fresh Coffee Daily')}</span>
              </div>
              {STORE_LOCATION.openingHours.map((item, i) => (
                <div key={i} className="flex justify-between border-b border-oat/15 pb-1.5">
                  <span className="text-oat">{translate(item.days)}</span>
                  <span className="text-secondary-fixed font-sans text-xs">{item.hours}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Bottom Copyright */}
        <div className="border-t border-oat/20 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-oat/60">
          <p>© {new Date().getFullYear()} Brew & Bite Artisan Roastery. {t('All rights reserved.')}</p>
          <div className="flex gap-6">
            <span className="hover:text-oat cursor-pointer">{t('Privacy Policy')}</span>
            <span className="hover:text-oat cursor-pointer">{t('Terms of Service')}</span>
            <span className="hover:text-oat cursor-pointer">{t('WhatsApp Order Protocol')}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
