export interface PlayerProfile {
  name: string;
  role: string;
  number: string;
  note: string;
}

export interface LegacyLevel {
  level: string;
  years: string;
  title: string;
  subtitle: string;
  detail: string;
  metric: string;
  videoSrc: string;
  poster: string;
}

export interface KitPillar {
  code: string;
  name: string;
  tag: string;
  spec: string;
  status: string;
}

export const asset = (file: string) =>
  `${import.meta.env.BASE_URL}${file.replace(/^\//, '')}`;

const SHARED_STAGE_VIDEO = asset('e0fe354b34de4ff7b7a212c713ff53d0.HD-1080p-7.2Mbps-98542355.mp4');

export const PLAYERS: PlayerProfile[] = [
  {
    name: 'Goblin',
    role: 'ASSAULTER',
    number: '07',
    note: 'Relentless entry pressure and close-quarter clutches.',
  },
  {
    name: 'NakuL',
    role: 'IGL / FRAGGER',
    number: '11',
    note: 'Late-circle macro calls under tournament heat.',
  },
  {
    name: 'Jokerr',
    role: 'SUPPORT / FRAGGER',
    number: '23',
    note: 'Championship poise—front and center on the trophy stage.',
  },
  {
    name: 'LEGIT',
    role: 'ASSAULTER',
    number: '14',
    note: 'High-impact mid-round trades and utility discipline.',
  },
  {
    name: 'Thunder',
    role: 'SNIPER / SCOUT',
    number: '99',
    note: 'Long-range picks and compound control.',
  },
];

export const LEGACY_LEVELS: LegacyLevel[] = [
  {
    level: 'LVL 01 / GLOBAL RECOGNITION',
    years: '2022–2025',
    title: 'ESPORTS AWARDS 4-PEAT',
    subtitle: 'Content Group of the Year — Four Consecutive Years',
    detail:
      'S8UL turned Indian gaming from a regional scene into a global cultural benchmark—winning Esports Content Group of the Year four years running.',
    metric: '4× CONSECUTIVE',
    videoSrc: `${SHARED_STAGE_VIDEO}#t=0`,
    poster: asset('IMG-03_hero-still.jpg'),
  },
  {
    level: 'LVL 02 / THE BATTLEGROUND',
    years: 'BGIS',
    title: 'BUILT ON LAN PRESSURE',
    subtitle: 'Krafton India Esports Stage',
    detail:
      'Every drop, every rotation, every final zone—forged in front of packed arenas and millions of concurrent fans.',
    metric: 'ARENA PROVEN',
    videoSrc: `${SHARED_STAGE_VIDEO}#t=8`,
    poster: asset('IMG-03_hero-still.jpg'),
  },
  {
    level: 'LVL 03 / CHAMPIONSHIP SILVERWARE',
    years: 'BMSD · 5★',
    title: 'TROPHY IN HAND',
    subtitle: 'Gold Confetti. Five-Star Pedigree.',
    detail:
      'When the confetti fell over the Krafton stage, the squad lifted the trophy together—cementing the 5-star SouL crest.',
    metric: '5★ CHAMPIONS',
    videoSrc: `${SHARED_STAGE_VIDEO}#t=16`,
    poster: asset('IMG-03_hero-still.jpg'),
  },
  {
    level: 'LVL 04 / THE 2026 CHAPTER',
    years: '2026',
    title: 'iQOO SOUL × S8UL',
    subtitle: 'Official Team Wear & Performance Era',
    detail:
      'Cobalt shoulders, isometric S8UL weave, 5-star SouL crest, AMD Ryzen AI & iQOO backing—engineered for the next ascent.',
    metric: 'LAUNCHING NOW',
    videoSrc: `${SHARED_STAGE_VIDEO}#t=24`,
    poster: asset('IMG-03_hero-still.jpg'),
  },
];

export const KIT_PILLARS: KitPillar[] = [
  {
    code: '01',
    name: '2026 Matchday Jersey',
    tag: 'THE MATCHDAY STANDARD',
    spec: 'Isometric S8UL cream weave · Cobalt yoke · 5-Star SouL Crest',
    status: 'LIVE IN 3D STUDIO',
  },
  {
    code: '02',
    name: 'Official Crest & Identity',
    tag: 'SOUL + 8BIT',
    spec: 'Dual-org heritage crest uniting competitive grit and creator culture',
    status: 'ORG MARK',
  },
  {
    code: '03',
    name: 'Rocket Back-Yoke Mark',
    tag: 'ALWAYS ASCENDING',
    spec: 'Signature embroidered/printed rocket icon on the upper cobalt panel',
    status: 'SIGNATURE DETAIL',
  },
  {
    code: '04',
    name: '2026 Woven Hem Badge',
    tag: 'AUTHENTICATION',
    spec: 'S8UL Official Team Wear 2026 serialized lower-left hem label',
    status: '2026 EDITION',
  },
];
