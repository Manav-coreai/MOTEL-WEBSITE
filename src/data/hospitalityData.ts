export type SpaceCategory = 'hotel' | 'motel' | 'events';

export interface SpaceItem {
  id: string;
  code: string;
  name: string;
  category: SpaceCategory;
  categoryLabel: string;
  rate: number;
  rateUnit: 'night' | 'day';
  sqft: number;
  maxGuests: number;
  bedOrLayout: string;
  wing: string;
  summary: string;
  features: string[];
  image?: string;
  unitsTotal: number;
  baseBookedOffset: number;
}

export interface ServiceItem {
  number: string;
  title: string;
  hours: string;
  availability: string;
  description: string;
  rateNote: string;
}

export type UpdateCategory = 'New Spaces' | 'Dining' | 'Events';

export interface UpdateArticle {
  id: string;
  category: UpdateCategory;
  dateLabel: string;
  readTime: string;
  title: string;
  excerpt: string;
  body: string[];
  scheduleOrMenu: { label: string; detail: string }[];
  linkedAddonId?: string;
  linkedSpaceId?: string;
  image?: string;
}

export interface AddonService {
  id: string;
  name: string;
  description: string;
  price: number;
  billing: 'per_night' | 'flat';
}

export interface BookingDraft {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  spaceId: string;
  addonIds: string[];
}

export interface ReservationRecord {
  confirmationCode: string;
  createdAt: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  notes: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  spaceId: string;
  spaceName: string;
  addons: { id: string; name: string; cost: number }[];
  subtotal: number;
  taxes: number;
  total: number;
}

export const HERO_IMAGE = '/src/assets/images/hero_wayfarer_twilight_1796894940628.jpg';
export const DINER_IMAGE = '/src/assets/images/service_diner_lounge_1796894942063.jpg';
export const POOL_IMAGE = '/src/assets/images/service_courtyard_pool_1796894941237.jpg';

