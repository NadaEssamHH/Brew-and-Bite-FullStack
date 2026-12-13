import { Hero } from '../components/home/Hero';
import { CounterSection } from '../components/home/CounterSection';
import { CraftSection } from '../components/home/CraftSection';
import { LocationPreview } from '../components/home/LocationPreview';
import { DailySpecialsSection } from '../components/home/DailySpecialsSection';

export const Home = () => {
  return (
    <>
      <Hero />
      <DailySpecialsSection />
      <CounterSection />
      <CraftSection />
      <LocationPreview />
    </>
  );
};
