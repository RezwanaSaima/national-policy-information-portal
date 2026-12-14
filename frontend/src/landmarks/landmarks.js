/**
 * Bangladesh Landmark & Heritage Visual System — canonical data source.
 *
 * This is the single source of truth for all landmark data.
 * src/data/landmarks.js re-exports from here for backward compatibility.
 *
 * To swap a landmark image: change its `image` URL — no component redesign needed.
 * To add a landmark: append to the LANDMARKS array.
 * To change rotation timing: edit the CONFIG objects below.
 *
 * Local images: place files in src/landmarks/images/ and reference as
 *   import imgSangsad from '@/landmarks/images/sangsad.jpg'
 *   then set image: imgSangsad in the entry below.
 *
 * Never reference individual landmark ids inside UI components.
 * Always read from the LANDMARKS array or use getLandmarkById().
 */

// ─────────────────────────────────────────────────────────────────────────────
// TIMING CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

/** Duration of the opacity crossfade in ms. Must stay within 700–1200ms. */
export const LANDMARK_FADE_DURATION = 700;

/** Hero auto-rotation interval in ms. */
export const LANDMARK_ROTATION_INTERVAL = 10000;

// ─────────────────────────────────────────────────────────────────────────────
// LANDMARKS COLLECTION
// ─────────────────────────────────────────────────────────────────────────────

