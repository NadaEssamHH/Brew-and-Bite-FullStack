import { StoryHero } from '../components/about/StoryHero';
import { StoryContent } from '../components/about/StoryContent';
import { CraftStats } from '../components/about/CraftStats';
import { StoryCta } from '../components/about/StoryCta';

export const About = () => {
  return (
    <div
      className="bg-canvas"
    >
      <StoryHero />
      <StoryContent />
      <CraftStats />
      <StoryCta />
    </div>
  );
};
