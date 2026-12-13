import type { LucideIcon } from 'lucide-react';
import { Zap, Coffee, Croissant } from 'lucide-react';

import heroImage from '../assets/images/hero-shop.jpg';
import breakfastImage from '../assets/images/breakfast-spread.jpg';
import pourOverImage from '../assets/images/pour-over.jpg';
import flatWhiteImage from '../assets/images/flat-white.jpg';

/*
 * All Home page content lives here, not inside the components.
 * Anything marked PLACEHOLDER comes from the Stitch design and is NOT confirmed by the client.
 */

export interface HeroFeature {
  icon: LucideIcon;
  title: string;
  text: string;
}

export const hero = {
  badge: 'Artisanal Micro-Roastery & Slow Bakery',
  headline: 'Artisanal Coffee & Crafted Bites,',
  headlineAccent: 'Baked Fresh Daily.',
  text: 'Locally sourced beans roasted with care, paired with oven-warm sourdough pastries and hearty brunch bowls. Order for table pickup or instant delivery.',
  primaryCta: { label: 'Explore Menu', to: '/menu' },
  secondaryCta: { label: 'Daily Specials', to: '/menu' }, // TODO: no "specials" page yet
  image: heroImage,
  imageAlt: 'Busy artisanal coffee shop with fresh bread and pastries on display',
};

export const heroFeatures: HeroFeature[] = [
  { icon: Zap, title: '15 Min Pickup', text: 'Table ready or counter to-go' },
  { icon: Coffee, title: 'Single Origin Roasts', text: 'Directly sourced ethical lots' },
  { icon: Croissant, title: 'Freshly Baked at 6 AM', text: 'Wild-yeast 36-hr sourdough' },
];

export interface CounterCardData {
  title: string;
  text: string;
  badge: string;
  image: string;
  imageAlt: string;
  to: string;
}

export const counter = {
  eyebrow: 'Order Ahead for Pickup',
  title: "Explore Today's Counter",
  linkLabel: 'View full printed menu',
  linkTo: '/menu',
};

export const dailySpecialsContent = {
  eyebrow: 'Brew & Bite',
  title: 'Daily Specials',
  linkLabel: 'Explore the menu',
  emptyMessage: 'No daily specials are available right now.',
};

export const counterCards: CounterCardData[] = [
  {
    title: 'Slow-Laminated Pastries',
    text: 'Wild yeast croissants, cardamom morning buns, seasonal stone fruit galettes.',
    badge: 'Oven Pull: 7:00 AM',
    image: breakfastImage,
    imageAlt: 'Croissant and a latte on a rustic wooden table',
    to: '/menu',
  },
  {
    title: 'Conscious Pour-Overs & Espresso',
    text: 'Direct-trade light roasts, silky cortados, house-made lavender honey lattes.',
    badge: 'Filter & Pulls',
    image: pourOverImage,
    imageAlt: 'Barista pouring hot water over a pour-over coffee dripper',
    to: '/menu',
  },
  {
    title: 'Sourdough Toasts & Savory',
    text: '36-hour country loaves, avocado with fermented chili oil, seasonal soup bowls.',
    badge: 'Warm Kitchen',
    image: flatWhiteImage, // TODO: replace with a toast / savory photo (none in the design files)
    imageAlt: 'Flat white coffee with latte art on a wooden table',
    to: '/menu',
  },
];

export const craft = {
  eyebrow: 'The Slow Craft',
  title: "Every cup has a farmer's name. Every loaf has a 3-day journey.",
  text: 'We partner exclusively with independent micro-farms across Huila, Nyeri, and Sidama, paying well above fair-market wages. Back home in our brick-lined kitchen, our bread dough ferments for 36 unhurried hours before meeting the stone deck oven.', // PLACEHOLDER copy, needs client approval
  image: pourOverImage,
  imageAlt: 'Barista pouring hot water over a hand-crafted pour-over dripper',
  badge: 'Origin Batch: Lot #412',
  stats: [
    { value: '36 Hrs', label: 'Cold Ferment' },
    { value: '100%', label: 'Traceable Green' },
    { value: 'Zero', label: 'Bleached Additives' },
  ],
  linkLabel: 'Read our full sourcing manifesto',
  linkTo: '/about',
};

export interface LocationAmenity {
  icon: LucideIcon;
  text: string;
}

export const location = {
  eyebrow: 'Find Brew & Bite',
  name: 'Brew & Bite',
  description: 'Demo project location in Downtown Cairo. This sample pin does not represent a real shop branch.',
  amenities: [] as LocationAmenity[],
  directionsLabel: 'Get Directions',
  directionsUrl: 'https://www.google.com/maps/search/?api=1&query=30.0444%2C31.2357',
  mapEmbedUrl: 'https://www.openstreetmap.org/export/embed.html?bbox=31.2257%2C30.0344%2C31.2457%2C30.0544&layer=mapnik&marker=30.0444%2C31.2357',
};