export const LANDMARKS = [
  {
    id:             'jatiya-sangsad-bhaban',
    name:           'Jatiya Sangsad Bhaban',
    nameBn:         'জাতীয় সংসদ ভবন',
    location:       'Sher-e-Bangla Nagar, Dhaka',
    locationBn:     'শেরে বাংলা নগর, ঢাকা',
    description:    'Bangladesh National Parliament, designed by architect Louis I. Kahn (1982)',
    descriptionBn:  'লুই কান কর্তৃক ডিজাইনকৃত বাংলাদেশ জাতীয় সংসদ ভবন',
    category:       'government',
    heritageLabel:   'National Parliament',
    heritageLabelBn: 'জাতীয় সংসদ',
    image:          'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Jatiya_sangsad_bhaban.jpg/1280px-Jatiya_sangsad_bhaban.jpg',
    cropPosition:   'center 60%',
    accentColor:    '#006A4E',
    alt:            'Jatiya Sangsad Bhaban — Bangladesh National Parliament Building, Sher-e-Bangla Nagar, Dhaka',
  },
  {
    id:             'shaheed-minar',
    name:           'Shaheed Minar',
    nameBn:         'শহীদ মিনার',
    location:       'Dhaka University Campus, Dhaka',
    locationBn:     'ঢাকা বিশ্ববিদ্যালয়, ঢাকা',
    description:    'National Martyrs Monument commemorating the Language Movement of 1952',
    descriptionBn:  '১৯৫২ সালের ভাষা আন্দোলনের স্মরণে নির্মিত শহীদ মিনার',
    category:       'memorial',
    heritageLabel:   'National Monument',
    heritageLabelBn: 'জাতীয় স্মৃতিস্তম্ভ',
    image:          'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Shaheed_Minar%2C_Dhaka.jpg/1280px-Shaheed_Minar%2C_Dhaka.jpg',
    cropPosition:   'center 40%',
    accentColor:    '#C8A84B',
    alt:            'Shaheed Minar — National Martyrs Monument, Dhaka University campus, commemorating the Language Movement of 1952',
  },
  {
    id:             'jatiyo-smrity-shoudho',
    name:           'Jatiyo Smrity Shoudho',
    nameBn:         'জাতীয় স্মৃতিসৌধ',
    location:       'Savar, Dhaka District',
    locationBn:     'সাভার, ঢাকা জেলা',
    description:    'National Martyrs Memorial honouring liberation war heroes of 1971',
    descriptionBn:  '১৯৭১ সালের মুক্তিযুদ্ধে শহীদদের স্মরণে নির্মিত জাতীয় স্মৃতিসৌধ',
    category:       'memorial',
    heritageLabel:   'Liberation War Memorial',
    heritageLabelBn: 'মুক্তিযুদ্ধ স্মৃতিসৌধ',
    image:          'https://upload.wikimedia.org/wikipedia/commons/thumb/0/06/National_Martyrs%27_Memorial%2C_Bangladesh.jpg/1280px-National_Martyrs%27_Memorial%2C_Bangladesh.jpg',
    cropPosition:   'center 50%',
    accentColor:    '#F42A41',
    alt:            "Jatiyo Smrity Shoudho — National Martyrs' Memorial at Savar, honouring Bangladesh Liberation War heroes of 1971",
  },
  {
    id:             'lalbagh-fort',
    name:           'Lalbagh Fort',
    nameBn:         'লালবাগ কেল্লা',
    location:       'Lalbagh, Old Dhaka',
    locationBn:     'লালবাগ, পুরান ঢাকা',
    description:    'Seventeenth-century Mughal fort complex, construction began 1678 CE',
    descriptionBn:  '১৬৭৮ খ্রিস্টাব্দে নির্মিত মুঘল আমলের দুর্গ',
    category:       'historical',
    heritageLabel:   'Mughal Heritage',
    heritageLabelBn: 'মুঘল ঐতিহ্য',
    image:          'https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/Lalbagh_Fort_Dhaka.jpg/1280px-Lalbagh_Fort_Dhaka.jpg',
    cropPosition:   'center 55%',
    accentColor:    '#C8A84B',
    alt:            'Lalbagh Fort — seventeenth-century Mughal fort complex in Old Dhaka, construction began 1678 CE',
  },
  {
    id:             'ahsan-manzil',
    name:           'Ahsan Manzil',
    nameBn:         'আহসান মঞ্জিল',
    location:       'Islampur, Old Dhaka',
    locationBn:     'ইসলামপুর, পুরান ঢাকা',
    description:    'The Pink Palace — former residential palace and seat of the Nawab of Dhaka',
    descriptionBn:  'ঢাকার নবাবদের বাসভবন ও প্রধান কার্যালয় — পিংক প্যালেস',
    category:       'historical',
    heritageLabel:   'Nawab Palace',
    heritageLabelBn: 'নবাব প্রাসাদ',
    image:          'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/Ahsan_Manzil.jpg/1280px-Ahsan_Manzil.jpg',
    cropPosition:   'center 50%',
    accentColor:    '#C98A00',
    alt:            'Ahsan Manzil (Pink Palace) — former residential palace of the Nawab of Dhaka on the banks of the Buriganga River',
  },
  {
    id:             'curzon-hall',
    name:           'Curzon Hall',
    nameBn:         'কার্জন হল',
    location:       'University of Dhaka, Dhaka',
    locationBn:     'ঢাকা বিশ্ববিদ্যালয়, ঢাকা',
    description:    'Historic colonial building completed 1904, now Faculty of Science, University of Dhaka',
    descriptionBn:  '১৯০৪ সালে নির্মিত ঐতিহাসিক ভবন, এখন ঢাকা বিশ্ববিদ্যালয়ের বিজ্ঞান অনুষদ',
    category:       'heritage',
    heritageLabel:   'Colonial Heritage',
    heritageLabelBn: 'ঔপনিবেশিক ঐতিহ্য',
    image:          'https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/Curzon_hall_Bangladesh.jpg/1280px-Curzon_hall_Bangladesh.jpg',
    cropPosition:   'center 45%',
    accentColor:    '#2E5A8C',
    alt:            'Curzon Hall — historic colonial building completed 1904, Faculty of Science, University of Dhaka',
  },
  {
    id:             'bangladesh-national-museum',
    name:           'Bangladesh National Museum',
    nameBn:         'বাংলাদেশ জাতীয় জাদুঘর',
    location:       'Shahbag, Dhaka',
    locationBn:     'শাহবাগ, ঢাকা',
    description:    "National repository of Bangladesh's cultural heritage, established 1913",
    descriptionBn:  '১৯১৩ সালে প্রতিষ্ঠিত বাংলাদেশের সাংস্কৃতিক ঐতিহ্যের জাতীয় ভান্ডার',
    category:       'cultural',
    heritageLabel:   'National Museum',
    heritageLabelBn: 'জাতীয় জাদুঘর',
    image:          'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Bangladesh_National_Museum.jpg/1280px-Bangladesh_National_Museum.jpg',
    cropPosition:   'center 50%',
    accentColor:    '#C8A84B',
    alt:            'Bangladesh National Museum — national repository of cultural heritage at Shahbag, Dhaka, established 1913',
  },
  {
    id:             'supreme-court',
    name:           'Supreme Court of Bangladesh',
    nameBn:         'বাংলাদেশ সুপ্রিম কোর্ট',
    location:       'Ramna, Dhaka',
    locationBn:     'রমনা, ঢাকা',
    description:    'Apex court of Bangladesh, guardian of the Constitution',
    descriptionBn:  'বাংলাদেশের সর্বোচ্চ আদালত এবং সংবিধানের রক্ষক',
    category:       'government',
    heritageLabel:   'Apex Court',
    heritageLabelBn: 'সুপ্রিম কোর্ট',
    image:          'https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/Bangladesh_Supreme_Court.jpg/1280px-Bangladesh_Supreme_Court.jpg',
    cropPosition:   'center 50%',
    accentColor:    '#006A4E',
    alt:            'Supreme Court of Bangladesh — apex court building at Ramna, Dhaka, guardian of the Constitution',
  },
  {
    id:             'panam-city',
    name:           'Panam City',
    nameBn:         'পানাম নগর',
    location:       'Sonargaon, Narayanganj',
    locationBn:     'সোনারগাঁ, নারায়ণগঞ্জ',
    description:    "Ancient merchant city, once the capital of Bengal — one of Asia's 100 Most Endangered Sites",
    descriptionBn:  'প্রাচীন বণিক নগরী, একসময় বাংলার রাজধানী — এশিয়ার ১০০টি সবচেয়ে বিপন্ন স্থানের একটি',
    category:       'historical',
    heritageLabel:   'Ancient Capital',
    heritageLabelBn: 'প্রাচীন রাজধানী',
    image:          'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Panam_City%2C_Sonargaon_Bangladesh.jpg/1280px-Panam_City%2C_Sonargaon_Bangladesh.jpg',
    cropPosition:   'center 55%',
    accentColor:    '#C8A84B',
    alt:            "Panam City at Sonargaon — ancient merchant city and former capital of Bengal, one of Asia's most endangered heritage sites",
  },
  {
    id:             "cox's-bazar",
    name:           "Cox's Bazar Beach",
    nameBn:         'কক্সবাজার সমুদ্র সৈকত',
    location:       "Cox's Bazar, Chittagong Division",
    locationBn:     'কক্সবাজার, চট্টগ্রাম বিভাগ',
    description:    "World's longest natural sea beach stretching 120 km along the Bay of Bengal",
    descriptionBn:  'বঙ্গোপসাগর বরাবর ১২০ কিলোমিটার দীর্ঘ পৃথিবীর দীর্ঘতম প্রাকৃতিক সমুদ্র সৈকত',
    category:       'natural',
    heritageLabel:   'Natural Heritage',
    heritageLabelBn: 'প্রাকৃতিক ঐতিহ্য',
    image:          "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Cox%27s_Bazar%2C_Bangladesh_%281%29.jpg/1280px-Cox%27s_Bazar%2C_Bangladesh_%281%29.jpg",
    cropPosition:   'center 40%',
    accentColor:    '#0066CC',
    alt:            "Cox's Bazar Beach — world's longest natural sea beach, 120 km along the Bay of Bengal, Chittagong Division",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// HERO CONFIGURATION
// ─────────────────────────────────────────────────────────────────────────────

export const HERO_CONFIG = {
  /** Starting landmark id for the hero */
  defaultId: 'jatiya-sangsad-bhaban',

  /** Hero height at each breakpoint (px) */
  height: {
    mobile:  260,
    tablet:  320,
    desktop: 380,
  },

  /** Gradient overlay — ensures text readability without over-darkening */
  overlay: 'linear-gradient(90deg, rgba(6,13,26,0.88) 0%, rgba(6,13,26,0.55) 45%, rgba(6,13,26,0.20) 100%)',

  /** Bottom vignette — blends hero into the dark page below */
  bottomVignette: 'linear-gradient(to top, rgba(6,13,26,1) 0%, rgba(6,13,26,0.4) 30%, transparent 100%)',
};

// ─────────────────────────────────────────────────────────────────────────────
// SIDEBAR CONFIGURATION
// ─────────────────────────────────────────────────────────────────────────────

export const SIDEBAR_LANDMARK_CONFIG = {
  /**
   * Starting index offset — ensures sidebar shows a different landmark than
   * the hero on first render. Must be > 0 and < LANDMARKS.length.
   */
  startIndex: 3,

  /**
   * Sidebar rotation interval in ms.
   * Spec: 12–16 seconds. 13 500ms chosen to stay de-synced from the 10s hero.
   */
  interval: 13500,

  /** Card height (px) */
  height: {
    desktop: 150,
    mobile:  120,
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/** Get a landmark by its id. Returns undefined if not found. */
export function getLandmarkById(id) {
  return LANDMARKS.find(l => l.id === id);
}

/** Get landmark at index (wraps around). */
export function getLandmarkAt(index) {
  const i = ((index % LANDMARKS.length) + LANDMARKS.length) % LANDMARKS.length;
  return LANDMARKS[i];
}

/** Category display config — drives badge colours; never hardcoded in components. */
export const CATEGORY_META = {
  government: { label: 'Government',  labelBn: 'সরকারি',       color: '#006A4E' },
  memorial:   { label: 'Memorial',    labelBn: 'স্মৃতিসৌধ',    color: '#F42A41' },
  historical: { label: 'Historical',  labelBn: 'ঐতিহাসিক',     color: '#C8A84B' },
  heritage:   { label: 'Heritage',    labelBn: 'ঐতিহ্য',       color: '#C8A84B' },
  cultural:   { label: 'Cultural',    labelBn: 'সাংস্কৃতিক',   color: '#2E5A8C' },
  natural:    { label: 'Natural',     labelBn: 'প্রাকৃতিক',    color: '#0066CC' },
};
