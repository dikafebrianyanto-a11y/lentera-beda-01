// campaign.js — progres kampanye: koin, bintang, toko upgrade, pencapaian, penyimpanan lokal.

export const UPGRADES = [
  { id: "lensa", icon: "🔍", name: "Lensa Lentera", max: 3, baseCost: 60,
    desc: "Radius klik membesar +22% per tingkat." },
  { id: "waktu", icon: "⏳", name: "Jam Pasir Emas", max: 3, baseCost: 70,
    desc: "+20 detik di setiap kota per tingkat." },
  { id: "hati", icon: "❤️", name: "Jimat Hati", max: 2, baseCost: 90,
    desc: "+1 nyawa per tingkat (salah klik mengurangi nyawa)." },
  { id: "petunjuk", icon: "💡", name: "Minyak Lentera", max: 3, baseCost: 55,
    desc: "Harga petunjuk turun 4 koin per tingkat." },
  { id: "koin", icon: "🪙", name: "Kantung Sutra", max: 3, baseCost: 80,
    desc: "Koin temuan +30% per tingkat." },
];

export const ACHIEVEMENTS = [
  { id: "first", icon: "🏮", name: "Lentera Pertama", desc: "Selesaikan 1 kota", test: (s) => s.citiesDone >= 1 },
  { id: "five", icon: "🗺️", name: "Penjelajah Ulung", desc: "Selesaikan 5 kota", test: (s) => s.citiesDone >= 5 },
  { id: "all", icon: "👑", name: "Penguasa Nusantara", desc: "Selesaikan 12 kota", test: (s) => s.citiesDone >= 12 },
  { id: "combo5", icon: "🔥", name: "Api Menyala", desc: "Combo ×5 dalam satu kota", test: (s) => s.bestCombo >= 5 },
  { id: "perfect", icon: "💎", name: "Tanpa Cela", desc: "Selesai tanpa salah klik", test: (s) => s.perfectRuns >= 1 },
  { id: "rich", icon: "💰", name: "Juragan Koin", desc: "Pegang 500 koin", test: (s) => s.coins >= 500 },
  { id: "stars20", icon: "⭐", name: "Pemburu Bintang", desc: "Kumpulkan 20 bintang", test: (s) => s.totalStars >= 20 },
  { id: "daily", icon: "☀️", name: "Pemburu Fajar", desc: "Menang Tantangan Kilat", test: (s) => s.dailyWins >= 1 },
];

const SAVE_KEY = "lentera-beda-save-v1";

export function freshSave() {
  return {
    coins: 40,
    progress: {}, // cityId -> {stars, bestScore, bestTime}
    upgrades: { lensa: 0, waktu: 0, hati: 0, petunjuk: 0, koin: 0 },
    stats: { citiesDone: 0, bestCombo: 0, perfectRuns: 0, dailyWins: 0, totalFound: 0, totalMisses: 0 },
    log: ["Ekspedisi dimulai. Lentera pertama dinyalakan di Pasar Pagi."],
    muted: false,
  };
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return freshSave();
    const parsed = JSON.parse(raw);
    const base = freshSave();
    return {
      ...base, ...parsed,
      upgrades: { ...base.upgrades, ...(parsed.upgrades || {}) },
      stats: { ...base.stats, ...(parsed.stats || {}) },
      progress: parsed.progress || {},
      log: Array.isArray(parsed.log) ? parsed.log.slice(0, 6) : base.log,
    };
  } catch {
    return freshSave();
  }
}

export function storeSave(save) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* mode privat */ }
}

export function totalStars(save) {
  return Object.values(save.progress).reduce((sum, p) => sum + (p.stars || 0), 0);
}

export function upgradeCost(upgrade, level) {
  return Math.round(upgrade.baseCost * Math.pow(1.75, level));
}

export function hintPrice(save) {
  return Math.max(3, 15 - (save.upgrades.petunjuk || 0) * 4);
}

export function clickRadius(save, base = 40) {
  return base * (1 + (save.upgrades.lensa || 0) * 0.22);
}

export function coinBonus(save) {
  return 1 + (save.upgrades.koin || 0) * 0.3;
}

export function pushLog(save, text) {
  save.log.unshift(text);
  save.log = save.log.slice(0, 6);
}

// Bintang dari sisa waktu + kesalahan: 3 bintang butuh cepat dan bersih.
export function starsForRun({ timeLeft, timeTotal, misses }) {
  const ratio = timeTotal > 0 ? timeLeft / timeTotal : 0;
  if (misses === 0 && ratio > 0.34) return 3;
  if (misses <= 2 && ratio > 0.16) return 3;
  if (misses <= 3 && ratio > 0.08) return 2;
  return 1;
}
