import type { LucideIcon } from 'lucide-react';
import { Coffee, Croissant, Factory, Globe, Store, UtensilsCrossed, Clock } from 'lucide-react';

import pourOverImage from '../assets/images/pour-over.jpg';
import breakfastImage from '../assets/images/breakfast-spread.jpg';
import heroShopImage from '../assets/images/hero-shop.jpg';   // ← جديد
import flatWhiteImage from '../assets/images/flat-white.jpg'; // ← جديد
import sourdoughImage from '../assets/images/Heritage Seeded Sourdough.jpg';
/*
 * Our Story content.
 * IMPORTANT: all the story text below is draft copy written by the design tool.
 * Claims such as "65% above fair-trade", the origins, and the grains are NOT verified.
 * The owner (and head baker / head roaster) must supply or approve the real copy.
 */

export const storyHero = {
  image: pourOverImage,
  imageAlt: 'Pour-over specialty coffee dripping into a glass carafe in warm bakery lighting',
  eyebrow: 'Specialty Roastery & Bakehouse',
  caption: 'The Morning Hearth • 5:00 AM Daily Fermentation',
};

export const storyIntro = {
  eyebrow: 'Artisanal Ethos',
  title: 'Rooted in Grain & Flame',
  text: 'Slow fermentation, ethically sourced micro-lots, and the quiet devotion of morning craft.',
};

export interface StoryChapterData {
  label: string;
  title: string;
  paragraphs: string[];
  icon: LucideIcon;
  image?: string;
  imageAlt?: string;
}

export const storyChapters: StoryChapterData[] = [
  {
    label: 'Chapter One',
    title: 'The Milling & The Sourdough Heritage',
    icon: Croissant,
    image: sourdoughImage,
    imageAlt: 'Seeded sourdough loaf sliced on a wooden board',
    paragraphs: [
      'Every loaf begins twenty-four hours before the hearth is lit. We partner exclusively with regional organic mills to source identity-preserved heritage grains—spelt, khorasan, and hard red winter wheat—milled slowly between granite stones to protect delicate aromatic oils.',
      'Our wild levain starter has been nurtured through four seasons, adapting to temperature, ambient river humidity, and the subtle microbial terroir of our Mill District bakery. Nothing is rushed; every crumb is born from patience.',
    ],
  },
  {
    label: 'Chapter Two',
    title: 'Single-Origin Coffee Sourcing & Ethical Roasting',
    icon: Coffee,
    paragraphs: [
      'Great coffee is agriculture before it is beverage. We travel directly to high-altitude washing stations in Huila, Yirgacheffe, and Tarrazú to contract lots directly from independent family producers. We pay an average of 65% above fair-trade floor prices.',
      'In our cast-iron drum roaster, each harvest profile is gently developed to preserve native florals, vibrant stone fruit acidity, and unmasked regional character.',
    ],
  },
];

export const storyInterlude = {
  image: breakfastImage,
  imageAlt: 'Flaky croissant and latte art on a rustic wooden table',
  overlayTitle: 'Laminated Viennoiserie & Morning Table',
  caption: 'Cultured Normandy butter folded forty-eight times into cold-rested brioche dough.',
};

export interface StoryPhotoData {
  title: string;
  icon: LucideIcon;
  caption: string;
  tag: string;
  image?: string;
}

export const storyVisualArchives = {
  eyebrow: 'Visual Archives',
  title: 'Moments From the Hearth & Lab',
};

export const storyPhotos: StoryPhotoData[] = [
  {
    title: 'Head Baker in Motion',
    icon: Croissant,
    caption: 'Morning Laminations • 4:15 AM',
    tag: 'Photo #1',
    image: pourOverImage,
  },
  {
    title: 'Drum Roaster & Lot Inspection',
    icon: Factory,
    caption: 'Sensory Cupping Lab • Lot #084',
    tag: 'Photo #2',
    image: flatWhiteImage,
  },
  {
    title: 'Producer Partner Portrait',
    icon: Globe,
    caption: 'Finca La Esperanza • Harvest 2024',
    tag: 'Photo #3',
    image: heroShopImage,
  },
];

export const tenets = {
  eyebrow: 'Uncompromising Standards',
  title: 'Our Three Craft Tenets',
  items: [
    {
      title: '36-Hour Wild Fermentation',
      text: 'Zero commercial yeasts, dough conditioners, or industrial shortcuts. We respect natural lactic enzymatic breakdown for superior digestibility and rich, complex crumb texture.',
    },
    {
      title: 'Direct Farm Transparency',
      text: '100% traceable single-origin harvests. We foster long-term equitable relationships directly with smallholders, ensuring living wages and regenerative agronomy.',
    },
    {
      title: 'Daily Hearth Freshness',
      text: 'Baked fresh every sunrise, never day-old. Any unsold evening loaves are donated nightly to local community kitchens within the Mill District.',
    },
  ],
};

export const storyCta = {
  icon: Store,
  title: 'Come Smell the Morning Bake',
  text: 'Step into our Mill District flagship. Watch the stone mill turn, hear the espresso pull, and share a warm table.',
  primary: { label: "Explore Today's Menu", to: '/menu', icon: UtensilsCrossed },
  secondary: { label: 'Find Our Roastery & Hours', to: '/location', icon: Clock },
};

