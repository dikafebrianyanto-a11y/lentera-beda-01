// art.js — pelukis kanvas: latar 12 biome dan 20 jenis benda, semua digambar prosedural.
// Benda digambar dengan titik alas di (x, y) dan skala s; variant mengubah corak.

import { PANEL_W, PANEL_H, PROP_COLORS, makeRng } from "./scenes.js";

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, w) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.stroke();
}

// ---------- latar ----------
function paintSky(ctx, city, rng) {
  const grad = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  grad.addColorStop(0, city.sky[0]);
  grad.addColorStop(0.45, city.sky[1]);
  grad.addColorStop(1, city.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  const night = city.biome === "festival" || city.biome === "puncak";
  if (night) {
    for (let i = 0; i < 130; i++) {
      const x = rng() * PANEL_W, y = rng() * 250, r = rng() * 1.7 + 0.4;
      circle(ctx, x, y, r, `rgba(255,246,200,${0.35 + rng() * 0.6})`);
    }
    circle(ctx, 556, 66, 30, "#fff6d8");
    circle(ctx, 544, 58, 26, city.sky[0]);
    circle(ctx, 556, 66, 44, "rgba(255,240,190,0.10)");
  } else {
    const sunX = city.biome === "pelabuhan" || city.biome === "stasiun" ? 470 : 110;
    const sunY = city.biome === "danau" ? 92 : 76;
    circle(ctx, sunX, sunY, 58, "rgba(255,236,170,0.30)");
    circle(ctx, sunX, sunY, 36, "#fff3c4");
    circle(ctx, sunX, sunY, 29, "#ffe89a");
  }
}

function paintFarSilhouette(ctx, city, rng) {
  ctx.fillStyle = city.far;
  const b = city.biome;
  if (b === "gunung" || b === "puncak") {
    tri(ctx, 120, 300, 330, 60, 540, 300, city.far);
    tri(ctx, 268, 132, 330, 60, 392, 132, b === "puncak" ? "#e8ecff" : "#5c3a30");
    if (b === "gunung") {
      for (let i = 0; i < 9; i++) {
        circle(ctx, 330 + (rng() - 0.5) * 46 - i * 7, 52 - i * 13, 10 + i * 3.4, "rgba(240,230,225,0.55)");
      }
      tri(ctx, 312, 96, 330, 60, 348, 96, "#ff7a3d");
    }
    tri(ctx, -60, 310, 120, 150, 300, 310, shade(city.far, -18));
    tri(ctx, 380, 310, 560, 160, 720, 310, shade(city.far, -12));
  } else if (b === "kota" || b === "stasiun" || b === "festival") {
    let x = -10;
    while (x < PANEL_W + 20) {
      const w = 42 + rng() * 58, h = 92 + rng() * 128;
      ctx.fillStyle = shade(city.far, Math.floor(rng() * 26) - 8);
      ctx.fillRect(x, 300 - h, w, h);
      if (rng() < 0.5) tri(ctx, x - 3, 300 - h, x + w / 2, 300 - h - 24, x + w + 3, 300 - h, shade(city.far, -26));
      ctx.fillStyle = "rgba(255,220,140,0.85)";
      for (let wy = 300 - h + 14; wy < 288; wy += 20) {
        for (let wx = x + 8; wx < x + w - 8; wx += 16) {
          if (rng() < 0.55) ctx.fillRect(wx, wy, 7, 10);
        }
      }
      x += w + 4 + rng() * 12;
    }
  } else {
    // Bukit berlapis untuk biome alam.
    for (const [base, amp, col] of [[252, 62, shade(city.far, 22)], [292, 44, city.far]]) {
      ctx.beginPath(); ctx.moveTo(0, PANEL_H);
      for (let x = 0; x <= PANEL_W; x += 32) {
        ctx.lineTo(x, base - Math.sin(x * 0.011 + base) * amp * 0.5 - rng() * amp * 0.42);
      }
      ctx.lineTo(PANEL_W, PANEL_H); ctx.closePath();
      ctx.fillStyle = col; ctx.fill();
    }
    for (let i = 0; i < 42; i++) {
      const x = rng() * PANEL_W, y = 238 + rng() * 52, s = 0.5 + rng() * 0.7;
      tri(ctx, x - 9 * s, y, x, y - 26 * s, x + 9 * s, y, shade(city.far, -22));
    }
  }
}

function paintGround(ctx, city, rng) {
  const b = city.biome;
  const grad = ctx.createLinearGradient(0, 270, 0, PANEL_H);
  grad.addColorStop(0, city.ground);
  grad.addColorStop(1, city.ground2);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 292);
  for (let x = 0; x <= PANEL_W; x += 40) ctx.lineTo(x, 292 + Math.sin(x * 0.02) * 7);
  ctx.lineTo(PANEL_W, PANEL_H); ctx.lineTo(0, PANEL_H); ctx.closePath(); ctx.fill();

  if (b === "pelabuhan" || b === "danau" || b === "pantai") {
    const waterTop = b === "pantai" ? 262 : 288;
    const wg = ctx.createLinearGradient(0, waterTop, 0, PANEL_H);
    wg.addColorStop(0, b === "pantai" ? "#4fc3e8" : city.ground);
    wg.addColorStop(1, city.ground2);
    ctx.fillStyle = wg;
    ctx.fillRect(0, waterTop, PANEL_W, (b === "pantai" ? 108 : PANEL_H - waterTop));
    ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
    for (let i = 0; i < 46; i++) {
      const x = rng() * PANEL_W, y = waterTop + 10 + rng() * 96, w = 14 + rng() * 34;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + w / 2, y - 4, x + w, y); ctx.stroke();
    }
    if (b === "pantai") {
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.beginPath(); ctx.ellipse(PANEL_W / 2, 372, PANEL_W * 0.62, 13, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (b === "sawah" || b === "kebun") {
    for (let row = 0; row < 7; row++) {
      const y = 300 + row * 27;
      ctx.strokeStyle = row % 2 ? "rgba(255,255,220,0.30)" : "rgba(20,70,25,0.35)";
      ctx.lineWidth = 7;
      ctx.beginPath();
      for (let x = 0; x <= PANEL_W; x += 26) {
        const yy = y + Math.sin(x * 0.016 + row * 1.7) * 9;
        x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
  }
  if (b === "stasiun") {
    for (const y of [402, 438]) {
      line(ctx, 0, y, PANEL_W, y - 16, "#3a2f3e", 5);
      line(ctx, 0, y + 12, PANEL_W, y - 4, "#8a7a8a", 3);
      for (let x = 6; x < PANEL_W; x += 34) line(ctx, x, y + 14, x + 8, y - 6, "#4f3f36", 6);
    }
  }
  if (b === "pasar" || b === "kota" || b === "festival" || b === "stasiun") {
    // Jalan berbatu di bagian bawah.
    ctx.fillStyle = "rgba(0,0,0,0.16)";
    ctx.fillRect(0, 414, PANEL_W, 66);
    for (let i = 0; i < 70; i++) {
      const x = rng() * PANEL_W, y = 420 + rng() * 54;
      ctx.beginPath(); ctx.ellipse(x, y, 13 + rng() * 12, 5 + rng() * 4, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,240,210,${0.05 + rng() * 0.09})`; ctx.fill();
    }
  }
  // Tekstur tanah: titik dan rumput kecil.
  for (let i = 0; i < 150; i++) {
    const x = rng() * PANEL_W, y = 300 + rng() * 172;
    if (rng() < 0.5) circle(ctx, x, y, 1.6 + rng() * 2.2, "rgba(255,255,255,0.13)");
    else line(ctx, x, y, x + (rng() - 0.5) * 6, y - 6 - rng() * 6, "rgba(20,60,30,0.35)", 2);
  }
  if (b === "festival" || b === "pasar") {
    // Rentengan lampu gantung melintasi adegan.
    for (const [y0, sag] of [[58, 46], [112, 38]]) {
      ctx.strokeStyle = "rgba(20,14,40,0.65)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6, y0);
      ctx.quadraticCurveTo(PANEL_W / 2, y0 + sag * 2, PANEL_W + 6, y0 - 8); ctx.stroke();
      for (let i = 0; i <= 15; i++) {
        const t = i / 15;
        const x = -6 + t * (PANEL_W + 12);
        const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * (y0 - 8);
        const col = PROP_COLORS[(i + (y0 > 80 ? 4 : 0)) % PROP_COLORS.length];
        circle(ctx, x, y + 11, 13, "rgba(255,220,150,0.20)");
        ctx.beginPath(); ctx.ellipse(x, y + 11, 7.5, 9.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = col; ctx.fill();
        ctx.fillStyle = "#3a2c1a"; ctx.fillRect(x - 3, y - 1, 6, 4);
      }
    }
  }
  if (b === "hutan") {
    for (let i = 0; i < 40; i++) {
      circle(ctx, rng() * PANEL_W, 160 + rng() * 280, 2 + rng() * 2.4, "rgba(220,255,170,0.75)");
    }
  }
  if (b === "danau") {
    for (const y of [268, 306, 352]) {
      const fog = ctx.createLinearGradient(0, y - 16, 0, y + 16);
      fog.addColorStop(0, "rgba(255,255,255,0)");
      fog.addColorStop(0.5, "rgba(255,255,255,0.34)");
      fog.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = fog; ctx.fillRect(0, y - 16, PANEL_W, 32);
    }
  }
}

// ---------- benda ----------
function pattern(ctx, x, y, w, h, variant, col) {
  if (variant === 0) return;
  ctx.save();
  rr(ctx, x, y, w, h, 3); ctx.clip();
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  if (variant === 1) {
    for (let i = -2; i < 7; i++) ctx.fillRect(x + i * 11, y - 2, 5, h + 4);
  } else {
    for (let i = 0; i < 12; i++) {
      circle(ctx, x + 5 + (i % 4) * (w / 3.4), y + 5 + Math.floor(i / 4) * (h / 2.6), 3, "rgba(255,255,255,0.8)");
    }
  }
  ctx.restore();
  void col;
}

// Warna alami per jenis: mutasi warna menggeser indeks palet, jadi pohon tetap
// hijau/kekuningan, batu tetap kelabu — perbedaan terlihat tanpa merusak adegan.
const NATURAL = {
  pohon: ["#3f9e57", "#57b84f", "#2e7d46", "#79cf62", "#d98a2e", "#c95a3a", "#2e9e8a", "#8ab84f", "#e0b84f", "#4c9440", "#b84f6e", "#5da86b"],
  semak: ["#3f9e57", "#57b84f", "#2e7d46", "#79cf62", "#d98a2e", "#c95a3a", "#2e9e8a", "#8ab84f", "#e0b84f", "#4c9440", "#b84f6e", "#5da86b"],
  batu: ["#9a93a8", "#8a8296", "#a89a8a", "#7d8a96", "#b0a4b8", "#96826e", "#a8b0a0", "#8f7d8a", "#b8ac96", "#7a8a7d", "#a09484", "#948aa8"],
};

const PAINTERS = {
  pohon(ctx, it, col) {
    col = NATURAL.pohon[it.c % NATURAL.pohon.length];
    const s = it.s;
    ctx.fillStyle = "#6b4529";
    ctx.fillRect(it.x - 3.4 * s, it.y - 30 * s, 6.8 * s, 30 * s);
    line(ctx, it.x, it.y - 24 * s, it.x - 15 * s, it.y - 40 * s, "#6b4529", 4 * s);
    line(ctx, it.x, it.y - 27 * s, it.x + 14 * s, it.y - 44 * s, "#6b4529", 4 * s);
    const greens = [shade(col, -46), col, shade(col, 34)];
    const blobs = [[0, -56, 25], [-19, -42, 18], [19, -44, 19], [-7, -68, 17], [11, -66, 15]];
    blobs.forEach(([dx, dy, r], i) => circle(ctx, it.x + dx * s, it.y + dy * s, r * s, greens[i % 3]));
    if (it.variant !== 0) {
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4 + it.variant;
        circle(ctx, it.x + Math.cos(a) * 18 * s, it.y + (-52 + Math.sin(a) * 15) * s, 3.4 * s, it.variant === 1 ? "#ff5d7e" : "#ffc94d");
      }
    }
  },
  rumah(ctx, it, col) {
    const s = it.s, w = 58 * s, h = 42 * s;
    ctx.fillStyle = shade(col, 66); ctx.fillRect(it.x - w / 2, it.y - h, w, h);
    pattern(ctx, it.x - w / 2, it.y - h, w, h, it.variant, col);
    tri(ctx, it.x - w / 2 - 7 * s, it.y - h, it.x, it.y - h - 27 * s, it.x + w / 2 + 7 * s, it.y - h, shade(col, -38));
    ctx.fillStyle = "#5c3a24"; ctx.fillRect(it.x - 7 * s, it.y - 24 * s, 14 * s, 24 * s);
    circle(ctx, it.x + 4 * s, it.y - 12 * s, 1.8 * s, "#ffc94d");
    for (const dx of [-19, 13]) {
      ctx.fillStyle = "#fff2b8"; ctx.fillRect(it.x + dx * s, it.y - 34 * s, 13 * s, 13 * s);
      ctx.strokeStyle = "#5c3a24"; ctx.lineWidth = 2 * s;
      ctx.strokeRect(it.x + dx * s, it.y - 34 * s, 13 * s, 13 * s);
      line(ctx, it.x + (dx + 6.5) * s, it.y - 34 * s, it.x + (dx + 6.5) * s, it.y - 21 * s, "#5c3a24", 1.6 * s);
    }
    ctx.fillStyle = shade(col, -70); ctx.fillRect(it.x + 15 * s, it.y - h - 30 * s, 9 * s, 18 * s);
  },
  kios(ctx, it, col) {
    const s = it.s, w = 62 * s;
    ctx.fillStyle = "#8a5a3b"; ctx.fillRect(it.x - w / 2, it.y - 30 * s, w, 30 * s);
    for (let i = 0; i < 6; i++) {
      circle(ctx, it.x - w / 2 + 8 * s + i * 10 * s, it.y - 34 * s, 5.4 * s, PROP_COLORS[(it.c + i * 2) % PROP_COLORS.length]);
      circle(ctx, it.x - w / 2 + 12 * s + i * 10 * s, it.y - 41 * s, 4.6 * s, PROP_COLORS[(it.c + i * 3 + 1) % PROP_COLORS.length]);
    }
    for (const dx of [-w / 2 + 3 * s, w / 2 - 6 * s]) {
      ctx.fillStyle = "#6b4529"; ctx.fillRect(it.x + dx, it.y - 56 * s, 4 * s, 56 * s);
    }
    // Atap tenda bergaris.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(it.x - w / 2 - 8 * s, it.y - 52 * s);
    ctx.lineTo(it.x, it.y - 74 * s);
    ctx.lineTo(it.x + w / 2 + 8 * s, it.y - 52 * s);
    ctx.closePath(); ctx.clip();
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 2 ? "#fff6e3" : col;
      ctx.fillRect(it.x - w / 2 - 8 * s + i * 9.4 * s, it.y - 76 * s, 9.4 * s, 28 * s);
    }
    ctx.restore();
    if (it.variant === 2) circle(ctx, it.x, it.y - 78 * s, 4.5 * s, "#ffc94d");
  },
  lampu(ctx, it, col) {
    const s = it.s;
    line(ctx, it.x, it.y, it.x, it.y - 58 * s, "#2e2440", 4.4 * s);
    line(ctx, it.x, it.y - 58 * s, it.x + (it.flip ? -17 : 17) * s, it.y - 58 * s, "#2e2440", 3.6 * s);
    const lx = it.x + (it.flip ? -19 : 19) * s;
    circle(ctx, lx, it.y - 49 * s, 17 * s, "rgba(255,220,140,0.30)");
    ctx.beginPath(); ctx.ellipse(lx, it.y - 49 * s, 8 * s, 10.5 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = "#2e2440"; ctx.lineWidth = 2 * s; ctx.stroke();
    ctx.fillStyle = "#2e2440"; ctx.fillRect(lx - 5 * s, it.y - 62 * s, 10 * s, 4.5 * s);
    ctx.fillStyle = "#2e2440"; ctx.fillRect(it.x - 6 * s, it.y - 4 * s, 12 * s, 4 * s);
  },
  lampion(ctx, it, col) {
    const s = it.s;
    line(ctx, it.x, it.y - 34 * s, it.x, it.y - 22 * s, "rgba(20,14,40,0.8)", 2 * s);
    circle(ctx, it.x, it.y - 8 * s, 24 * s, "rgba(255,220,150,0.22)");
    ctx.beginPath(); ctx.ellipse(it.x, it.y - 8 * s, 14 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = "rgba(90,40,10,0.55)"; ctx.lineWidth = 1.6 * s;
    for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
      ctx.beginPath(); ctx.ellipse(it.x, it.y - 8 * s, Math.max(2, 14 * Math.abs(k)) * s, 17 * s, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = "#8a5a1a";
    ctx.fillRect(it.x - 6 * s, it.y - 27 * s, 12 * s, 4.5 * s);
    ctx.fillRect(it.x - 6 * s, it.y + 8 * s, 12 * s, 4.5 * s);
    line(ctx, it.x, it.y + 12 * s, it.x, it.y + 22 * s, "#ffc94d", 2.6 * s);
    if (it.variant === 1) circle(ctx, it.x, it.y - 8 * s, 4.6 * s, "#fff6e3");
    if (it.variant === 2) {
      ctx.fillStyle = "#fff6e3"; ctx.font = `900 ${13 * s}px sans-serif`;
      ctx.textAlign = "center"; ctx.fillText("福", it.x, it.y - 3 * s);
    }
  },
  perahu(ctx, it, col) {
    const s = it.s, dir = it.flip ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(it.x - 36 * s, it.y - 12 * s);
    ctx.lineTo(it.x + 36 * s, it.y - 12 * s);
    ctx.lineTo(it.x + 25 * s, it.y + 3 * s);
    ctx.lineTo(it.x - 25 * s, it.y + 3 * s);
    ctx.closePath(); ctx.fillStyle = shade(col, -30); ctx.fill();
    pattern(ctx, it.x - 30 * s, it.y - 12 * s, 60 * s, 11 * s, it.variant, col);
    line(ctx, it.x, it.y - 12 * s, it.x, it.y - 62 * s, "#5c3a24", 3.6 * s);
    tri(ctx, it.x + 3 * s, it.y - 60 * s, it.x + 3 * s, it.y - 16 * s, it.x + dir * 30 * s, it.y - 16 * s, col);
    tri(ctx, it.x - 3 * s, it.y - 56 * s, it.x - 3 * s, it.y - 16 * s, it.x - dir * 20 * s, it.y - 16 * s, "#fff6e3");
    tri(ctx, it.x, it.y - 62 * s, it.x, it.y - 52 * s, it.x + dir * 13 * s, it.y - 57 * s, "#ff5d7e");
    ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.ellipse(it.x, it.y + 7 * s, 34 * s, 5 * s, 0, 0, Math.PI * 2); ctx.stroke();
  },
  awan(ctx, it, col) {
    const s = it.s;
    const base = it.variant === 2 ? shade(col, 92) : "rgba(255,255,255,0.94)";
    for (const [dx, dy, r] of [[-22, 0, 15], [0, -9, 20], [23, -1, 16], [2, 3, 18]]) {
      circle(ctx, it.x + dx * s, it.y + dy * s, r * s, base);
    }
    ctx.fillStyle = base;
    ctx.fillRect(it.x - 34 * s, it.y - 2 * s, 68 * s, 11 * s);
    if (it.variant === 1) {
      ctx.strokeStyle = "rgba(90,150,220,0.75)"; ctx.lineWidth = 2.4 * s;
      for (let i = -2; i <= 2; i++) {
        line(ctx, it.x + i * 13 * s, it.y + 14 * s, it.x + i * 13 * s - 4 * s, it.y + 25 * s, "rgba(90,150,220,0.75)", 2.4 * s);
      }
    }
  },
  burung(ctx, it, col) {
    const s = it.s, dir = it.flip ? -1 : 1;
    ctx.strokeStyle = shade(col, -40); ctx.lineWidth = 3.2 * s; ctx.lineCap = "round";
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(it.x, it.y);
      ctx.quadraticCurveTo(it.x + side * 13 * s, it.y - 11 * s, it.x + side * 25 * s, it.y - 3 * s);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(it.x, it.y + 2 * s, 11 * s, 6.5 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill();
    circle(ctx, it.x + dir * 11 * s, it.y - 2 * s, 5.4 * s, shade(col, 26));
    tri(ctx, it.x + dir * 15 * s, it.y - 3 * s, it.x + dir * 22 * s, it.y - 1 * s, it.x + dir * 15 * s, it.y + 1.4 * s, "#ff9d2e");
    circle(ctx, it.x + dir * 12.4 * s, it.y - 3.4 * s, 1.5 * s, "#171233");
    if (it.variant === 2) line(ctx, it.x - dir * 10 * s, it.y + 3 * s, it.x - dir * 22 * s, it.y + 9 * s, shade(col, -40), 3.4 * s);
  },
  bunga(ctx, it, col) {
    const s = it.s;
    for (let i = -1; i <= 1; i++) {
      const fx = it.x + i * 13 * s, fy = it.y - (26 + (i === 0 ? 9 : 0)) * s;
      line(ctx, it.x + i * 6 * s, it.y, fx, fy + 6 * s, "#2e7d46", 2.8 * s);
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2 + it.variant;
        circle(ctx, fx + Math.cos(a) * 6.4 * s, fy + Math.sin(a) * 6.4 * s, 5 * s, p % 2 ? shade(col, 34) : col);
      }
      circle(ctx, fx, fy, 4.2 * s, "#fff2b8");
    }
    ctx.beginPath(); ctx.ellipse(it.x - 9 * s, it.y - 8 * s, 8 * s, 4 * s, -0.6, 0, Math.PI * 2);
    ctx.fillStyle = "#3f9e57"; ctx.fill();
    ctx.beginPath(); ctx.ellipse(it.x + 10 * s, it.y - 11 * s, 8 * s, 4 * s, 0.6, 0, Math.PI * 2); ctx.fill();
  },
  batu(ctx, it, col) {
    col = NATURAL.batu[it.c % NATURAL.batu.length];
    const s = it.s;
    ctx.beginPath();
    ctx.moveTo(it.x - 24 * s, it.y);
    ctx.lineTo(it.x - 15 * s, it.y - 20 * s);
    ctx.lineTo(it.x + 2 * s, it.y - 29 * s);
    ctx.lineTo(it.x + 20 * s, it.y - 17 * s);
    ctx.lineTo(it.x + 25 * s, it.y);
    ctx.closePath();
    ctx.fillStyle = shade(col, 30); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(it.x - 15 * s, it.y - 20 * s);
    ctx.lineTo(it.x + 2 * s, it.y - 29 * s);
    ctx.lineTo(it.x + 4 * s, it.y);
    ctx.lineTo(it.x - 10 * s, it.y);
    ctx.closePath(); ctx.fillStyle = "rgba(255,255,255,0.28)"; ctx.fill();
    if (it.variant !== 0) {
      circle(ctx, it.x - 6 * s, it.y - 13 * s, 3 * s, "rgba(0,0,0,0.25)");
      circle(ctx, it.x + 11 * s, it.y - 8 * s, 2.4 * s, "rgba(0,0,0,0.25)");
    }
  },
  payung(ctx, it, col) {
    const s = it.s;
    line(ctx, it.x, it.y, it.x + 4 * s, it.y - 44 * s, "#8a5a3b", 3.6 * s);
    ctx.save();
    ctx.beginPath(); ctx.arc(it.x + 4 * s, it.y - 42 * s, 34 * s, Math.PI, 0); ctx.closePath(); ctx.clip();
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = i % 2 ? "#fff6e3" : col;
      ctx.fillRect(it.x - 32 * s + i * 10.4 * s, it.y - 78 * s, 10.4 * s, 38 * s);
    }
    ctx.restore();
    ctx.strokeStyle = shade(col, -50); ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.arc(it.x + 4 * s, it.y - 42 * s, 34 * s, Math.PI, 0); ctx.stroke();
    if (it.variant === 2) {
      ctx.fillStyle = "#fff6e3";
      ctx.fillRect(it.x - 24 * s, it.y - 3 * s, 46 * s, 7 * s);
      ctx.fillStyle = col; ctx.fillRect(it.x - 24 * s, it.y - 3 * s, 15 * s, 7 * s);
      ctx.fillRect(it.x + 7 * s, it.y - 3 * s, 15 * s, 7 * s);
    }
  },
  gerobak(ctx, it, col) {
    const s = it.s, dir = it.flip ? -1 : 1;
    ctx.fillStyle = shade(col, -16);
    rr(ctx, it.x - 30 * s, it.y - 34 * s, 60 * s, 22 * s, 4 * s); ctx.fill();
    pattern(ctx, it.x - 30 * s, it.y - 34 * s, 60 * s, 22 * s, it.variant, col);
    for (let i = 0; i < 5; i++) {
      circle(ctx, it.x - 20 * s + i * 10 * s, it.y - 38 * s, 6 * s, PROP_COLORS[(it.c + i * 3) % PROP_COLORS.length]);
    }
    line(ctx, it.x + dir * 30 * s, it.y - 26 * s, it.x + dir * 46 * s, it.y - 36 * s, "#6b4529", 3.6 * s);
    for (const dx of [-19, 19]) {
      circle(ctx, it.x + dx * s, it.y - 7 * s, 9 * s, "#3a2c24");
      circle(ctx, it.x + dx * s, it.y - 7 * s, 4 * s, "#c9a876");
    }
    line(ctx, it.x - 30 * s, it.y - 34 * s, it.x - 30 * s, it.y - 58 * s, "#6b4529", 3.4 * s);
    line(ctx, it.x + 30 * s, it.y - 34 * s, it.x + 30 * s, it.y - 58 * s, "#6b4529", 3.4 * s);
    tri(ctx, it.x - 38 * s, it.y - 56 * s, it.x, it.y - 74 * s, it.x + 38 * s, it.y - 56 * s, col);
  },
  menara(ctx, it, col) {
    const s = it.s;
    ctx.fillStyle = shade(col, 58);
    ctx.beginPath();
    ctx.moveTo(it.x - 17 * s, it.y); ctx.lineTo(it.x - 12 * s, it.y - 78 * s);
    ctx.lineTo(it.x + 12 * s, it.y - 78 * s); ctx.lineTo(it.x + 17 * s, it.y);
    ctx.closePath(); ctx.fill();
    pattern(ctx, it.x - 15 * s, it.y - 76 * s, 30 * s, 74 * s, it.variant, col);
    circle(ctx, it.x, it.y - 62 * s, 10 * s, "#fff6e3");
    ctx.strokeStyle = "#3a2c24"; ctx.lineWidth = 2.4 * s;
    ctx.beginPath(); ctx.arc(it.x, it.y - 62 * s, 10 * s, 0, Math.PI * 2); ctx.stroke();
    line(ctx, it.x, it.y - 62 * s, it.x, it.y - 69 * s, "#3a2c24", 2.4 * s);
    line(ctx, it.x, it.y - 62 * s, it.x + 6 * s, it.y - 59 * s, "#3a2c24", 2.4 * s);
    tri(ctx, it.x - 18 * s, it.y - 78 * s, it.x, it.y - 104 * s, it.x + 18 * s, it.y - 78 * s, shade(col, -42));
    ctx.fillStyle = "#3a2c24"; ctx.fillRect(it.x - 6 * s, it.y - 22 * s, 12 * s, 22 * s);
    for (const dy of [-44, -32]) {
      ctx.fillStyle = "#fff2b8"; ctx.fillRect(it.x - 4.5 * s, it.y + dy * s, 9 * s, 10 * s);
    }
  },
  tenda(ctx, it, col) {
    const s = it.s;
    tri(ctx, it.x - 36 * s, it.y, it.x, it.y - 44 * s, it.x + 36 * s, it.y, col);
    tri(ctx, it.x, it.y - 44 * s, it.x + 36 * s, it.y, it.x + 8 * s, it.y, shade(col, -34));
    tri(ctx, it.x - 13 * s, it.y, it.x, it.y - 30 * s, it.x + 13 * s, it.y, "#2e2440");
    tri(ctx, it.x - 8 * s, it.y, it.x, it.y - 30 * s, it.x + 2 * s, it.y, "#ffb03a");
    line(ctx, it.x, it.y - 44 * s, it.x, it.y - 56 * s, "#8a5a3b", 2.6 * s);
    tri(ctx, it.x, it.y - 56 * s, it.x, it.y - 47 * s, it.x + (it.flip ? -14 : 14) * s, it.y - 51.5 * s, "#ff5d7e");
    if (it.variant === 1) {
      for (let i = 0; i < 5; i++) circle(ctx, it.x - 24 * s + i * 12 * s, it.y - (10 + (i % 2) * 8) * s, 2.6 * s, "#fff6e3");
    }
    // Api unggun kecil di depan tenda.
    circle(ctx, it.x + 30 * s, it.y - 3 * s, 10 * s, "rgba(255,150,60,0.30)");
    tri(ctx, it.x + 24 * s, it.y, it.x + 30 * s, it.y - 15 * s, it.x + 36 * s, it.y, "#ff8438");
    tri(ctx, it.x + 27 * s, it.y, it.x + 30 * s, it.y - 9 * s, it.x + 33 * s, it.y, "#ffd94d");
  },
  bintang(ctx, it, col) {
    const s = it.s;
    ctx.save();
    ctx.translate(it.x, it.y); ctx.rotate(it.variant * 0.5);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = (i % 2 ? 6.5 : 15) * s, a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      i === 0 ? ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = "rgba(255,246,200,0.9)"; ctx.lineWidth = 1.8 * s; ctx.stroke();
    ctx.restore();
    circle(ctx, it.x, it.y, 20 * s, "rgba(255,240,190,0.14)");
  },
  semak(ctx, it, col) {
    col = NATURAL.semak[it.c % NATURAL.semak.length];
    const s = it.s;
    const greens = [shade(col, -52), shade(col, -14), shade(col, 26)];
    [[-17, -9, 15], [0, -16, 19], [18, -9, 15], [-6, -24, 13], [10, -22, 12]].forEach(([dx, dy, r], i) => {
      circle(ctx, it.x + dx * s, it.y + dy * s, r * s, greens[i % 3]);
    });
    if (it.variant !== 0) {
      for (let i = 0; i < 6; i++) {
        circle(ctx, it.x + (-18 + i * 7.4) * s, it.y + (-14 - (i % 3) * 7) * s, 3 * s,
          it.variant === 1 ? "#ff5d7e" : "#ffe45e");
      }
    }
  },
  papan(ctx, it, col) {
    const s = it.s, dir = it.flip ? -1 : 1;
    line(ctx, it.x, it.y, it.x, it.y - 44 * s, "#6b4529", 5 * s);
    ctx.fillStyle = col;
    rr(ctx, it.x + (dir > 0 ? -6 : -44) * s, it.y - 58 * s, 50 * s, 19 * s, 4 * s); ctx.fill();
    tri(ctx, it.x + dir * 44 * s, it.y - 58 * s, it.x + dir * 44 * s, it.y - 39 * s,
      it.x + dir * 56 * s, it.y - 48.5 * s, col);
    ctx.fillStyle = "rgba(255,246,227,0.92)";
    const labels = ["KOTA →", "← PASAR", "DANAU →"];
    ctx.font = `900 ${10.5 * s}px sans-serif`; ctx.textAlign = "center";
    ctx.fillText(labels[it.variant % 3], it.x + dir * 19 * s, it.y - 45 * s);
    ctx.fillStyle = shade(col, -40);
    rr(ctx, it.x - 20 * s, it.y - 36 * s, 40 * s, 13 * s, 3 * s); ctx.fill();
  },
  tiang(ctx, it, col) {
    const s = it.s, dir = it.flip ? -1 : 1;
    line(ctx, it.x, it.y, it.x, it.y - 72 * s, "#4a3a52", 4 * s);
    circle(ctx, it.x, it.y - 74 * s, 4 * s, "#ffc94d");
    ctx.beginPath();
    ctx.moveTo(it.x, it.y - 72 * s);
    ctx.quadraticCurveTo(it.x + dir * 22 * s, it.y - 76 * s, it.x + dir * 40 * s, it.y - 68 * s);
    ctx.quadraticCurveTo(it.x + dir * 22 * s, it.y - 62 * s, it.x, it.y - 56 * s);
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(it.x, it.y - 64 * s);
    ctx.quadraticCurveTo(it.x + dir * 20 * s, it.y - 67 * s, it.x + dir * 38 * s, it.y - 68 * s);
    ctx.quadraticCurveTo(it.x + dir * 20 * s, it.y - 61 * s, it.x, it.y - 56 * s);
    ctx.closePath(); ctx.fillStyle = it.variant === 1 ? "#fff6e3" : shade(col, -44); ctx.fill();
    ctx.fillStyle = "#4a3a52"; ctx.fillRect(it.x - 8 * s, it.y - 4 * s, 16 * s, 4 * s);
  },
  gubuk(ctx, it, col) {
    const s = it.s, dir = it.flip ? -1 : 1;
    for (const dx of [-22, 22]) line(ctx, it.x + dx * s, it.y, it.x + dx * s, it.y - 26 * s, "#6b4529", 4.4 * s);
    ctx.fillStyle = shade(col, 40);
    ctx.fillRect(it.x - 27 * s, it.y - 44 * s, 54 * s, 22 * s);
    pattern(ctx, it.x - 27 * s, it.y - 44 * s, 54 * s, 22 * s, it.variant, col);
    ctx.fillStyle = "#3a2c24"; ctx.fillRect(it.x + dir * 4 * s, it.y - 40 * s, 15 * s, 18 * s);
    ctx.fillStyle = "#fff2b8"; ctx.fillRect(it.x - dir * 20 * s, it.y - 39 * s, 11 * s, 11 * s);
    tri(ctx, it.x - 38 * s, it.y - 42 * s, it.x, it.y - 72 * s, it.x + 38 * s, it.y - 42 * s, "#a8763e");
    ctx.strokeStyle = "rgba(90,58,24,0.6)"; ctx.lineWidth = 2 * s;
    for (let i = -3; i <= 3; i++) {
      line(ctx, it.x + i * 4 * s, it.y - 70 * s, it.x + i * 11 * s, it.y - 43 * s, "rgba(90,58,24,0.55)", 2 * s);
    }
    line(ctx, it.x - 27 * s, it.y - 22 * s, it.x + 27 * s, it.y - 22 * s, "#6b4529", 3.4 * s);
  },
  jamur(ctx, it, col) {
    const s = it.s;
    ctx.fillStyle = "#fff2dc";
    ctx.beginPath();
    ctx.moveTo(it.x - 7 * s, it.y); ctx.lineTo(it.x - 5 * s, it.y - 22 * s);
    ctx.lineTo(it.x + 5 * s, it.y - 22 * s); ctx.lineTo(it.x + 7 * s, it.y);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(it.x, it.y - 20 * s, 21 * s, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = col; ctx.fill();
    if (it.variant !== 1) {
      for (const [dx, dy, r] of [[-11, -30, 4], [2, -37, 5], [12, -28, 3.6]]) {
        circle(ctx, it.x + dx * s, it.y + dy * s, r * s, "rgba(255,246,227,0.92)");
      }
    } else {
      ctx.strokeStyle = "rgba(255,246,227,0.9)"; ctx.lineWidth = 3.4 * s;
      ctx.beginPath(); ctx.arc(it.x, it.y - 20 * s, 13 * s, Math.PI, 0); ctx.stroke();
    }
    circle(ctx, it.x + 19 * s, it.y - 6 * s, 8 * s, shade(col, 30));
    circle(ctx, it.x - 20 * s, it.y - 4 * s, 6 * s, shade(col, -20));
  },
  kupu(ctx, it, col) {
    const s = it.s;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(it.x + side * 11 * s, it.y - 8 * s, 11 * s, 7.5 * s, side * -0.55, 0, Math.PI * 2);
      ctx.fillStyle = col; ctx.fill();
      ctx.beginPath(); ctx.ellipse(it.x + side * 9 * s, it.y + 4 * s, 8.5 * s, 6 * s, side * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = shade(col, 40); ctx.fill();
      circle(ctx, it.x + side * 12 * s, it.y - 9 * s, 2.6 * s, "#fff6e3");
    }
    ctx.beginPath(); ctx.ellipse(it.x, it.y - 2 * s, 3.4 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#2e2440"; ctx.fill();
    line(ctx, it.x, it.y - 12 * s, it.x - 8 * s, it.y - 20 * s, "#2e2440", 2 * s);
    line(ctx, it.x, it.y - 12 * s, it.x + 8 * s, it.y - 20 * s, "#2e2440", 2 * s);
  },
  kereta(ctx, it, col) {
    const s = it.s, dir = it.flip ? -1 : 1;
    // Gerbong penumpang.
    ctx.fillStyle = shade(col, 20);
    rr(ctx, it.x - 52 * s, it.y - 44 * s, 62 * s, 34 * s, 5 * s); ctx.fill();
    pattern(ctx, it.x - 52 * s, it.y - 44 * s, 62 * s, 34 * s, it.variant, col);
    ctx.fillStyle = shade(col, -46); ctx.fillRect(it.x - 52 * s, it.y - 50 * s, 62 * s, 8 * s);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = "#fff2b8";
      ctx.fillRect(it.x - 46 * s + i * 15 * s, it.y - 38 * s, 10 * s, 12 * s);
    }
    // Lokomotif.
    const lx = it.x + dir * 34 * s;
    ctx.fillStyle = shade(col, -30);
    rr(ctx, lx - 24 * s, it.y - 40 * s, 48 * s, 30 * s, 5 * s); ctx.fill();
    ctx.fillRect(lx - dir * 22 * s - 9 * s, it.y - 62 * s, 18 * s, 24 * s);
    ctx.fillStyle = "#fff2b8";
    ctx.fillRect(lx - dir * 22 * s - 6 * s, it.y - 58 * s, 12 * s, 11 * s);
    ctx.fillStyle = "#2e2440";
    ctx.fillRect(lx + dir * 14 * s - 5 * s, it.y - 58 * s, 10 * s, 20 * s);
    for (let i = 0; i < 3; i++) {
      circle(ctx, lx + dir * 19 * s + i * 5 * s, it.y - 64 * s - i * 9 * s, (6 + i * 3.4) * s, "rgba(245,240,235,0.65)");
    }
    circle(ctx, lx + dir * 25 * s, it.y - 30 * s, 5 * s, "#ffe89a");
    for (const dx of [-40, -16, 22, 44]) {
      circle(ctx, it.x + dx * s, it.y - 5 * s, 8 * s, "#2e2440");
      circle(ctx, it.x + dx * s, it.y - 5 * s, 3.4 * s, "#c9a876");
    }
  },
};

export function paintScene(ctx, scene, side) {
  const { city } = scene;
  const rng = makeRng(scene.seed * 31 + 7);
  paintSky(ctx, city, rng);
  paintFarSilhouette(ctx, city, rng);
  paintGround(ctx, city, rng);
  const items = side === "left" ? scene.left : scene.right;
  for (const item of items) {
    if (item.hidden) continue;
    // Bayangan tanah lembut supaya benda terasa menempel.
    if (item.y > 190) {
      ctx.beginPath();
      ctx.ellipse(item.x, item.y + 3, 26 * item.s, 6 * item.s, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(10,6,30,0.20)"; ctx.fill();
    }
    const painter = PAINTERS[item.kind] || PAINTERS.semak;
    painter(ctx, item, PROP_COLORS[item.c % PROP_COLORS.length]);
  }
  // Vignette hangat di tepi panel.
  const vg = ctx.createRadialGradient(320, 240, 300, 320, 240, 470);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(16,8,40,0.20)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

// Peta kampanye: kepulauan bergaya, rute putus-putus, simpul kota.
export const MAP_NODES = [
  [86, 322], [168, 252], [248, 318], [322, 216], [398, 292], [462, 178],
  [540, 262], [606, 158], [676, 238], [742, 140], [812, 222], [868, 116],
];

export function paintMap(ctx, cities, progress) {
  const W = 920, H = 430;
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, "#1d3a6e"); grad.addColorStop(0.6, "#1a4a72"); grad.addColorStop(1, "#123a5e");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  const rng = makeRng(20261216);
  ctx.strokeStyle = "rgba(160,220,255,0.20)"; ctx.lineWidth = 2; ctx.lineCap = "round";
  for (let i = 0; i < 60; i++) {
    const x = rng() * W, y = rng() * H, w = 16 + rng() * 36;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - 5, x + w, y); ctx.stroke();
  }
  // Daratan: gumpalan pulau di sekitar simpul.
  for (const [x, y] of MAP_NODES) {
    for (const [dx, dy, r] of [[0, 6, 56], [-38, 14, 34], [40, 12, 36], [-12, -16, 30], [22, -12, 27]]) {
      ctx.beginPath(); ctx.ellipse(x + dx, y + dy, r, r * 0.62, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#3f9e57"; ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(x, y + 2, 52, 30, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#57b84f"; ctx.fill();
    ctx.beginPath(); ctx.ellipse(x - 8, y - 6, 34, 19, -0.2, 0, Math.PI * 2);
    ctx.fillStyle = "#79cf62"; ctx.fill();
    for (let i = 0; i < 5; i++) {
      const tx = x - 34 + rng() * 68, ty = y - 14 + rng() * 26;
      tri(ctx, tx - 7, ty, tx, ty - 19, tx + 7, ty, "#2e7d46");
    }
  }
  // Rute ekspedisi.
  ctx.strokeStyle = "#ffc94d"; ctx.lineWidth = 4; ctx.setLineDash([2, 13]); ctx.lineCap = "round";
  ctx.beginPath();
  MAP_NODES.forEach(([x, y], i) => {
    if (i === 0) ctx.moveTo(x, y);
    else {
      const [px, py] = MAP_NODES[i - 1];
      ctx.quadraticCurveTo((px + x) / 2, Math.min(py, y) - 44, x, y);
    }
  });
  ctx.stroke(); ctx.setLineDash([]);
  // Kompas.
  ctx.save(); ctx.translate(862, 372);
  circle(ctx, 0, 0, 34, "rgba(23,18,51,0.55)");
  ctx.strokeStyle = "#ffc94d"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.stroke();
  tri(ctx, 0, -30, 7, 0, -7, 0, "#ffc94d");
  tri(ctx, 0, 30, 7, 0, -7, 0, "#c9bdf2");
  tri(ctx, -30, 0, 0, 7, 0, -7, "#8d7fc9");
  tri(ctx, 30, 0, 0, 7, 0, -7, "#8d7fc9");
  ctx.fillStyle = "#fff6e3"; ctx.font = "900 13px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("U", 0, -38);
  ctx.restore();
  // Simpul kota.
  cities.forEach((city, i) => {
    const [x, y] = MAP_NODES[i];
    const state = progress[i] || {};
    const unlocked = i === 0 || (progress[i - 1] && progress[i - 1].stars > 0);
    circle(ctx, x, y, 27, "rgba(10,6,30,0.35)");
    circle(ctx, x, y, 23, unlocked ? (state.stars ? "#2ee6c8" : "#ffc94d") : "#57489e");
    ctx.strokeStyle = "#171233"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 23, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#241a4d"; ctx.font = "900 17px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(unlocked ? String(city.id) : "🔒", x, y + 6);
    ctx.font = "800 12.5px sans-serif";
    ctx.fillStyle = "rgba(10,6,30,0.65)";
    const SHORT = ["Sukamaju", "Pelabuhan", "Sawah", "Hutan Rimba", "Batavia", "Festival",
      "Pantai Biru", "Danau Kabut", "Kebun Teh", "Stasiun", "Gunung Api", "Puncak Bintang"];
    const label = SHORT[i] || city.name;
    const w = ctx.measureText(label).width + 16;
    rr(ctx, x - w / 2, y + 29, w, 19, 9); ctx.fill();
    ctx.fillStyle = "#fff6e3";
    ctx.fillText(label, x, y + 43);
    if (state.stars) {
      ctx.fillStyle = "#ffc94d"; ctx.font = "13px sans-serif";
      ctx.fillText("★".repeat(state.stars) + "☆".repeat(3 - state.stars), x, y - 31);
    }
  });
}
