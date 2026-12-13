import { translate } from '../../context/LanguageContext';
import { motion, useReducedMotion } from 'framer-motion';
import type { StoryChapterData } from '../../data/storyData';

interface StoryChapterProps {
  chapter: StoryChapterData;
}

export const StoryChapter = ({ chapter }: StoryChapterProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: reduceMotion ? 0 : 0.55, ease: 'easeOut' }}
      className={`mx-auto grid w-full grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 lg:gap-12 lg:px-8 ${
        chapter.image ? 'max-w-7xl lg:grid-cols-2' : 'max-w-4xl'
      }`}
    >
      {chapter.image && (
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, x: -24, scale: 0.98 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, x: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reduceMotion ? 0 : 0.65, delay: reduceMotion ? 0 : 0.08, ease: 'easeOut' }}
          className="group relative order-2 aspect-[16/10] overflow-hidden rounded-2xl bg-chip shadow-raised ring-1 ring-oat lg:order-1"
        >
          <img
            src={chapter.image}
            alt={translate(chapter.imageAlt || chapter.title)}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        </motion.div>
      )}

      <article className={`py-2 ${chapter.image ? 'order-1 lg:order-2' : ''}`}>
        <div className="mb-4 flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary/10 text-secondary" aria-hidden="true">
            <chapter.icon className="size-5" />
          </span>
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-secondary">
            {translate(chapter.label)}
          </span>
        </div>

        <h2 className="mb-5 font-display text-[1.55rem] font-semibold leading-snug text-primary sm:text-[1.9rem]">
          {translate(chapter.title)}
        </h2>

        <div className="max-w-2xl space-y-4 text-[15px] leading-[1.8]">
          {chapter.paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className={index === 0 ? 'text-primary' : 'text-cocoa'}
            >
              {translate(paragraph)}
            </p>
          ))}
        </div>
      </article>
    </motion.section>
  );
};
