import { translate } from '../../context/LanguageContext';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { craft } from '../../data/homeData';
import { motion, useReducedMotion } from 'framer-motion';

export const CraftSection = () => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduceMotion ? 0 : 0.35, ease: 'easeOut' }}
      className="bg-canvas px-4 py-14 sm:px-8 lg:px-12 lg:py-16"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="relative overflow-hidden rounded-3xl bg-primary shadow-raised">
          {/* decorative glow in the corner */}
          <div
            className="pointer-events-none absolute -bottom-20 -right-20 size-96 rounded-full bg-secondary/20 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative z-10 grid lg:grid-cols-12">
            <div className="relative overflow-hidden lg:col-span-5">
              <img
                src={craft.image}
                alt={translate(craft.imageAlt)}
                className="h-72 w-full object-cover object-center lg:h-full"
              />
              <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-xl border border-surface/15 bg-primary/80 px-3 py-2 backdrop-blur-md">
                <span className="size-2 rounded-full bg-sage-light" aria-hidden="true" />
                <span className="text-[11px] font-bold text-white/90">{translate(craft.badge)}</span>
              </div>
            </div>

            <div className="flex flex-col justify-center gap-6 px-8 py-10 lg:col-span-7 lg:px-12 lg:py-14">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-blush">{translate(craft.eyebrow)}</p>
              <h2 className="font-display text-[1.75rem] font-semibold leading-snug text-white sm:text-[2rem]">
                {translate(craft.title)}
              </h2>
              <p className="text-[14px] leading-[1.8] text-clay">{translate(craft.text)}</p>

              <div className="grid grid-cols-3 gap-4 border-t border-surface/10 pt-6">
                {craft.stats.map((stat) => (
                  <div key={translate(stat.label)} className="flex flex-col gap-1">
                    <span className="font-display text-[1.4rem] font-semibold text-blush">{stat.value}</span>
                    <span className="text-[11px] text-clay">{translate(stat.label)}</span>
                  </div>
                ))}
              </div>

              <Link
                to={craft.linkTo}
                className="inline-flex w-fit items-center gap-2 text-[13px] font-bold text-blush transition-opacity hover:opacity-80"
              >
                {translate(craft.linkLabel)}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
};
