import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { hero, heroFeatures } from '../../data/homeData';
import { motion, useReducedMotion } from 'framer-motion';
import { useLanguage } from '../../context/LanguageContext';

export const Hero = () => {
  const reduceMotion = useReducedMotion();
  const { t } = useLanguage();

  return (
    <motion.section
      id="hero"
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.35, ease: 'easeOut' }}
      className="relative isolate min-h-[92svh] overflow-hidden"
    >
      {/* Background photo + two dark layers so the white text stays readable */}
      <img
        src={hero.image}
        alt={t(hero.imageAlt)}
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-primary/55" />
      <div className="absolute inset-0 bg-linear-to-t from-primary/80 via-primary/30 to-primary/50" />

      <div className="relative z-10 flex min-h-[92svh] flex-col justify-between px-4 py-10 sm:px-8 lg:px-14">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.45, delay: reduceMotion ? 0 : 0.08, ease: 'easeOut' }}
          className="flex flex-1 flex-col justify-center pb-6 pt-10 sm:max-w-2xl lg:max-w-3xl"
        >
          <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-surface/20 bg-surface/10 px-4 py-1.5 backdrop-blur-sm">
            <span className="size-2 animate-pulse rounded-full bg-secondary" aria-hidden="true" />
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/90">
              {t(hero.badge)}
            </span>
          </div>

          <h1 className="font-display text-[2.25rem] font-semibold leading-[1.07] tracking-tight text-white sm:text-[2.75rem] lg:text-[3.5rem]">
            {t(hero.headline)} <em className="italic text-blush">{t(hero.headlineAccent)}</em>
          </h1>

          <p className="mt-5 max-w-xl text-[14px] leading-[1.75] text-white/75 sm:text-[15px]">
            {t(hero.text)}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to={hero.primaryCta.to}
              className="inline-flex items-center gap-2 rounded-xl bg-secondary px-7 py-3.5 text-[13px] font-bold text-white shadow-raised transition-all hover:scale-[1.02] hover:bg-secondary-hover"
            >
              {t(hero.primaryCta.label)}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              to={hero.secondaryCta.to}
              className="inline-flex items-center justify-center rounded-xl border border-surface/25 bg-surface/10 px-7 py-3.5 text-[13px] font-bold text-white backdrop-blur-sm transition-colors hover:bg-surface/20"
            >
              {t(hero.secondaryCta.label)}
            </Link>
          </div>
        </motion.div>

        {/* The three small cards: one array, rendered with map() */}
        <motion.div
          initial={reduceMotion ? false : 'hidden'}
          animate="visible"
          variants={{
            hidden: { opacity: 1 },
            visible: {
              opacity: 1,
              transition: { delayChildren: reduceMotion ? 0 : 0.18, staggerChildren: reduceMotion ? 0 : 0.14 },
            },
          }}
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {heroFeatures.map((feature) => (
            <motion.div
              key={feature.title}
              variants={{
                hidden: { opacity: 0, y: reduceMotion ? 0 : 18, scale: reduceMotion ? 1 : 0.97 },
                visible: {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { type: 'spring', stiffness: 280, damping: 23 },
                },
              }}
              whileHover={reduceMotion ? undefined : { y: -5, scale: 1.015 }}
              whileTap={reduceMotion ? undefined : { scale: 0.99 }}
              transition={{ type: 'spring', stiffness: 350, damping: 24 }}
              className="group flex items-start gap-3.5 rounded-2xl border border-surface/10 bg-black/35 px-4 py-4 backdrop-blur-md transition-colors hover:border-surface/25 hover:bg-black/45"
            >
              <motion.span
                whileHover={reduceMotion ? undefined : { rotate: [0, -9, 9, 0], scale: 1.12 }}
                transition={{ duration: 0.42, ease: 'easeInOut' }}
                className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl bg-surface/10"
              >
                <feature.icon className="size-5 text-blush" aria-hidden="true" />
              </motion.span>
              <div>
                <p className="text-[13px] font-bold text-white">{t(feature.title)}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-white/55">{t(feature.text)}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
};