export const SPACES: SpaceItem[] = [
  {
    id: 'cedar-terrace-suite',
    code: 'Suite 01',
    name: 'Cedar Terrace King Suite',
    category: 'hotel',
    categoryLabel: 'Main Hotel',
    rate: 295,
    rateUnit: 'night',
    sqft: 540,
    maxGuests: 3,
    bedOrLayout: '1 King Bed + Daybed',
    wing: 'Upper Limestone Wing',
    summary:
      'Fluted white oak millwork, Belgian linen bedding, and floor-to-ceiling steel doors opening onto a planted private terrace.',
    features: [
      'Private furnished limestone terrace',
      'Deep soaking tub and rainfall shower',
      'Pour-over coffee station and vinyl deck',
      'Acoustic triple-pane glazing',
    ],
    image: '/src/assets/images/space_hotel_suite_1796894940545.jpg',
    unitsTotal: 6,
    baseBookedOffset: 2,
  },
  {
    id: 'courtyard-double-queen',
    code: 'Motel 02',
    name: 'Courtyard Drive-Up Queen',
    category: 'motel',
    categoryLabel: 'Motor Lodge',
    rate: 185,
    rateUnit: 'night',
    sqft: 360,
    maxGuests: 4,
    bedOrLayout: '2 Queen Beds',
    wing: 'Ground Motor Court',
    summary:
      'Step straight from your reserved parking bay through sunlit sliding glass doors into walnut platform beds and terrazzo finishes.',
    features: [
      'Dedicated steps-away parking bay',
      'Direct courtyard and pool deck access',
      '24/7 keypad self check-in',
      'Dog-friendly ground floor layout',
    ],
    image: '/src/assets/images/space_motel_room_1796894941677.jpg',
    unitsTotal: 10,
    baseBookedOffset: 3,
  },
  {
    id: 'timber-glass-pavilion',
    code: 'Event 03',
    name: 'Timber & Glass Pavilion',
    category: 'events',
    categoryLabel: 'Event Venue',
    rate: 1450,
    rateUnit: 'day',
    sqft: 2200,
    maxGuests: 80,
    bedOrLayout: 'Seated 64 · Standing 80',
    wing: 'Pine Grove North',
    summary:
      'Open-span cedar trusses and retractable glass walls designed for architectural dinners, creative offsites, and intimate weddings.',
    features: [
      'Retractable 24-foot courtyard glass wall',
      'Integrated Meyer acoustic audio & projector',
      'Private prep kitchen for catering team',
      'Includes solid oak banquet tables',
    ],
    image: '/src/assets/images/space_event_pavilion_1796894941023.jpg',
    unitsTotal: 1,
    baseBookedOffset: 0,
  },
  {
    id: 'saltwater-pool-deck',
    code: 'Event 04',
    name: 'Heated Courtyard Pool Deck',
    category: 'events',
    categoryLabel: 'Event & Leisure',
    rate: 850,
    rateUnit: 'day',
    sqft: 3400,
    maxGuests: 50,
    bedOrLayout: 'Cocktail Reception 50',
    wing: 'Central Courtyard',
    summary:
      'Travertine sun deck framed by cedar shade pergolas and native olive trees, available for private sunset receptions and wellness mornings.',
    features: [
      'Year-round 84°F mineral saltwater pool',
      'Cedar shade pergola and firepit circle',
      'Direct bar pass-through from Pinehaven Diner',
      'Ambient architectural landscape lighting',
    ],
    image: '/src/assets/images/service_courtyard_pool_1796894941237.jpg',
    unitsTotal: 1,
    baseBookedOffset: 0,
  },
  {
    id: 'corner-loft-king',
    code: 'Suite 05',
    name: 'Corner Loft Suite',
    category: 'hotel',
    categoryLabel: 'Main Hotel',
    rate: 340,
    rateUnit: 'night',
    sqft: 680,
    maxGuests: 4,
    bedOrLayout: '1 King Bed + Sofa Lounge',
    wing: 'Upper Limestone Wing',
    summary:
      'Dual-aspect corner suite with dedicated dining table, soaking tub, and panoramic pine canopy views for extended stays.',
    features: [
      'Separate living lounge with oak work table',
      'Dual-vanity honed travertine bath',
      'Complimentary stocked refreshment larder',
      'Priority late checkout when available',
    ],
    unitsTotal: 4,
    baseBookedOffset: 1,
  },
  {
    id: 'roadside-studio-king',
    code: 'Motel 06',
    name: 'Roadside Studio King',
    category: 'motel',
    categoryLabel: 'Motor Lodge',
    rate: 165,
    rateUnit: 'night',
    sqft: 310,
    maxGuests: 2,
    bedOrLayout: '1 King Bed',
    wing: 'Ground Motor Court',
    summary:
      'Compact architectural motor room engineered for solo travelers and weekend couples seeking zero-friction arrival and quiet sleep.',
    features: [
      'Covered carport right outside your door',
      'Blackout linen drapery and white-noise machine',
      'Fiber Wi-Fi 6 and ergonomic desk nook',
      'Steps from EV charging bays',
    ],
    unitsTotal: 8,
    baseBookedOffset: 2,
  },
];

export const SERVICES: ServiceItem[] = [
  {
    number: '01.',
    title: '24/7 Drive-Up & Digital Key Arrival',
    hours: 'Open 24 Hours',
    availability: 'All Rooms & Suites',
    description:
      'Skip front-desk queues after a late drive. Receive your encrypted door code and bay number by text two hours prior to arrival.',
    rateNote: 'Included with stay',
  },
  {
    number: '02.',
    title: 'Pinehaven Diner & Espresso Bar',
    hours: '07:00 – 23:00 Daily',
    availability: 'Dine-In & Room Delivery',
    description:
      'Wood-fired sourdough tartines, single-origin espresso, and evening natural wines served beneath our pine-tiled bar or straight to your terrace.',
    rateNote: 'À la carte · Breakfast pass $34',
  },
  {
    number: '03.',
    title: 'Level-2 & 150kW Fast EV Bays',
    hours: 'Open 24 Hours',
    availability: '12 Reserved Stalls',
    description:
      'Dedicated solar-shaded charging stalls along the motor court so road-trippers wake up to a full range without detouring.',
    rateNote: '$18 flat overnight reserve',
  },
  {
    number: '04.',
    title: 'Heated Saltwater Pool & Firepit',
    hours: '06:30 – 22:00 Daily',
    availability: 'Registered Guests',
    description:
      'Heated to a steady 84°F year-round with organic Turkish pool towels, cedar sun loungers, and an evening cedar-wood fire circle.',
    rateNote: 'Included with stay',
  },
  {
    number: '05.',
    title: 'Private Event & Retreat Concierge',
    hours: 'Custom Scheduling',
    availability: 'Groups 10 – 80',
    description:
      'Full-property buyouts, custom long-table menus, AV engineering, and group room blocks coordinated by one on-site producer.',
    rateNote: 'Custom venue packages',
  },
  {
    number: '06.',
    title: 'Field Bikes & Overnight Gear Shed',
    hours: '07:00 – 20:00 Daily',
    availability: 'Complimentary Loan',
    description:
      'Borrow custom belt-drive town bicycles, trail maps, Polaroid cameras, or store roof-box luggage and bikes in locked cedar sheds.',
    rateNote: 'Included with stay',
  },
];

