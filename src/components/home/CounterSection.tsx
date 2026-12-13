import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { counter, counterCards } from '../../data/homeData';
import { CounterCard } from './CounterCard';
import { motion, useReducedMotion } from 'framer-motion';
import { useLanguage } from '../../context/LanguageContext';

export const CounterSection = () => {
  const reduceMotion = useReducedMotion();
  const { t } = useLanguage();

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduceMotion ? 0 : 0.35, ease: 'easeOut' }}
      className="bg-canvas px-4 py-14 sm:px-8 lg:px-12 lg:py-16"
    >
      <div className="mx-auto max-w-[1240px]">
        <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-secondary">
          {t(counter.eyebrow)}
        </p>
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="font-display text-[1.75rem] font-semibold leading-tight text-primary sm:text-[2rem]">
            {t(counter.title)}
          </h2>
          {/* hidden on phones, shown from "sm" up; the phone version is below the cards */}
          <Link
            to={counter.linkTo}
            className="hidden shrink-0 items-center gap-1 text-[13px] font-semibold text-cocoa transition-colors hover:text-secondary sm:flex"
          >
            {t(counter.linkLabel)}
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {counterCards.map((card) => (
            <CounterCard key={card.title} card={card} />
          ))}
        </div>

        <Link
          to={counter.linkTo}
          className="mt-5 flex items-center gap-1 text-[13px] font-semibold text-cocoa transition-colors hover:text-secondary sm:hidden"
        >
          {t(counter.linkLabel)}
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </motion.section>
  );
};
