// scenes.js — 12 kota ekspedisi, pembangkit adegan prosedural, dan mutasi perbedaan.
// Setiap adegan dibangun dari daftar benda yang sama untuk dua panel; panel cermin
// menerima mutasi (warna, hilang, ukuran, corak, arah, tambahan) pada benda terpilih.

export const PANEL_W = 640;
export const PANEL_H = 480;

// Palet benda yang kontras di semua latar: mutasi warna selalu melompat jauh.
export const PROP_COLORS = [
  "#ff5d7e", "#ffc94d", "#2ee6c8", "#4da3ff", "#ff8438",
  "#b388ff", "#7ee081", "#ff4d4d", "#ffe45e", "#38c8d8",
  "#f78fb3", "#a3e635",
];

export const CITIES = [
  { id: 1, name: "Pasar Pagi Sukamaju", region: "Jawa", biome: "pasar", diffs: 5, time: 150, diff: 1,
    desc: "Kios warna-warni dan gerobak sayur.", sky: ["#ffe3a3", "#ffb37a", "#ff8f6b"], far: "#c96f4a", ground: "#8a5a3b", ground2: "#6f4529",
    props: ["kios", "gerobak", "payung", "lampu", "pohon", "papan", "bunga", "awan", "burung", "semak"] },
  { id: 2, name: "Pelabuhan Senja", region: "Sulawesi", biome: "pelabuhan", diffs: 5, time: 150, diff: 1,
    desc: "Perahu layar pulang sebelum gelap.", sky: ["#ffd98a", "#ff9e7a", "#b45a8f"], far: "#7a4a7d", ground: "#2e6f8e", ground2: "#1f5170",
    props: ["perahu", "lampu", "rumah", "batu", "burung", "awan", "tiang", "semak", "bunga", "papan"] },
  { id: 3, name: "Sawah Terasering", region: "Bali", biome: "sawah", diffs: 6, time: 150, diff: 2,
    desc: "Teras hijau berundak dan gubuk petani.", sky: ["#b8ecff", "#7fd4f2", "#4db3e8"], far: "#5da86b", ground: "#69b84f", ground2: "#4c9440",
    props: ["gubuk", "pohon", "semak", "bunga", "burung", "awan", "batu", "papan", "kupu", "lampu"] },
  { id: 4, name: "Hutan Hujan Rimba", region: "Kalimantan", biome: "hutan", diffs: 6, time: 145, diff: 2,
    desc: "Kanopi rapat, jamur, dan kunang-kunang.", sky: ["#a8e6c9", "#5cb98a", "#2e7d5b"], far: "#1f5c40", ground: "#2e6b45", ground2: "#1e4d30",
    props: ["pohon", "jamur", "semak", "bunga", "kupu", "batu", "burung", "lampu", "gubuk", "papan"] },
  { id: 5, name: "Kota Tua Batavia", region: "Jawa", biome: "kota", diffs: 7, time: 145, diff: 3,
    desc: "Gedung kolonial dan lampu jalan tua.", sky: ["#ffd9a0", "#ffb37a", "#e88ca0"], far: "#8a5a7d", ground: "#7d6a8a", ground2: "#5f4f6e",
    props: ["rumah", "menara", "lampu", "pohon", "gerobak", "papan", "tiang", "awan", "burung", "semak"] },
  { id: 6, name: "Festival Lampion", region: "Sumatra", biome: "festival", diffs: 7, time: 140, diff: 3,
    desc: "Ratusan lampion menyala di malam festival.", sky: ["#2b2060", "#4a2d8f", "#7a3d8f"], far: "#241a4d", ground: "#3a2c6e", ground2: "#2a1f52",
    props: ["lampion", "kios", "lampu", "tiang", "pohon", "bintang", "papan", "semak", "bunga", "gerobak"] },
  { id: 7, name: "Pantai Karang Biru", region: "Nusa Tenggara", biome: "pantai", diffs: 7, time: 140, diff: 3,
    desc: "Payung pantai, karang, dan ombak kecil.", sky: ["#aee9ff", "#6fd3f2", "#38a8d8"], far: "#2e8fb8", ground: "#f2d492", ground2: "#e0b96e",
    props: ["payung", "perahu", "batu", "pohon", "bunga", "burung", "awan", "semak", "papan", "lampu"] },
  { id: 8, name: "Danau Kabut Pagi", region: "Sumatra", biome: "danau", diffs: 8, time: 140, diff: 4,
    desc: "Kabut tipis di atas air yang tenang.", sky: ["#ffe8c9", "#ffc9a3", "#a8c8e8"], far: "#6a8ab0", ground: "#5a9bb8", ground2: "#3f7d9e",
    props: ["perahu", "gubuk", "pohon", "batu", "burung", "semak", "lampu", "bunga", "awan", "papan"] },
  { id: 9, name: "Kebun Teh Priangan", region: "Jawa", biome: "kebun", diffs: 8, time: 135, diff: 4,
    desc: "Barisan teh melengkung mengikuti bukit.", sky: ["#c9f2ff", "#8fd8f2", "#5cb8e0"], far: "#4c9440", ground: "#5da84f", ground2: "#3f7d38",
    props: ["pohon", "gubuk", "semak", "bunga", "kupu", "papan", "batu", "awan", "burung", "lampu"] },
  { id: 10, name: "Stasiun Kereta Senja", region: "Jawa", biome: "stasiun", diffs: 8, time: 135, diff: 4,
    desc: "Kereta terakhir berangkat pukul enam.", sky: ["#ffb37a", "#ff8f6b", "#8f4a7d"], far: "#5c3a5e", ground: "#6e5a6e", ground2: "#4f3f52",
    props: ["kereta", "lampu", "menara", "papan", "tiang", "pohon", "gerobak", "awan", "burung", "semak"] },
  { id: 11, name: "Gunung Berapi Aktif", region: "Jawa", biome: "gunung", diffs: 9, time: 130, diff: 5,
    desc: "Asap tipis dari kawah, desa di lerengnya.", sky: ["#ffd98a", "#ffb37a", "#d87a5c"], far: "#7d4a3a", ground: "#8a6a4a", ground2: "#6b4f36",
    props: ["rumah", "pohon", "batu", "semak", "lampu", "papan", "awan", "burung", "gubuk", "bunga"] },
  { id: 12, name: "Puncak Bintang", region: "Papua", biome: "puncak", diffs: 10, time: 130, diff: 5,
    desc: "Tenda-tenda di bawah langit paling jernih.", sky: ["#120c2e", "#241a4d", "#3a2c7d"], far: "#1d1447", ground: "#2e2456", ground2: "#1f1840",
    props: ["tenda", "bintang", "pohon", "lampu", "batu", "semak", "papan", "tiang", "jamur", "burung"] },
];