export const WHATS_NEW: UpdateArticle[] = [
  {
    id: 'winter-lodge-wing-opening',
    category: 'New Spaces',
    dateLabel: 'December 2026',
    readTime: '3 min read',
    title: 'Six Newly Renovated Cedar Terrace Suites Open in the North Wing',
    excerpt:
      'Our newest architectural wing pairs raw limestone masonry with private courtyard balconies overlooking the firepit pond.',
    body: [
      'After fourteen months of careful restoration with local timber craftspeople, the North Limestone Wing is now welcoming guests. Each of the six Cedar Terrace King Suites features bespoke fluted white oak headboards, acoustic triple-pane steel doors, and private outdoor seating.',
      'Guests staying in the new wing enjoy direct interior access to the Pinehaven Diner as well as priority evening seating around the limestone courtyard firepit.',
    ],
    scheduleOrMenu: [
      { label: 'Floor Area', detail: '540 sq ft interior + 110 sq ft private terrace' },
      { label: 'Availability', detail: 'Open for December & Winter 2027 bookings' },
      { label: 'Included Perks', detail: 'Pour-over coffee bar, rainfall shower, vinyl library' },
    ],
    linkedSpaceId: 'cedar-terrace-suite',
    image: '/src/assets/images/space_hotel_suite_1796894940545.jpg',
  },
  {
    id: 'solstice-supper-series',
    category: 'Dining',
    dateLabel: 'Winter Menu 2026',
    readTime: '4 min read',
    title: 'Winter Hearth Menu & Sunday Long-Table Suppers at Pinehaven Diner',
    excerpt:
      'Chef Maya Alverez debuts wood-roasted root vegetables, smoked trout tartines, and a new low-ABV alpine aperitif list.',
    body: [
      'Every morning starts at 7:00 AM with house-laminated cardamom knots, soft-poached eggs over sourdough, and espresso pulled on our custom La Marzocco bar. By dusk, the room shifts toward candlelit plates meant for sharing after a long highway drive.',
      'Every Sunday at 6:30 PM, the Timber & Glass Pavilion hosts a single 32-seat communal supper featuring local ranch cuts and cellar pairings.',
    ],
    scheduleOrMenu: [
      { label: 'Daily Breakfast & Coffee', detail: '07:00 – 11:30 · Walk-ins & room delivery' },
      { label: 'Evening Hearth & Bar', detail: '17:00 – 23:00 · Reservations suggested' },
      { label: 'Sunday Long-Table', detail: '$68 per guest · Three courses + welcome pour' },
    ],
    linkedAddonId: 'farmhouse-breakfast',
    image: '/src/assets/images/service_diner_lounge_1796894942063.jpg',
  },
  {
    id: 'ev-roadtrip-pass',
    category: 'Events',
    dateLabel: 'Seasonal Program',
    readTime: '2 min read',
    title: 'Twilight Vinyl Sessions & Stargazing Firepit Nights Every Friday',
    excerpt:
      'Pull up, plug into our 150kW fast-charge bays, and unwind beside the central pond with analog records and warm cider.',
    body: [
      'Friday evenings bring local selectors spinning ambient jazz and folk records beside the central stone hearth from 6:00 PM to 10:00 PM. Hotel and motor lodge guests gather with neighbors under clear mountain skies.',
      'Road-trippers arriving in electric vehicles can lock in a dedicated overnight charging stall inside our estimator for effortless morning departures.',
    ],
    scheduleOrMenu: [
      { label: 'Friday Vinyl & Firepit', detail: '18:00 – 22:00 · Complimentary for guests' },
      { label: 'EV Charging Stalls', detail: '8 Level-2 + 4 150kW DC Fast Chargers' },
      { label: 'Courtyard Drinks', detail: 'Spiced orchard cider & pine botanicals' },
    ],
    linkedAddonId: 'ev-fast-charge',
    image: '/src/assets/images/hero_wayfarer_twilight_1796894940628.jpg',
  },
  {
    id: 'winter-pavilion-buyouts',
    category: 'New Spaces',
    dateLabel: 'Group Planning',
    readTime: '3 min read',
    title: '2027 Offsite & Micro-Wedding Dates Now Open for the Timber Pavilion',
    excerpt:
      'Pair full-day access to our 2,200 sq ft glass pavilion with discounted room blocks across both the hotel and motor court.',
    body: [
      'Whether hosting a 25-person executive retreat or an 80-guest celebratory dinner, our Timber & Glass Pavilion opens seamlessly onto the pine grove courtyard. Dedicated catering prep, acoustic sound, and solid oak furnishings are all built in.',
      'Groups booking ten or more rooms across the Hotel and Motor Lodge wings receive complimentary pavilion morning setup and dedicated firepit hours.',
    ],
    scheduleOrMenu: [
      { label: 'Pavilion Capacity', detail: 'Up to 64 seated banquet / 80 standing' },
      { label: 'Room Block', detail: 'Up to 30 rooms across Hotel & Motor Court' },
      { label: 'AV & Furniture', detail: 'Built-in acoustic array + oak dining tables' },
    ],
    linkedSpaceId: 'timber-glass-pavilion',
    image: '/src/assets/images/space_event_pavilion_1796894941023.jpg',
  },
];

