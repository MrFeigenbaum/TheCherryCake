export interface Hub {
  code: string;
  country: string;
  flag: string;
  city: string;
  title: string;
  address: string;
  currency: string;
  specialty: string;
  lat: number;
  lng: number;
  color: string;
  hours: string;
}

export type PresetKey =
  | 'central-asia'
  | 'caucasus'
  | 'anatolia'
  | 'nordics'
  | 'china'
  | 'global';

export interface CameraPreset {
  key: PresetKey;
  flagCode?: string;
  labelKey: string;
  defaultLabel: string;
  lat: number;
  lng: number;
  distance: number;
  hubCode?: string;
}

export interface ProjectedHubPosition {
  x: number;
  y: number;
  visible: boolean;
}

export interface GlobeControlsState {
  targetLat: number;
  targetLng: number;
  currentLat: number;
  currentLng: number;
  targetDistance: number;
  currentDistance: number;
  isDragging: boolean;
  lastMouseX: number;
  lastMouseY: number;
  autoRotate: boolean;
}

const FLAG_MAP: Record<string, string> = {
  uzb: 'uzb', uz: 'uzb',
  kaz: 'kaz', kz: 'kaz',
  geo: 'geo', ge: 'geo',
  ukr: 'ukr', ua: 'ukr',
  chn: 'chn', cn: 'chn',
  swe: 'swe', se: 'swe',
  fin: 'fin', fi: 'fin',
  ltu: 'ltu', lt: 'ltu',
  lva: 'lva', lv: 'lva',
  est: 'est', ee: 'est',
  blr: 'blr', by: 'blr',
  mda: 'mda', md: 'mda',
  rou: 'rou', ro: 'rou',
  tur: 'tur', tr: 'tur',
  aze: 'aze', az: 'aze',
  arm: 'arm', am: 'arm',
  rus: 'rus', ru: 'rus',
};

export function getFlagSrc(code: string): string {
  const normalized = (code || '').toLowerCase().trim();
  const file = FLAG_MAP[normalized] || normalized;
  return `/assets/flags/${file}.svg`;
}

