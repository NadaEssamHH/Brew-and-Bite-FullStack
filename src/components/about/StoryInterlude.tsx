import { translate } from '../../context/LanguageContext';
import { motion } from 'framer-motion';
import { storyInterlude } from '../../data/storyData';

export const StoryInterlude = () => {
  return (
    <motion.figure
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="mx-auto w-full max-w-4xl px-4 py-4 sm:px-6"
    >
      <div className="group relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-chip shadow-raised ring-1 ring-oat lg:aspect-[21/9]">
        <img
          src={storyInterlude.image}
          alt={translate(storyInterlude.imageAlt)}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 flex items-end bg-linear-to-t from-primary/80 via-primary/20 to-transparent p-5 sm:p-8">
          <div className="space-y-1">
            <p className="font-display text-[1.2rem] font-medium text-white sm:text-[1.45rem]">
              {translate(storyInterlude.overlayTitle)}
            </p>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-[12px] italic text-cocoa">
        {translate(storyInterlude.caption)}
      </figcaption>
    </motion.figure>
  );
};
