import { translate } from '../../context/LanguageContext';
import { motion, useReducedMotion } from 'framer-motion';
import { storyHero, storyIntro } from '../../data/storyData';
import { Coffee } from 'lucide-react';

export const StoryHero = () => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: reduceMotion ? 0 : 0.55, ease: 'easeOut' }}
      className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-4 pb-8 pt-6 sm:px-6 sm:pt-10 lg:grid-cols-2 lg:gap-12 lg:px-8"
    >
      <div className="max-w-2xl">
        <span className="mb-5 grid size-14 place-items-center rounded-2xl bg-secondary/10 text-secondary" aria-hidden="true">
          <Coffee className="size-7" />
        </span>
        <span className="text-[11px] font-bold uppercase tracking-widest text-secondary">
          {translate(storyIntro.eyebrow)}
        </span>
        <h1 className="mt-3 font-display text-[2rem] font-semibold leading-tight text-primary sm:text-[2.5rem]">
          {translate(storyIntro.title)}
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-cocoa sm:text-base">
          {translate(storyIntro.text)}
        </p>
      </div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, x: 24, scale: 0.98 }}
        whileInView={reduceMotion ? undefined : { opacity: 1, x: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: reduceMotion ? 0 : 0.65, delay: reduceMotion ? 0 : 0.08, ease: 'easeOut' }}
        className="group relative aspect-[16/10] overflow-hidden rounded-2xl bg-chip shadow-raised ring-1 ring-oat"
      >
        <img
          src={storyHero.image}
          alt={translate(storyHero.imageAlt)}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-primary/75 to-transparent px-5 pb-4 pt-12">
          <span className="text-[10px] font-bold uppercase tracking-widest text-white/80">
            {translate(storyHero.eyebrow)}
          </span>
          <p className="font-display text-base font-medium text-white sm:text-lg">
            {translate(storyHero.caption)}
          </p>
        </div>
      </motion.div>
    </motion.section>
  );
};
