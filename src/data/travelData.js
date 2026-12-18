/**
 * Initial catalog, sample bookings, and support policies for Makes My Yatra.
 * In Lesson 3 we will store these in SQLite for true offline persistence.
 */
export const COMPANY_INFO = {
  name: 'Makes My Yatra',
  tagline: 'Cheap, Safe and Easy Travel',
  headquarters: 'Una, Himachal Pradesh, India',
  phone: '+91 9805795525',
  helpdeskEmail: 'helpdesk@makesmyyatra.com',
  supportEmail: 'support@makesmyyatra.com',
  promoCode: 'WELCOME10',
};

/**
 * Builds a Google Maps search URL for a hotel or stay location.
 */
export function getGoogleMapsUrl(title, mapQuery) {
  const cleanTitle = String(title || '').trim();
  const rawQuery = mapQuery || (cleanTitle ? `${cleanTitle}, India` : 'India');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(rawQuery)}`;
}

export const TRAVEL_CATALOG = [
  {
    id: 'cab-una-chd',
    category: 'cabs',
    title: 'Una → Chandigarh (One-Way Sedan)',
    subtitle: 'Pickup at doorstep • AC Sedan • Verified hill driver',
    price: '₹2,199',
    badge: 'Popular Route',
    offlineNote: 'Driver & route sheet saved offline for highway dead zones',
  },
  {
    id: 'cab-del-manali',
    category: 'cabs',
    title: 'Delhi → Manali (Outstation SUV)',
    subtitle: 'Innova / Ertiga • Experienced mountain route specialist',
    price: '₹8,499',
    badge: 'Hill Special',
    offlineNote: 'Includes Mandi–Kullu offline checkpoint details',
  },
  {
    id: 'cab-shimla-local',
    category: 'cabs',
    title: 'Shimla Local 8 Hr / 80 Km Package',
    subtitle: 'Kufri, Mall Road drop & sightseeing rental',
    price: '₹1,850',
    badge: 'Hourly Rental',
    offlineNote: 'Pickup timing & fare breakup cached on device',
  },
  {
    id: 'hotel-manali-pine',
    category: 'hotels',
    title: 'Pine Valley Homestay, Manali',
    subtitle: 'Mountain view rooms • Free parking • Breakfast included',
    price: '₹2,400 / night',
    badge: 'Early Bird',
    offlineNote: 'Check-in voucher & directions stay accessible offline',
  },
  {
    id: 'hotel-shimla-ridge',
    category: 'hotels',
    title: 'Himalayan Ridge Resort, Shimla',
    subtitle: 'Long Stay Deal • Family suites near Mall Road',
    price: '₹3,250 / night',
    badge: 'Long Stay Deal',
    offlineNote: 'Hotel reception phone & address cached offline',
  },
  {
    id: 'hotel-goa-cove',
    category: 'hotels',
    title: 'Palm Cove Boutique Stay, North Goa',
    subtitle: '5 min walk to beach • Instant confirmation',
    price: '₹2,999 / night',
    badge: 'Instant Confirm',
    offlineNote: 'Voucher & booking ID saved locally',
  },
  {
    id: 'flight-del-ixc',
    category: 'flights',
    region: 'domestic',
    destination: 'Chandigarh (IXC)',
    title: 'New Delhi (DEL) → Chandigarh (IXC)',
    subtitle: 'Morning nonstop • 1h 05m • Standard baggage included',
    price: '₹3,450',
    badge: 'Morning Deal',
    offlineNote: 'E-ticket & PNR available offline at airport gate',
  },
  {
    id: 'flight-ixc-del',
    category: 'flights',
    region: 'domestic',
    destination: 'New Delhi (DEL)',
    title: 'Chandigarh (IXC) → New Delhi (DEL)',
    subtitle: 'Daily nonstop • 1h 05m • Major international hub',
    price: '₹3,290',
    badge: 'Popular Hub',
    offlineNote: 'Terminal & boarding info cached offline',
  },
  {
    id: 'flight-del-kullu',
    category: 'flights',
    region: 'domestic',
    destination: 'Kullu-Manali (KUU)',
    title: 'New Delhi (DEL) → Kullu-Manali (KUU)',
    subtitle: 'Scenic mountain flight • 1h 20m • Direct',
    price: '₹5,890',
    badge: 'Fastest to Hills',
    offlineNote: 'Terminal & boarding info cached on phone',
  },
  {
    id: 'flight-intl-dxb',
    category: 'flights',
    region: 'international',
    destination: 'Dubai (DXB)',
    title: 'New Delhi (DEL) → Dubai (DXB)',
    subtitle: 'International • Nonstop • UAE tourist favorite',
    price: '₹14,900',
    badge: 'International',
    offlineNote: 'Passport checklist, PNR & terminal cached offline',
  },
  {
    id: 'flight-intl-ist',
    category: 'flights',
    region: 'international',
    destination: 'Istanbul (IST)',
    title: 'New Delhi (DEL) → Istanbul (IST)',
    subtitle: 'International • Europe & Turkey gateway',
    price: '₹28,400',
    badge: 'International',
    offlineNote: 'Boarding pass & visa reminder saved offline',
  },
  {
    id: 'flight-intl-lon',
    category: 'flights',
    region: 'international',
    destination: 'London (LON)',
    title: 'New Delhi (DEL) → London (LON)',
    subtitle: 'International • Heathrow nonstop • UK route',
    price: '₹42,500',
    badge: 'International',
    offlineNote: 'PNR, baggage allowance & gate info cached offline',
  },
  {
    id: 'flight-intl-nyc',
    category: 'flights',
    region: 'international',
    destination: 'New York (NYC)',
    title: 'New Delhi (DEL) → New York (NYC)',
    subtitle: 'International • JFK direct & 1-stop options',
    price: '₹58,900',
    badge: 'International',
    offlineNote: 'Itinerary & transit details saved offline',
  },
  {
    id: 'flight-intl-mow',
    category: 'flights',
    region: 'international',
    destination: 'Moscow (MOW)',
    title: 'New Delhi (DEL) → Moscow (MOW)',
    subtitle: 'International • Direct & connecting fares',
    price: '₹34,200',
    badge: 'International',
    offlineNote: 'E-ticket & arrival terminal cached offline',
  },
  {
    id: 'flight-intl-las',
    category: 'flights',
    region: 'international',
    destination: 'Las Vegas (LAS)',
    title: 'New Delhi (DEL) → Las Vegas (LAS)',
    subtitle: 'International • 1-stop US tourist route',
    price: '₹64,500',
    badge: 'International',
    offlineNote: 'Layover details & PNR saved offline',
  },
];

export const SITE_OFFERS = [
  {
    id: 'offer-welcome10',
    emoji: '🎁',
    badge: 'Coupon Deal',
    title: 'Flat Discount / Special Offers',
    subtitle: 'Tap to copy code: WELCOME10',
    promoCode: 'WELCOME10',
    accentBg: '#fffbeb',
    accentBorder: '#fde68a',
    badgeText: '#d97706',
    route: { pathname: '/service/[tab]', params: { tab: 'hotels' } },
  },
  {
    id: 'offer-early-bird',
    emoji: '📅',
    badge: 'Advance Savings',
    title: 'EARLY BIRD: Flat 10% OFF!',
    subtitle: 'Auto-applied for bookings made 7+ days ahead',
    accentBg: '#eff6ff',
    accentBorder: '#bfdbfe',
    badgeText: '#2563eb',
    route: { pathname: '/service/[tab]', params: { tab: 'hotels' } },
  },
  {
    id: 'offer-long-stay',
    emoji: '🏔️',
    badge: 'Long Stay Deal',
    title: 'LONG VACATION: Flat 15% OFF!',
    subtitle: 'Auto-applied on reservations of 3+ nights',
    accentBg: '#ecfdf5',
    accentBorder: '#a7f3d0',
    badgeText: '#059669',
    route: { pathname: '/service/[tab]', params: { tab: 'hotels' } },
  },
  {
    id: 'offer-cabs-live',
    emoji: '🚗',
    badge: 'Cabs Now Live',
    title: 'Airport & Outstation Cabs',
    subtitle: 'Verified drivers • Transparent pricing',
    accentBg: '#faf5ff',
    accentBorder: '#e9d5ff',
    badgeText: '#9333ea',
    route: { pathname: '/service/[tab]', params: { tab: 'outstation-cabs' } },
  },
];

export const SAMPLE_BOOKINGS = [];

export const CANCELLATION_RULES = [
  {
    service: 'Cab Bookings',
    rules: [
      '100% refund on advance if cancelled at least 24 hours before pickup.',
      '50% refund on advance if cancelled at least 12 hours before pickup.',
      'No refund if cancelled less than 12 hours before pickup.',
      '100% refund within 3–5 working days if cancelled by driver or company.',
    ],
  },
  {
    service: 'Flight Bookings',
    rules: [
      'Airline cancellation rules apply plus ₹300 Makes My Yatra service fee.',
      'Eligible refunds are credited within 5–7 working days after airline settlement.',
    ],
  },
];

export const PORTAL_PAGES = {
  'list-property': {
    title: 'List Your Property',
    subtitle: 'Grow your business with Makes My Yatra',
    url: 'https://makesmyyatra.com/partner/register/',
    actionLabel: 'Open Partner Registration',
    highlights: [
      'List hotels, luxury resorts, boutique properties, heritage stays, and budget homestays.',
      'Connect with travelers booking across Himachal Pradesh, Chandigarh, Delhi, and pan-India.',
      'Manage room availability, rates, and check-ins through the partner dashboard.',
      'Need onboarding assistance? Call +91 9805795525 or email helpdesk@makesmyyatra.com.',
    ],
  },
  'mmy-sathi': {
    title: 'MMY Sathi',
    subtitle: 'Partner & Property Operator Portal',
    url: 'https://makesmyyatra.com/partner/login/',
    actionLabel: 'Open MMY Sathi Login',
    highlights: [
      'Sign in to view upcoming guest reservations and cab/stay assignments.',
      'Update property inventory, seasonal pricing, and instant booking confirmations.',
      'Dedicated partner support available from our Una, Himachal Pradesh headquarters.',
    ],
  },
  'customer-login': {
    title: 'Customer Sign In',
    subtitle: 'Access your Makes My Yatra account',
    url: 'https://makesmyyatra.com/portal/login/',
    actionLabel: 'Open Customer Login',
    highlights: [
      'Sign in to view live bookings, invoices, and saved traveler details.',
      'Your saved trips & offline inquiries inside this app stay accessible even without network.',
      'Need account help? Call +91 9805795525 or email helpdesk@makesmyyatra.com.',
    ],
  },
  'track-booking': {
    title: 'Track Booking Live',
    subtitle: 'Real-time booking & PNR lookup',
    url: 'https://makesmyyatra.com/track-booking/',
    actionLabel: 'Track Booking Online',
    highlights: [
      'Check live driver assignment, hotel confirmation, or flight PNR updates.',
      'Previously saved bookings remain cached in My Trips when you are in a no-signal zone.',
      '24×7 helpline: +91 9805795525.',
    ],
  },
  'about-us': {
    title: 'About Us',
    subtitle: 'MakesMyYatra — Cheap, Safe and Easy Travel',
    url: 'https://makesmyyatra.com/about-us/',
    actionLabel: 'View About Us on Website',
    highlights: [
      'Headquartered in Una, Himachal Pradesh, India.',
      'Specializing in regional Himachal, Chandigarh, and Delhi routes plus pan-India stays (Goa, Jaipur, Manali, Shimla, Udaipur, Kerala).',
      'Offering outstation & airport cabs, verified hotels/homestays, and domestic flights.',
      '24×7 customer support: +91 9805795525 • helpdesk@makesmyyatra.com.',
    ],
  },
  'refund-policy': {
    title: 'Refund Policy',
    subtitle: 'Transparent cancellation & refund timelines',
    url: 'https://makesmyyatra.com/refund-policy/',
    actionLabel: 'View Full Policy Online',
    highlights: [
      'Cab Bookings: 100% advance refund if cancelled ≥24h before pickup; 50% if ≥12h; no refund under 12h.',
      'Driver/Company Cancellation: 100% refund processed within 3–5 working days.',
      'Flight Bookings: Airline cancellation fees + ₹300 Makes My Yatra service charge; credited in 5–7 working days after airline settlement.',
      'Refunds go back to original payment method (UPI, Card, Net Banking). Support: support@makesmyyatra.com.',
    ],
  },
};
