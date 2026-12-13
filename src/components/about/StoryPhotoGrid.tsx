import { translate } from '../../context/LanguageContext';
import { motion } from 'framer-motion';
import { storyPhotos, storyVisualArchives } from '../../data/storyData';
export const StoryPhotoGrid = () => {
  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-secondary">
            {translate(storyVisualArchives.eyebrow)}
          </span>
          <h2 className="mt-1 font-display text-[1.4rem] font-semibold text-primary sm:text-[1.65rem]">
            {translate(storyVisualArchives.title)}
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {storyPhotos.map((photo, index) => (
          <motion.div
            key={translate(photo.title)}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-30px' }}
            transition={{ duration: 0.4, delay: index * 0.08, ease: 'easeOut' }}
            className="group flex flex-col justify-between overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-oat transition-all duration-300 hover:-translate-y-0.5 hover:shadow-raised"
          >
            {/* with a real photo: show it. Without one: show an icon placeholder card */}
            {photo.image ? (
              <div className="overflow-hidden bg-chip">
                <img
                  src={photo.image}
                  alt={translate(photo.title)}
                  className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            ) : (
              <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-chip p-5 text-center">
                <div className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-dashed border-oat/90 bg-canvas/70 p-4 transition-colors group-hover:border-secondary/40">
                  <div className="mb-2.5 grid size-12 place-items-center rounded-full bg-oat text-secondary transition-transform duration-300 group-hover:scale-105">
                    <photo.icon className="size-6" aria-hidden="true" />
                  </div>
                  <span className="text-[13px] font-bold text-primary">{translate(photo.title)}</span>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 border-t border-oat/70 px-4 py-3.5">
              <span className="text-[12px] font-medium text-cocoa">{translate(photo.caption)}</span>
              <span className="shrink-0 rounded-full bg-chip px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-secondary">
                {translate(photo.tag)}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};
