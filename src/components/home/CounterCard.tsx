import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { CounterCardData } from '../../data/homeData';
import { useLanguage } from '../../context/LanguageContext';

// A single card. The data arrives through "props" (here: one prop called card).
interface CounterCardProps {
  card: CounterCardData;
}

export const CounterCard = ({ card }: CounterCardProps) => {
  const { t } = useLanguage();
  return (
    <Link
      to={card.to}
      className="group flex flex-col gap-4 overflow-hidden rounded-2xl bg-surface p-4 shadow-card ring-1 ring-oat transition-shadow hover:shadow-raised"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-chip">
        <img
          src={card.image}
          alt={t(card.imageAlt)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-2.5 top-2.5 rounded-full bg-surface/90 px-2.5 py-1 text-[10px] font-bold text-primary backdrop-blur-sm">
          {t(card.badge)}
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-[17px] font-semibold leading-snug text-primary transition-colors group-hover:text-secondary">
            {t(card.title)}
          </h3>
          <ArrowUpRight className="mt-1 size-4 shrink-0 text-cocoa" aria-hidden="true" />
        </div>
      <p className="text-[13px] leading-relaxed text-cocoa">{t(card.text)}</p>
      </div>
    </Link>
  );
};
