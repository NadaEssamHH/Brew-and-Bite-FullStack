import { translate } from '../../context/LanguageContext';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { storyCta } from '../../data/storyData';

export const StoryCta = () => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="mx-auto w-full max-w-4xl px-4 pb-16 pt-6 sm:px-6"
    >
      <div className="relative flex flex-col items-center overflow-hidden rounded-3xl bg-primary p-8 text-center shadow-raised sm:p-12">
        {/* Decorative warm glow matching home craft showcase */}
        <div
          className="pointer-events-none absolute -bottom-16 -right-16 size-64 rounded-full bg-secondary/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-4 grid size-12 place-items-center rounded-full bg-secondary/25 ring-1 ring-blush/20">
            <storyCta.icon className="size-5 text-blush" aria-hidden="true" />
          </div>

          <h2 className="font-display text-[1.5rem] font-semibold text-white sm:text-[1.85rem]">
            {translate(storyCta.title)}
          </h2>
          <p className="mt-2.5 max-w-md text-[14px] leading-relaxed text-white/75">
            {translate(storyCta.text)}
          </p>

          <div className="mt-7 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              to={storyCta.primary.to}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-secondary px-6 text-[13px] font-bold text-white shadow-card transition-all hover:bg-secondary-hover active:scale-[0.98] sm:w-auto"
            >
              {translate(storyCta.primary.label)}
              <storyCta.primary.icon className="size-4" aria-hidden="true" />
            </Link>
            <Link
              to={storyCta.secondary.to}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-canvas px-6 text-[13px] font-bold text-primary transition-all hover:bg-chip active:scale-[0.98] sm:w-auto"
            >
              {translate(storyCta.secondary.label)}
              <storyCta.secondary.icon className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </motion.section>
  );
};
