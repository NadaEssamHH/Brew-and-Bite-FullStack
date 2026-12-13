import { translate } from '../../context/LanguageContext';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { location } from '../../data/homeData';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';

export const LocationPreview = () => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduceMotion ? 0 : 0.35, ease: 'easeOut' }}
      className="bg-canvas px-4 pb-14 sm:px-8 lg:px-12 lg:pb-16"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="grid gap-5 overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-oat md:grid-cols-12 md:items-stretch">
          <div className="flex flex-col justify-between gap-6 p-8 md:col-span-5 lg:p-10">
            <div className="flex flex-col gap-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-secondary">{translate(location.eyebrow)}</p>
              <h3 className="font-display text-[1.35rem] font-semibold text-primary sm:text-[1.5rem]">
                {translate(location.name)}
              </h3>
              <p className="text-[13px] leading-relaxed text-cocoa">{translate(location.description)}</p>
            </div>

            <ul className="flex flex-col gap-3">
              {location.amenities.map((item) => (
                <li key={translate(item.text)} className="flex items-center gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary/10">
                    <item.icon className="size-4 text-secondary" aria-hidden="true" />
                  </span>
                  <span className="text-[13px] text-primary">{translate(item.text)}</span>
                </li>
              ))}
            </ul>

            {location.directionsUrl ? (
              <a
                href={location.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-2 rounded-xl border border-oat bg-chip px-5 py-2.5 text-[13px] font-bold text-primary transition-colors hover:border-secondary hover:bg-surface"
              >
                {translate(location.directionsLabel)}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            ) : (
              <p className="text-xs font-medium text-cocoa">{translate("Location details are being confirmed.")}</p>
            )}
          </div>

          {/* Map: shows the Google Maps embed when mapEmbedUrl is filled, otherwise a placeholder */}
          <div className="relative min-h-[320px] overflow-hidden bg-[#e8e3db] md:col-span-7 md:min-h-0">
            {location.mapEmbedUrl ? (
              <>
                <iframe
                  title={`${translate(location.name)} demo location in Downtown Cairo`}
                  src={location.mapEmbedUrl}
                  className="absolute inset-0 h-full min-h-[320px] w-full border-0 md:min-h-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
                <span className="absolute left-4 top-4 z-10 rounded-full border border-white/80 bg-surface/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-primary shadow-card">{translate("\n                  Demo location · Downtown Cairo\n                ")}</span>
              </>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center overflow-hidden p-5 sm:p-8">
                <div aria-hidden="true" className="absolute inset-0 opacity-70">
                  <div className="absolute -left-10 top-[22%] h-8 w-[120%] rotate-[-13deg] border-y-[5px] border-white/90 bg-[#ded8ce]" />
                  <div className="absolute -left-10 top-[66%] h-10 w-[120%] rotate-[8deg] border-y-[5px] border-white/90 bg-[#ded8ce]" />
                  <div className="absolute left-[28%] top-[-25%] h-[150%] w-9 rotate-[17deg] border-x-[5px] border-white/90 bg-[#ded8ce]" />
                  <div className="absolute right-[22%] top-[-20%] h-[140%] w-7 rotate-[-8deg] border-x-[5px] border-white/90 bg-[#ded8ce]" />
                  <div className="absolute left-[8%] top-[44%] h-12 w-20 rounded-xl bg-[#d7dfd0]" />
                  <div className="absolute right-[6%] top-[12%] h-14 w-24 rounded-xl bg-[#d7dfd0]" />
                  <div className="absolute bottom-[7%] right-[34%] h-10 w-20 rounded-xl bg-[#d7dfd0]" />
                </div>
                <div className="relative z-10 max-w-sm rounded-2xl border border-white/80 bg-surface/95 p-6 text-center shadow-raised backdrop-blur-sm sm:p-8">
                  <span className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-secondary/10 text-secondary">
                    <MapPin className="size-6" aria-hidden="true" />
                  </span>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-secondary">{translate("Map preview")}</p>
                  <h4 className="mt-2 font-display text-lg font-semibold text-primary">{translate("Exact location coming soon")}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-cocoa">
                    We&apos;re confirming the shop address. The verified map and directions will appear here soon.
                  </p>
                  <Link to="/location" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-secondary underline-offset-4 hover:underline">{translate("\n                    View location details\n                    ")}<ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.section>
  );
};
