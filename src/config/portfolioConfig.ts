export interface NavLinkItem {
  label: string;
  href: string;
}

export interface PortfolioCardItem {
  id: string;
  title: string;
  status: string;
  category: string;
  meta: string;
  thumbnail: string;
  tint: string;
  link: string;
  year: string;
  duration: string;
  role: string;
  synopsis: string;
  aspect: string;
  /** Optional video URL (MP4/WebM or embed) to play inside the project preview modal */
  videoUrl?: string;
}

export interface HeadlineFontMotionConfig {
  /** Curated high-contrast serif/display font families loaded from Google Fonts */
  fonts: string[];
  /** Per-font optical scale to equalize x-height & cap-height across swaps */
  fontScales: Record<string, number>;
  /** Resting font family on load and after hover settle */
  defaultFont: string;
  /** Minimum interval (ms) between swaps during rapid hover shuffle */
  hoverIntervalMinMs: number;
  /** Maximum interval (ms) between swaps during rapid hover shuffle */
  hoverIntervalMaxMs: number;
  /** Crossfade overlap duration (ms) on compositor layers */
  crossfadeMs: number;
  /** Duration (ms) to decelerate and settle back onto defaultFont after hover ends */
  settleDurationMs: number;
}

export interface TipAnchor {
  x: number;
  y: number;
}

export interface HandsCenterpieceConfig {
  /** Enable/disable the Human + Robot hands centerpiece layer */
  handsEnabled: boolean;
  /** Entrance animation mode: 'slide' (800-1000ms edge slide + fade) or 'none' */
  handsEntrance: 'none' | 'slide';
  /** Hard minimum gap in px between fingertips on desktop (never drops below 40px) */
  minGapPx: number;
  /** Maximum drift gap in px between fingertips on desktop */
  maxGapPx: number;
  /** Period (ms) of the gentle approach & retreat loop (~7000-10000ms) */
  approachPeriodMs: number;
  /** Minimum pause (ms) between finger tap bursts */
  tapIntervalMinMs: number;
  /** Maximum pause (ms) between finger tap bursts */
  tapIntervalMaxMs: number;
  /** Normalized (0..1) index fingertip coordinates detected from alpha masks */
  tipAnchor: {
    robot: TipAnchor;
    human: TipAnchor;
  };
  /** Multiplier (0..1.5) for the fingertip gap energy glow */
  glowIntensity: number;
  /** Subtle cursor lean strength (0..1) */
  pointerLeanStrength: number;
}

export interface PortfolioConfig {
  identity: {
    brandName: string;
    fullName: string;
    roleTitle: string;
    location: string;
    availability: string;
    email: string;
  };
  /** Friendly geometric grotesk UI font used for cards, chips, buttons, and section labels */
  uiFont: string;
  navigation: NavLinkItem[];
  hero: {
    /** Delicate italic/script line perched above the display headline */
    eyebrowScript: string;
    /** Primary high-contrast serif headline — line 1 */
    headlineLine1: string;
    /** Primary high-contrast serif headline — line 2 */
    headlineLine2: string;
    /** Organic random font cycling settings for the display headline */
    headlineFontMotion: HeadlineFontMotionConfig;
    /** Concise, understated portfolio tagline below the display lockup */
    tagline: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
  };
  hands: HandsCenterpieceConfig;
  showreel: {
    title: string;
    year: string;
    duration: string;
    notes: string;
    thumbnail: string;
    tint: string;
    /** Optional direct MP4/WebM URL; leave undefined to display curated cut reel notes */
    videoUrl?: string;
  };
  cards: PortfolioCardItem[];
  about: {
    heading: string;
    lead: string;
    body: string;
    disciplines: { title: string; detail: string }[];
  };
  contact: {
    heading: string;
    note: string;
    socials: { label: string; href: string }[];
  };
}

/**
 * Edit this file to update all portfolio copy, identity, and project reels
 * without touching layout or animation components.
 */