export const RANKS = [
  [0, "Penjelajah"], [6, "Pencari Jejak"], [14, "Pembaca Peta"],
  [22, "Penjaga Lentera"], [30, "Master Cermin"], [36, "Legenda Nusantara"],
];

export function rankForStars(stars) {
  let rank = RANKS[0][1];
  for (const [need, name] of RANKS) if (stars >= need) rank = name;
  return rank;
}

// RNG deterministik (mulberry32) supaya adegan sama di dua panel dan bisa diacak ulang.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SKY_PROPS = new Set(["awan", "burung", "bintang", "lampion"]);
const WATER_BIOMES = new Set(["pelabuhan", "danau"]);
const BIG_PROPS = new Set(["rumah", "kios", "menara", "kereta", "gubuk", "tenda", "perahu"]);
const FLIPPABLE = new Set(["perahu", "gerobak", "kereta", "burung", "papan", "tiang", "gubuk", "kios"]);

function placeItems(city, rng) {
  const items = [];
  const skyCount = 14;
  const groundCount = 64 + city.diff * 7;
  for (let i = 0; i < skyCount; i++) {
    const pool = city.props.filter((p) => SKY_PROPS.has(p));
    const kind = pool.length ? pool[Math.floor(rng() * pool.length)] : "awan";
    items.push({
      kind, x: 24 + rng() * (PANEL_W - 48), y: 26 + rng() * 128,
      s: 0.55 + rng() * 0.75, c: Math.floor(rng() * PROP_COLORS.length),
      flip: rng() < 0.5, variant: Math.floor(rng() * 3),
    });
  }
  for (let i = 0; i < groundCount; i++) {
    const depth = Math.pow(rng(), 0.72); // 0 jauh, 1 dekat
    const pool = city.props.filter((p) => !SKY_PROPS.has(p));
    let kind = pool[Math.floor(rng() * pool.length)];
    if (depth < 0.3 && BIG_PROPS.has(kind) && rng() < 0.6) kind = "semak";
    const water = WATER_BIOMES.has(city.biome);
    const yBase = water && (kind === "perahu" || kind === "batu")
      ? 300 + depth * 140
      : 196 + depth * 252;
    items.push({
      kind,
      x: 20 + rng() * (PANEL_W - 40),
      y: yBase + (rng() - 0.5) * 14,
      s: (0.42 + depth * 0.95) * (BIG_PROPS.has(kind) ? 1.25 : 1),
      c: Math.floor(rng() * PROP_COLORS.length),
      flip: rng() < 0.5,
      variant: Math.floor(rng() * 3),
      depth,
    });
  }
  items.sort((a, b) => a.y - b.y);
  return items;
}