export const HUBS: Hub[] = [
  {
    code: 'UZB',
    country: 'Uzbekistan',
    flag: '🇺🇿',
    city: 'Tashkent',
    title: 'Central Flagship Pâtisserie',
    address: '14 Sakura Boulevard, Central District',
    currency: "UZS (so'm)",
    specialty: 'Cherry Blossom Heart Gateau & Navruz Honey Tart',
    lat: 41.2995,
    lng: 69.2401,
    color: '#e63960',
    hours: '08:00 – 22:00',
  },
  {
    code: 'KAZ',
    country: 'Kazakhstan',
    flag: '🇰🇿',
    city: 'Almaty',
    title: 'Tien Shan Alpine Boutique Hub',
    address: '88 Dostyk Avenue, Medeu Valley',
    currency: 'KZT (₸)',
    specialty: 'Almaty Golden Apple & Berry Mille-Feuille',
    lat: 43.222,
    lng: 76.8512,
    color: '#38c172',
    hours: '08:30 – 22:30',
  },
  {
    code: 'GEO',
    country: 'Georgia',
    flag: '🇬🇪',
    city: 'Tbilisi',
    title: 'Sakura Terrace & Specialty Roastery',
    address: '22 Rustaveli Avenue, Sololaki',
    currency: 'GEL (₾)',
    specialty: 'Saperavi Grape & Dark Chocolate Petite',
    lat: 41.7151,
    lng: 44.8271,
    color: '#e5b061',
    hours: '09:00 – 23:00',
  },
  {
    code: 'AZE',
    country: 'Azerbaijan',
    flag: '🇦🇿',
    city: 'Baku',
    title: 'Caspian Confectionery Salon',
    address: '15 Nizami Street, Fountain Square',
    currency: 'AZN (₼)',
    specialty: 'Saffron Pistachio Baklava Gateau',
    lat: 40.4093,
    lng: 49.8671,
    color: '#38bdf8',
    hours: '09:00 – 22:30',
  },
  {
    code: 'ARM',
    country: 'Armenia',
    flag: '🇦🇲',
    city: 'Yerevan',
    title: 'Ararat Valley Artisan Salon',
    address: '7 Northern Avenue, Kentron',
    currency: 'AMD (֏)',
    specialty: 'Golden Apricot Blossom Cake',
    lat: 40.1792,
    lng: 44.4991,
    color: '#fb923c',
    hours: '08:30 – 22:00',
  },
  {
    code: 'TUR',
    country: 'Turkey',
    flag: '🇹🇷',
    city: 'Istanbul',
    title: 'Bosphorus Pâtisserie & Barista',
    address: '42 Abdi İpekçi Caddesi, Nişantaşı',
    currency: 'TRY (₺)',
    specialty: 'Rose Petal & Belgian Ganache Gateau',
    lat: 41.0082,
    lng: 28.9784,
    color: '#f43f5e',
    hours: '08:00 – 23:00',
  },
  {
    code: 'CHN',
    country: 'China',
    flag: '🇨🇳',
    city: 'Beijing',
    title: 'Imperial Blossom Tea & Gateau Lounge',
    address: '18 Wangfujing Street, Dongcheng',
    currency: 'CNY (¥)',
    specialty: 'Uji Matcha Cherry Blossom Velvet Cake',
    lat: 39.9042,
    lng: 116.4074,
    color: '#f59e0b',
    hours: '09:00 – 22:00',
  },
  {
    code: 'UKR',
    country: 'Ukraine',
    flag: '🇺🇦',
    city: 'Kyiv',
    title: 'Dnieper Artisan Bakery & Café',
    address: '10 Khreshchatyk Street, Pechersk',
    currency: 'UAH (₴)',
    specialty: 'Kyiv Hazelnut Meringue & Berry Gateau',
    lat: 50.4501,
    lng: 30.5234,
    color: '#60a5fa',
    hours: '08:00 – 21:30',
  },
  {
    code: 'ROU',
    country: 'Romania',
    flag: '🇷🇴',
    city: 'Bucharest',
    title: 'Royal Gateau & Viennoiserie Salon',
    address: '34 Calea Victoriei, Sector 1',
    currency: 'RON (lei)',
    specialty: 'Walnut Nougat & Cherry Charlotte',
    lat: 44.4268,
    lng: 26.1025,
    color: '#c084fc',
    hours: '08:30 – 22:00',
  },
  {
    code: 'MDA',
    country: 'Moldova',
    flag: '🇲🇩',
    city: 'Chisinau',
    title: 'Belle Époque Pâtisserie',
    address: '26 Stefan cel Mare Boulevard',
    currency: 'MDL (L)',
    specialty: 'Prune & Red Wine Velvet Mousse',
    lat: 47.0105,
    lng: 28.8638,
    color: '#a78bfa',
    hours: '08:30 – 21:30',
  },
  {
    code: 'BLR',
    country: 'Belarus',
    flag: '🇧🇾',
    city: 'Minsk',
    title: 'Heritage Viennoiserie Boutique',
    address: '12 Nezavisimosti Avenue',
    currency: 'BYN (Br)',
    specialty: 'Wild Cranberry Cream Sponge Cake',
    lat: 53.9045,
    lng: 27.5615,
    color: '#f87171',
    hours: '08:00 – 22:00',
  },
  {
    code: 'RUS',
    country: 'Russia',
    flag: '🇷🇺',
    city: 'Moscow',
    title: 'Northern Sakura Salon & Bakery',
    address: '5 Tverskaya Street, Arbat',
    currency: 'RUB (₽)',
    specialty: 'Smokey Caramel Honey & Sour Cream Tier',
    lat: 55.7558,
    lng: 37.6173,
    color: '#fb7185',
    hours: '08:00 – 23:00',
  },
  {
    code: 'EST',
    country: 'Estonia',
    flag: '🇪🇪',
    city: 'Tallinn',
    title: 'Old Town Pâtisserie Boutique',
    address: '8 Viru Street, Medieval Quarter',
    currency: 'EUR (€)',
    specialty: 'Nordic Cloudberry & Marzipan Heart',
    lat: 59.437,
    lng: 24.7536,
    color: '#38bdf8',
    hours: '09:00 – 21:00',
  },
  {
    code: 'LVA',
    country: 'Latvia',
    flag: '🇱🇻',
    city: 'Riga',
    title: 'Amber Baltic Confectionery',
    address: '14 Brivibas Boulevard, Centrs',
    currency: 'EUR (€)',
    specialty: 'Black Balsam Currant Mousse Gateau',
    lat: 56.9496,
    lng: 24.1052,
    color: '#e879f9',
    hours: '08:30 – 21:30',
  },
  {
    code: 'LTU',
    country: 'Lithuania',
    flag: '🇱🇹',
    city: 'Vilnius',
    title: 'Grand Duke Pastry Studio',
    address: '19 Gedimino Avenue, Old Town',
    currency: 'EUR (€)',
    specialty: 'Sakura Poppy Seed Chiffon Tier',
    lat: 54.6872,
    lng: 25.2797,
    color: '#34d399',
    hours: '08:30 – 22:00',
  },
  {
    code: 'FIN',
    country: 'Finland',
    flag: '🇫🇮',
    city: 'Helsinki',
    title: 'Nordic Berry & Espresso Salon',
    address: '22 Esplanadi, Kluuvi',
    currency: 'EUR (€)',
    specialty: 'Arctic Lingonberry Cardamom Gateau',
    lat: 60.1699,
    lng: 24.9384,
    color: '#67e8f9',
    hours: '08:00 – 21:00',
  },
  {
    code: 'SWE',
    country: 'Sweden',
    flag: '🇸🇪',
    city: 'Stockholm',
    title: 'Royal Archipelago Pâtisserie',
    address: '11 Strandvägen, Östermalm',
    currency: 'SEK (kr)',
    specialty: 'Princess Cake with Sakura Blossom Cream',
    lat: 59.3293,
    lng: 18.0686,
    color: '#facc15',
    hours: '08:30 – 21:30',
  },
];

