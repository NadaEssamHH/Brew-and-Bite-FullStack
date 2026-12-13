/** Confirm these business details with the owner before publishing the site. */
export const STORE_LOCATION = {
  name: 'Brew & Bite',
  // Clearly labeled sample pin for this fictional graduation project; replace before representing a real shop.
  address: 'Demo pin — Downtown Cairo, Egypt (not a real branch address)',
  phone: '',
  email: '',
  googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=30.0444%2C31.2357',
  // Daily 7 AM–9 PM is the availability window confirmed in the project brief.
  openingHours: [{ days: 'Daily', hours: '7:00 AM – 9:00 PM', isOpen: true }],
  amenities: [] as string[],
} as const;