const MUTATION_LABEL = {
  warna: "warnanya berubah", hilang: "benda hilang", ukuran: "ukurannya berubah",
  corak: "coraknya berubah", arah: "arahnya berbalik", tambahan: "benda tambahan",
};

function pickDifferenceSpots(items, count, rng) {
  const candidates = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item.s > 0.5 && item.x > 34 && item.x < PANEL_W - 34 && item.y > 34 && item.y < PANEL_H - 30);
  // Acak lalu ambil yang saling berjauhan supaya penanda tidak bertumpuk.
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  const picked = [];
  for (const cand of candidates) {
    if (picked.length >= count) break;
    if (picked.every((p) => Math.hypot(p.item.x - cand.item.x, p.item.y - cand.item.y) > 92)) {
      picked.push(cand);
    }
  }
  for (const cand of candidates) {
    if (picked.length >= count) break;
    if (!picked.includes(cand)) picked.push(cand);
  }
  return picked;
}

export function buildScene(city, seed) {
  const rng = makeRng(seed);
  const left = placeItems(city, rng);
  const right = left.map((item) => ({ ...item }));
  const spots = pickDifferenceSpots(left, city.diffs, rng);
  const mutationCycle = ["warna", "hilang", "ukuran", "corak", "arah", "tambahan", "warna", "ukuran", "hilang", "corak"];
  const diffs = [];

  spots.forEach(({ item, index }, n) => {
    let type = mutationCycle[(n + Math.floor(rng() * 3)) % mutationCycle.length];
    if (type === "arah" && !FLIPPABLE.has(item.kind)) type = "warna";
    const target = right[index];
    if (type === "warna") {
      target.c = (item.c + 5 + Math.floor(rng() * 4)) % PROP_COLORS.length;
    } else if (type === "hilang") {
      target.hidden = true;
    } else if (type === "ukuran") {
      target.s = item.s * (rng() < 0.5 ? 1.5 : 0.6);
    } else if (type === "corak") {
      target.variant = (item.variant + 1 + Math.floor(rng() * 2)) % 3;
      target.c = (item.c + 3) % PROP_COLORS.length;
    } else if (type === "arah") {
      target.flip = !item.flip;
      target.c = (item.c + 6) % PROP_COLORS.length;
    } else if (type === "tambahan") {
      const pool = city.props.filter((p) => !SKY_PROPS.has(p) && !BIG_PROPS.has(p));
      right.push({
        kind: pool[Math.floor(rng() * pool.length)],
        x: item.x + 44, y: item.y + 6, s: Math.max(0.7, item.s),
        c: Math.floor(rng() * PROP_COLORS.length), flip: rng() < 0.5,
        variant: Math.floor(rng() * 3), depth: item.depth,
      });
      diffs.push({
        x: item.x + 44, y: item.y - 14, r: 40, type, kind: "tambahan",
        label: MUTATION_LABEL[type], found: false,
      });
      return;
    }
    diffs.push({
      x: item.x, y: item.y - 16 * item.s, r: Math.max(36, 34 * item.s + 12),
      type, kind: item.kind, label: MUTATION_LABEL[type], found: false,
    });
  });

  right.sort((a, b) => a.y - b.y);
  return { city, seed, left, right, diffs };
}

// Tantangan kilat: kota acak dari tanggal, waktu lebih singkat, koin dobel.
export function dailyCity(date = new Date()) {
  const daySeed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  const rng = makeRng(daySeed);
  const base = CITIES[Math.floor(rng() * CITIES.length)];
  return {
    ...base, id: 99, name: `Kilat: ${base.name}`, time: 90,
    diffs: Math.min(10, base.diffs + 2), daily: true, seed: daySeed * 7 + 13,
  };
}
