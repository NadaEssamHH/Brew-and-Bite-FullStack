import { translate } from '../../context/LanguageContext';
import { Link } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';
import { useFavorites } from '../../hooks/useFavorites';
import { MenuGrid } from '../menu/MenuGrid';
import { dailySpecialsContent } from '../../data/homeData';

// TODO: Match this section to the approved screen design when design references are added to the project.
export const DailySpecialsSection = () => {
  const { menuItems } = useCart();
  const { favoriteIds, toggleFavorite } = useFavorites();
  const specials = menuItems.filter(item => item.isSpecial && item.available).slice(0, 3);

  return <section className="mx-auto max-w-7xl space-y-2 px-4 py-12 sm:px-6 lg:px-8">
    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-oat pb-4">
      <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">{translate(dailySpecialsContent.eyebrow)}</p><h2 className="mt-1 font-display text-3xl font-bold text-primary">{translate(dailySpecialsContent.title)}</h2></div>
      <Link to="/menu" className="text-sm font-semibold text-secondary underline-offset-4 hover:underline">{translate(dailySpecialsContent.linkLabel)}</Link>
    </div>
    {specials.length > 0 ? (
      <MenuGrid items={specials} favoriteIds={favoriteIds} onToggleFavorite={toggleFavorite} />
    ) : (
      <p className="py-8 text-center text-sm text-cocoa">{translate(dailySpecialsContent.emptyMessage)}</p>
    )}
  </section>;
};
