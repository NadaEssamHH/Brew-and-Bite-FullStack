import { translate } from '../../context/LanguageContext';
import { motion } from 'framer-motion';
import { tenets } from '../../data/storyData';

// "Our Three Craft Tenets": the numbers 01 / 02 / 03 are generated from the array position.
export const CraftStats = () => {
  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6">
      <div className="mb-5">
        <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-secondary">
          {translate(tenets.eyebrow)}
        </span>
        <h2 className="mt-1 font-display text-[1.4rem] font-semibold text-primary sm:text-[1.65rem]">
          {translate(tenets.title)}
        </h2>
      </div>

      <div className="space-y-3.5">
        {tenets.items.map((item, index) => (
          <motion.div
            key={translate(item.title)}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-30px' }}
            transition={{ duration: 0.4, delay: index * 0.08, ease: 'easeOut' }}
            className="flex items-start gap-4 rounded-2xl bg-surface p-5 shadow-card ring-1 ring-oat transition-all duration-300 hover:shadow-raised hover:ring-secondary/40 sm:gap-5 sm:p-6"
          >
            <div className="grid size-12 shrink-0 place-items-center rounded-full bg-chip ring-1 ring-oat">
              <span className="font-display text-[1.1rem] font-bold text-secondary">
                {String(index + 1).padStart(2, '0')}
              </span>
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-[1.1rem] font-semibold text-primary">
                {translate(item.title)}
              </h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-cocoa">{translate(item.text)}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};