export const CORRIDOR_CONNECTIONS: Array<[string, string]> = [
  ['UZB', 'KAZ'],
  ['UZB', 'GEO'],
  ['GEO', 'AZE'],
  ['GEO', 'ARM'],
  ['GEO', 'TUR'],
  ['TUR', 'ROU'],
  ['ROU', 'MDA'],
  ['ROU', 'UKR'],
  ['UKR', 'BLR'],
  ['UKR', 'RUS'],
  ['BLR', 'LTU'],
  ['LTU', 'LVA'],
  ['LVA', 'EST'],
  ['EST', 'FIN'],
  ['FIN', 'SWE'],
  ['UZB', 'CHN'],
];

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    key: 'central-asia',
    flagCode: 'uzb',
    labelKey: 'about.presetCentralAsia',
    defaultLabel: 'Central Asia',
    lat: 42.0,
    lng: 72.0,
    distance: 180,
    hubCode: 'UZB',
  },
  {
    key: 'caucasus',
    flagCode: 'geo',
    labelKey: 'about.presetCaucasus',
    defaultLabel: 'Caucasus',
    lat: 41.5,
    lng: 46.0,
    distance: 170,
    hubCode: 'GEO',
  },
  {
    key: 'anatolia',
    flagCode: 'tur',
    labelKey: 'about.presetAnatolia',
    defaultLabel: 'Anatolia',
    lat: 42.0,
    lng: 31.0,
    distance: 180,
    hubCode: 'TUR',
  },
  {
    key: 'nordics',
    flagCode: 'swe',
    labelKey: 'about.presetNordics',
    defaultLabel: 'Nordics & Baltics',
    lat: 58.0,
    lng: 22.0,
    distance: 185,
    hubCode: 'SWE',
  },
  {
    key: 'china',
    flagCode: 'chn',
    labelKey: 'about.presetChina',
    defaultLabel: 'China',
    lat: 38.0,
    lng: 114.0,
    distance: 180,
    hubCode: 'CHN',
  },
  {
    key: 'global',
    labelKey: 'about.presetGlobal',
    defaultLabel: 'Global',
    lat: 45.0,
    lng: 55.0,
    distance: 240,
  },
];