export const ADDONS: AddonService[] = [
  {
    id: 'farmhouse-breakfast',
    name: 'Pinehaven Breakfast for Two',
    description: 'Daily sourdough tartines, seasonal fruit, and specialty espresso at the Diner or delivered.',
    price: 34,
    billing: 'per_night',
  },
  {
    id: 'ev-fast-charge',
    name: 'Reserved EV Fast-Charge Bay',
    description: 'Guaranteed overnight access to our 150kW / Level-2 charging stalls.',
    price: 18,
    billing: 'per_night',
  },
  {
    id: 'late-checkout',
    name: 'Extended 2:00 PM Checkout',
    description: 'Unrushed final morning by the heated saltwater pool.',
    price: 45,
    billing: 'flat',
  },
  {
    id: 'pet-welcome-kit',
    name: 'Dog-Friendly Ground Stay Kit',
    description: 'Organic wool dog bed, ceramic bowls, and local trail treats.',
    price: 40,
    billing: 'flat',
  },
  {
    id: 'firepit-sommelier',
    name: 'Private Firepit & Cheese Board',
    description: 'Reserved hearth seating at dusk with artisanal cheeses and two pours.',
    price: 65,
    billing: 'flat',
  },
];

export function formatLocalDateInput(offsetDays: number): string {
  const date = new Date(2026, 11, 12 + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function calculateNights(checkIn: string, checkOut: string): number {
  const start = new Date(`${checkIn}T00:00:00`);
  const end = new Date(`${checkOut}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
}

export function computeAvailability(space: SpaceItem, checkIn: string, checkOut: string): {
  availableCount: number;
  statusText: string;
  isAvailable: boolean;
} {
  const nights = calculateNights(checkIn, checkOut);
  if (nights <= 0) {
    return {
      availableCount: 0,
      statusText: 'Select valid check-out date',
      isAvailable: false,
    };
  }
  const dateSeed = checkIn
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const dynamicBooked = (dateSeed + space.baseBookedOffset) % Math.max(1, space.unitsTotal);
  const remaining = Math.max(1, space.unitsTotal - dynamicBooked);

  if (space.category === 'events') {
    const reservedDay = (dateSeed + nights) % 7 === 0;
    return reservedDay
      ? { availableCount: 0, statusText: 'Booked for selected start date', isAvailable: false }
      : { availableCount: 1, statusText: 'Venue available for full-day hold', isAvailable: true };
  }

  return {
    availableCount: remaining,
    statusText: `${remaining} ${remaining === 1 ? 'unit' : 'units'} open for these dates`,
    isAvailable: true,
  };
}
