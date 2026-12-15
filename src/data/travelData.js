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
    title: 'New Delhi (DEL) → Chandigarh (IXC)',
    subtitle: 'Morning nonstop • 1h 05m • Standard baggage included',
    price: '₹3,450',
    badge: 'Morning Deal',
    offlineNote: 'E-ticket & PNR available offline at airport gate',
  },
  {
    id: 'flight-del-kullu',
    category: 'flights',
    title: 'New Delhi (DEL) → Kullu-Manali (KUU)',
    subtitle: 'Scenic mountain flight • 1h 20m • Direct',
    price: '₹5,890',
    badge: 'Fastest to Hills',
    offlineNote: 'Terminal & boarding info cached on phone',
  },
];

export const SAMPLE_BOOKINGS = [
  {
    id: 'MMY-CAB-4821',
    type: 'Cab Booking',
    title: 'Una → Shimla Outstation Sedan',
    date: 'Tomorrow • 07:30 AM Pickup',
    status: 'Confirmed',
    details: 'Driver: Rajesh Sharma (+91 98160-00112) • Dzire HP-20-AB-1142',
    location: 'Pickup: Main Bus Stand Road, Una (HP)',
    paidStatus: 'Advance paid via UPI • Balance due at drop',
  },
  {
    id: 'MMY-HTL-9034',
    type: 'Hotel Stay',
    title: 'Pine Valley Homestay, Manali',
    date: '18 Dec – 20 Dec • 2 Nights',
    status: 'Confirmed',
    details: 'Room: Deluxe Valley View (2 Guests) • Check-in 12:00 PM',
    location: 'Old Manali Road, Near Manu Temple, Manali',
    paidStatus: 'Fully Paid • Apply promo WELCOME10 applied',
  },
  {
    id: 'MMY-FLT-3107',
    type: 'Domestic Flight',
    title: 'DEL → IXC (Chandigarh)',
    date: '21 Dec • 09:15 AM Departure',
    status: 'Ticket Issued',
    details: 'PNR: X7M9K2 • Terminal 2 • Seat 14A',
    location: 'Indira Gandhi International Airport, New Delhi',
    paidStatus: 'E-Ticket saved for offline gate access',
  },
];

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