export const portfolioConfig: PortfolioConfig = {
  identity: {
    brandName: 'shana',
    fullName: 'Shana',
    roleTitle: 'Film Editor & Visual Storyteller',
    location: 'Available Worldwide',
    availability: 'Booking Q2 / Q3 Narrative & Commercial Cuts',
    email: 'hello@shanacuts.studio',
  },
  uiFont: 'Outfit',
  navigation: [
    { label: 'Work', href: '#work' },
    { label: 'Projects', href: '#projects' },
    { label: 'About', href: '#about' },
    { label: 'Contact', href: '#contact' },
  ],
  hero: {
    eyebrowScript: 'stories in',
    headlineLine1: 'quiet light',
    headlineLine2: '& living motion.',
    headlineFontMotion: {
      fonts: [
        'Playfair Display',
        'Cormorant Garamond',
        'Fraunces',
        'DM Serif Display',
        'Instrument Serif',
        'Bodoni Moda',
      ],
      fontScales: {
        'Playfair Display': 1.0,
        'Cormorant Garamond': 1.07,
        Fraunces: 0.96,
        'DM Serif Display': 0.99,
        'Instrument Serif': 1.11,
        'Bodoni Moda': 0.97,
      },
      defaultFont: 'Playfair Display',
      hoverIntervalMinMs: 95,
      hoverIntervalMaxMs: 145,
      crossfadeMs: 140,
      settleDurationMs: 750,
    },
    tagline:
      'Personal portfolio of Shana — film editing, documentary rhythm, and sunlit visual storytelling.',
    primaryCtaLabel: 'Selected Cuts',
    secondaryCtaLabel: '2026 Showreel',
  },
  hands: {
    handsEnabled: true,
    handsEntrance: 'slide',
    minGapPx: 48,
    maxGapPx: 140,
    approachPeriodMs: 8600,
    tapIntervalMinMs: 2600,
    tapIntervalMaxMs: 5400,
    tipAnchor: {
      robot: { x: 0.9892, y: 0.6613 },
      human: { x: 0.0106, y: 0.1476 },
    },
    glowIntensity: 1,
    pointerLeanStrength: 1,
  },
  showreel: {
    title: 'Selected Pacing & Atmosphere Reel',
    year: '2026',
    duration: '01:54',
    thumbnail: '/assets/card-1.webp',
    tint: '#4f7a38',
    notes:
      'A quiet study in breath, natural sound beds, golden-hour 35mm textures, and emotional edit cadence across documentary shorts, music films, and poetic commercial essays.',
  },
  cards: [
    {
      id: 'solstice-field',
      title: 'Where the Tall Grass Remembers',
      status: 'Documentary · 2026',
      category: 'Short Documentary',
      meta: '14:20 · 2.39:1',
      thumbnail: '/assets/card-1.webp',
      tint: '#567432',
      link: '#work-solstice-field',
      year: '2026',
      duration: '14:20',
      role: 'Lead Editor & Sound Structure',
      synopsis:
        'An unhurried portrait of two rural botanists preserving heirloom meadow seeds across changing summer light, cut around ambient wind and natural room tone.',
      aspect: '2.39:1 Anamorphic',
    },
    {
      id: 'lumen-essay',
      title: 'Afternoon in Three Breaths',
      status: 'Director’s Cut · 2025',
      category: 'Poetic Brand Film',
      meta: '03:12 · 1.85:1',
      thumbnail: '/assets/card-2.webp',
      tint: '#6e7b3a',
      link: '#work-lumen-essay',
      year: '2025',
      duration: '03:12',
      role: 'Editor & Color Finishing',
      synopsis:
        'Tactile slow-cinema commercial piece replacing fast cuts with lingering dissolves, ambient insect chorus, and warm silver-halide highlight roll-off.',
      aspect: '1.85:1 Spherical',
    },
    {
      id: 'paper-boats',
      title: 'Letters Before Dusk',
      status: 'Narrative Assembly · 2025',
      category: 'Music Film',
      meta: '05:48 · 1.66:1',
      thumbnail: '/assets/card-3.webp',
      tint: '#7c553b',
      link: '#work-paper-boats',
      year: '2025',
      duration: '05:48',
      role: 'Editorial & Rhythm Design',
      synopsis:
        'Cut entirely without a click track—matching picture edits to acoustic bow resonance, wind shifts, and understated human glances.',
      aspect: '1.66:1 European',
    },
    {
      id: 'glass-horizon',
      title: 'Salt & Summer Meadow',
      status: 'Trailer & Cutdown · 2024',
      category: 'Experimental Essay',
      meta: '02:05 · 4:3',
      thumbnail: '/assets/card-4.webp',
      tint: '#315966',
      link: '#work-glass-horizon',
      year: '2024',
      duration: '02:05',
      role: 'Trailer Editor',
      synopsis:
        'Atmospheric festival teaser built from 16mm field notes, distant thunder stems, and delicate split-second J-cuts.',
      aspect: '4:3 Archival',
    },
  ],
  about: {
    heading: 'Editing as breathing space',
    lead: 'Good cutting rarely calls attention to itself; it lets light, silence, and human presence settle into memory.',
    body: 'Working across documentary shorts, lyrical brand films, and music essays, I build edits from acoustic texture upward—letting natural rhythm decide when a frame lingers and when it lets go.',
    disciplines: [
      {
        title: 'Narrative & Pacing',
        detail: 'Long-form documentary structure, lyrical montages, and dialogue-free atmospheric storytelling.',
      },
      {
        title: 'Sound-Led Rhythm',
        detail: 'Pre-lap ambience, breath-aligned J/L-cuts, and organic stem layering before final mix.',
      },
      {
        title: 'Color & Film Texture',
        detail: 'Soft highlight roll-off, pastel daylight separation, and subtle organic grain matching.',
      },
    ],
  },
  contact: {
    heading: 'Open for thoughtful cuts',
    note: 'Available for remote narrative editing, documentary finishing, and creative direction collaborations.',
    socials: [
      { label: 'Vimeo', href: '#work' },
      { label: 'Instagram', href: '#contact' },
      { label: 'Letterboxd', href: '#about' },
      { label: 'GitHub', href: 'https://github.com/shanali90' },
    ],
  },
};
