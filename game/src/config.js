// Gol Senja — Sepak Bola Kampung: konstanta lapangan dan aturan main.
// Satu lapangan 1280x720, kamera menyamping: gawang lawan di kanan, gawang
// sendiri di kiri. Semua ukuran dalam piksel lapangan.
export const VIEW = { width: 1280, height: 720 };

// Palet senja di lapangan kampung: rumput hijau, langit jingga, lampu sorot.
export const PALETTE = {
  skyTop: '#2c1e4e',
  skyMid: '#7a3a6b',
  skyLow: '#e8703a',
  stand: '#3a2b52',
  standRoof: '#241a38',
  grassA: '#3f9e4d',
  grassB: '#379141',
  line: 'rgba(255, 255, 255, 0.85)',
  lineSoft: 'rgba(255, 255, 255, 0.35)',
  goalFrame: '#f5f5f5',
  goalNet: 'rgba(255, 255, 255, 0.35)',
  home: '#e23b3b',
  homeDark: '#a82323',
  homeShorts: '#f5f0e6',
  away: '#2f6fd6',
  awayDark: '#1e4a94',
  awayShorts: '#1c2733',
  keeper: '#f2c230',
  keeperDark: '#b98a14',
  skin: '#e8b98a',
  skinShade: '#c98d5e',
  hair: '#241a12',
  ball: '#ffffff',
  ballPatch: '#222222',
  cream: '#fff3dd',
  ink: '#241a12',
  boardBg: 'rgba(20, 16, 32, 0.88)',
  boardLine: '#f2c230',
  bannerBg: 'rgba(20, 16, 32, 0.82)',
  powerBg: 'rgba(20, 16, 32, 0.75)',
  powerFill: '#ffd23e',
  powerHot: '#ff5a3c',
  tipBg: 'rgba(20, 16, 32, 0.72)',
  shadow: 'rgba(0, 0, 0, 0.28)',
};

// Lapangan: batas, gawang, dan titik-titik penting.
export const FIELD = {
  left: 56,
  right: 1224,
  top: 108,
  bottom: 648,
  centerX: 640,
  centerY: 378,
  goalTop: 288,
  goalBottom: 468,
  goalDepth: 34,
  ballRadius: 11,
  playerRadius: 20,
};

// Durasi pertandingan (detik waktu nyata) dan tempo permainan.
export const MATCH_SECONDS = 90;
export const PLAYER_SPEED = 320;
export const DEFENDER_SPEED = 215;
export const KEEPER_SPEED = 500;
export const SHOT_MIN_SPEED = 520;
export const SHOT_MAX_SPEED = 1080;
export const CHARGE_SECONDS = 0.85;
export const GOAL_PAUSE = 1.9;
export const KICKOFF_PAUSE = 0.9;
export const TACKLE_COOLDOWN = 1.1;
export const STEAL_CHANCE_PER_SECOND = 1.1;

// Pesan pelatih yang muncul di strip bawah, bergantian selama main.
export const COACH_LINES = [
  'Pelatih: "Giring ke kanan, Bima! Cari ruang!"',
  'Pelatih: "Tahan Spasi untuk ancang-ancang, lepas untuk menendang!"',
  'Pelatih: "Arahkan tendangan ke sudut gawang — jauh dari kiper!"',
  'Pelatih: "Joko mengintai… jangan biarkan dia merebut bola!"',
  'Pelatih: "Sisa waktu menipis — cetak gol lagi!"',
];
