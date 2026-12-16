// main.js — Lentera Beda: peta kampanye 12 kota, toko upgrade, dan permainan cari-perbedaan.
// Dua panel kanvas 640×480, penanda temuan di kedua panel, penghitung sisa, timer,
// combo, nyawa, petunjuk berbayar, lensa zoom, bidik keyboard, dan Tantangan Kilat harian.

import { CITIES, buildScene, dailyCity, rankForStars, PANEL_W, PANEL_H } from "./scenes.js";
import { paintScene, paintMap, MAP_NODES } from "./art.js";
import {
  UPGRADES, ACHIEVEMENTS, loadSave, storeSave, totalStars, upgradeCost,
  hintPrice, clickRadius, coinBonus, pushLog, starsForRun,
} from "./campaign.js";
import { sfx, startMusic, setMuted, isMuted } from "./audio.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const SHOT = params.get("shot");

let save = loadSave();
let run = null; // keadaan kota yang sedang dimainkan
let bidik = { x: PANEL_W / 2, y: PANEL_H / 2, active: false };
let lensOn = false;
let toastTimer = null;

// ---------- util ----------
function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}
function toast(text, ms = 1900) {
  const el = $("toast");
  el.textContent = text;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), ms);
}
function persist() { storeSave(save); refreshWallet(); }
function refreshWallet() {
  const stars = totalStars(save);
  $("coins").textContent = save.coins;
  $("stars").textContent = `${stars}/36`;
  $("rank").textContent = rankForStars(stars);
  const done = CITIES.filter((c) => save.progress[c.id]?.stars > 0).length;
  $("footProgress").textContent = `Kota selesai ${done}/12 · ${save.stats.totalFound} perbedaan ditemukan · combo terbaik ×${save.stats.bestCombo}`;
}

// ---------- layar peta ----------
function cityUnlocked(index) {
  return index === 0 || (save.progress[CITIES[index - 1].id]?.stars || 0) > 0;
}

function renderMap() {
  $("mapScreen").classList.remove("hidden");
  $("playScreen").classList.add("hidden");
  const progressArr = CITIES.map((c) => save.progress[c.id] || {});
  paintMap($("mapCanvas").getContext("2d"), CITIES, progressArr);
  const done = CITIES.filter((c) => save.progress[c.id]?.stars > 0).length;
  $("mapSub").textContent =
    `${done}/12 kota menyala · ${totalStars(save)}/36 bintang · gelar ${rankForStars(totalStars(save))}. Klik kota di peta atau kartu di bawah.`;

  $("cityCards").innerHTML = CITIES.map((city, i) => {
    const p = save.progress[city.id] || {};
    const unlocked = cityUnlocked(i);
    const stars = p.stars || 0;
    return `<button class="city-card ${stars ? "done" : ""}" data-city="${city.id}" ${unlocked ? "" : "disabled"}>
      <div class="cc-top"><span class="cc-num">KOTA ${city.id} · ${city.region.toUpperCase()}</span>
      <span class="cc-stars">${"★".repeat(stars)}<span class="dim">${"★".repeat(3 - stars)}</span></span></div>
      <h4>${city.name}</h4><p>${city.desc}</p>
      <p><b>${city.diffs} perbedaan</b> · ${fmtTime(city.time)}${p.bestScore ? ` · skor terbaik ${p.bestScore}` : ""}</p>
      <div class="cc-diff">${[1, 2, 3, 4, 5].map((d) => `<i class="${d <= city.diff ? "on" : ""}"></i>`).join("")}</div>
      ${unlocked ? "" : '<span class="cc-lock">🔒</span>'}
    </button>`;
  }).join("");
  document.querySelectorAll(".city-card").forEach((card) => {
    card.addEventListener("click", () => {
      const city = CITIES.find((c) => c.id === Number(card.dataset.city));
      sfx.click(); startMusic();
      startCity(city, Date.now() % 100000000);
    });
  });

  $("shopList").innerHTML = UPGRADES.map((up) => {
    const level = save.upgrades[up.id] || 0;
    const maxed = level >= up.max;
    const cost = maxed ? null : upgradeCost(up, level);
    return `<div class="shop-item">
      <div class="si-ico">${up.icon}</div>
      <div class="si-body"><b>${up.name}</b><small>${up.desc}</small>
      <div class="si-lv">${Array.from({ length: up.max }, (_, i) => `<i class="${i < level ? "on" : ""}"></i>`).join("")}</div></div>
      <button class="buy-btn" data-upgrade="${up.id}" ${maxed || save.coins < cost ? "disabled" : ""}>
        ${maxed ? "MAX" : `🪙 ${cost}`}</button>
    </div>`;
  }).join("");
  document.querySelectorAll("[data-upgrade]").forEach((btn) => {
    btn.addEventListener("click", () => buyUpgrade(btn.dataset.upgrade));
  });

  const achState = { ...save.stats, coins: save.coins, totalStars: totalStars(save) };
  $("achList").innerHTML = ACHIEVEMENTS.map((ach) => {
    const got = ach.test(achState);
    return `<div class="ach ${got ? "got" : ""}"><div class="a-ico">${ach.icon}</div>
      <div><b>${ach.name}</b><small>${ach.desc}${got ? " · tercapai" : ""}</small></div></div>`;
  }).join("");
  $("logList").innerHTML = save.log.map((entry) => `<div>${entry}</div>`).join("");
  refreshWallet();
}

function buyUpgrade(id) {
  const up = UPGRADES.find((u) => u.id === id);
  const level = save.upgrades[id] || 0;
  if (!up || level >= up.max) return;
  const cost = upgradeCost(up, level);
  if (save.coins < cost) { toast("Koin tidak cukup."); return; }
  save.coins -= cost;
  save.upgrades[id] = level + 1;
  pushLog(save, `<b>${up.name}</b> naik ke tingkat ${level + 1}.`);
  sfx.coin();
  persist();
  renderMap();
}

// ---------- permainan ----------
function startCity(city, seed, preset = null) {
  const scene = buildScene(city, seed);
  const timeTotal = city.time + (save.upgrades.waktu || 0) * 20;
  run = {
    city, scene, seed,
    timeLeft: preset?.timeLeft ?? timeTotal,
    timeTotal,
    hearts: preset?.hearts ?? (3 + (save.upgrades.hati || 0)),
    maxHearts: 3 + (save.upgrades.hati || 0),
    score: preset?.score ?? 0,
    combo: preset?.combo ?? 0,
    comboLeft: preset?.combo ? 4.2 : 0,
    misses: preset?.misses ?? 0,
    hintsUsed: 0,
    paused: false,
    over: false,
    lastTick: performance.now(),
    foundCoins: 0,
  };
  if (preset?.foundCount) {
    scene.diffs.slice(0, preset.foundCount).forEach((d) => { d.found = true; });
  }
  bidik = { x: PANEL_W / 2, y: PANEL_H / 2, active: false };
  $("mapScreen").classList.add("hidden");
  $("playScreen").classList.remove("hidden");
  $("cityName").textContent = city.name;
  $("cityMeta").textContent =
    `Kota ${city.id === 99 ? "Kilat" : city.id} · ${city.region} · ${city.diffs} perbedaan · kesulitan ${"●".repeat(city.diff)}${"○".repeat(5 - city.diff)}`;
  paintScene($("leftCanvas").getContext("2d"), scene, "left");
  paintScene($("rightCanvas").getContext("2d"), scene, "right");
  $("leftFx").innerHTML = "";
  $("rightFx").innerHTML = "";
  scene.diffs.filter((d) => d.found).forEach((d) => addMarkers(d, false));
  updateHud();
  if (!SHOT) toast(`Temukan ${city.diffs} perbedaan di ${city.name}!`, 2200);
}

function remaining() { return run.scene.diffs.filter((d) => !d.found).length; }
function foundCount() { return run.scene.diffs.filter((d) => d.found).length; }

function updateHud() {
  if (!run) return;
  const left = remaining();
  $("remainNum").textContent = left;
  $("remainDots").innerHTML = run.scene.diffs
    .map((d) => `<i class="${d.found ? "found" : ""}"></i>`).join("");
  $("foundHint").textContent = `${foundCount()} ditemukan · ${left} lagi`;
  $("timeText").textContent = fmtTime(run.timeLeft);
  const timeBar = $("timeBar");
  timeBar.style.width = `${Math.max(0, (run.timeLeft / run.timeTotal) * 100)}%`;
  timeBar.classList.toggle("low", run.timeLeft < 25);
  $("comboText").textContent = `×${Math.max(1, run.combo)}`;
  $("comboBar").style.width = `${Math.min(100, (run.comboLeft / 5) * 100)}%`;
  $("hearts").innerHTML = Array.from({ length: run.maxHearts }, (_, i) =>
    `<span class="${i < run.hearts ? "" : "lost"}">❤️</span>`).join("");
  $("scoreNum").textContent = run.score;
  $("hintCost").textContent = `${hintPrice(save)} koin`;
  $("hintBtn").disabled = save.coins < hintPrice(save) || left === 0;
  refreshWallet();
}

function fxPercent(x, y) {
  return { left: `${(x / PANEL_W) * 100}%`, top: `${(y / PANEL_H) * 100}%` };
}

function addMarkers(diff, animate = true) {
  for (const layerId of ["leftFx", "rightFx"]) {
    const marker = document.createElement("div");
    marker.className = "marker";
    Object.assign(marker.style, fxPercent(diff.x, diff.y));
    if (!animate) marker.style.animation = "none";
    $(layerId).appendChild(marker);
  }
}

function floatText(layerId, x, y, text) {
  const el = document.createElement("div");
  el.className = "float-score";
  el.textContent = text;
  Object.assign(el.style, fxPercent(x, y));
  $(layerId).appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

function markAt(x, y, layerId) {
  if (!run || run.paused || run.over) return;
  const radius = clickRadius(save, 42);
  const hit = run.scene.diffs
    .filter((d) => !d.found)
    .map((d) => ({ d, dist: Math.hypot(d.x - x, d.y - y) }))
    .filter(({ d, dist }) => dist <= Math.max(radius, d.r))
    .sort((a, b) => a.dist - b.dist)[0];

  if (hit) {
    const diff = hit.d;
    diff.found = true;
    run.combo = Math.min(9, run.combo + 1);
    run.comboLeft = 5;
    save.stats.bestCombo = Math.max(save.stats.bestCombo, run.combo);
    save.stats.totalFound++;
    const gained = Math.round((100 + run.combo * 25) * (run.city.daily ? 1.5 : 1));
    const coins = Math.round((6 + run.combo * 2) * coinBonus(save) * (run.city.daily ? 2 : 1));
    run.score += gained;
    run.foundCoins += coins;
    save.coins += coins;
    addMarkers(diff);
    floatText(layerId, diff.x, diff.y - 34, `+${gained} · 🪙${coins}`);
    sfx.find(run.combo);
    if (remaining() > 0) {
      toast(`Ketemu! ${diff.label}. Sisa ${remaining()} lagi${run.combo >= 3 ? ` · combo ×${run.combo} 🔥` : ""}`);
    }
    updateHud();
    persist();
    if (remaining() === 0) finishCity(true);
  } else {
    run.misses++;
    run.combo = 0;
    run.comboLeft = 0;
    run.hearts--;
    run.timeLeft = Math.max(0, run.timeLeft - 5);
    save.stats.totalMisses++;
    const miss = document.createElement("div");
    miss.className = "miss-x";
    miss.textContent = "✕";
    Object.assign(miss.style, fxPercent(x, y));
    $(layerId).appendChild(miss);
    setTimeout(() => miss.remove(), 720);
    const holder = $(layerId).parentElement;
    holder.classList.remove("shake");
    void holder.offsetWidth;
    holder.classList.add("shake");
    sfx.miss();
    toast(run.hearts > 0 ? "Bukan di situ! −5 detik, −1 nyawa." : "Nyawa habis!");
    updateHud();
    persist();
    if (run.hearts <= 0 || run.timeLeft <= 0) finishCity(false);
  }
}

function useHint() {
  if (!run || run.paused || run.over) return;
  const price = hintPrice(save);
  const targets = run.scene.diffs.filter((d) => !d.found);
  if (!targets.length) return;
  if (save.coins < price) { toast(`Petunjuk butuh ${price} koin.`); return; }
  save.coins -= price;
  run.hintsUsed++;
  run.score = Math.max(0, run.score - 40);
  const target = targets[Math.floor(Math.random() * targets.length)];
  for (const layerId of ["leftFx", "rightFx"]) {
    const ring = document.createElement("div");
    ring.className = "hint-ring";
    Object.assign(ring.style, fxPercent(target.x, target.y));
    $(layerId).appendChild(ring);
    setTimeout(() => ring.remove(), 2600);
  }
  sfx.hint();
  toast("Lentera menunjuk satu perbedaan…");
  updateHud();
  persist();
}

function finishCity(won) {
  if (!run || run.over) return;
  run.over = true;
  const { city } = run;
  if (won) {
    const timeBonus = Math.round(run.timeLeft) * 10;
    const heartBonus = run.hearts * 150;
    run.score += timeBonus + heartBonus;
    const stars = starsForRun({ timeLeft: run.timeLeft, timeTotal: run.timeTotal, misses: run.misses });
    const coinReward = Math.round((30 + stars * 20 + city.diff * 8) * coinBonus(save) * (city.daily ? 2 : 1));
    save.coins += coinReward;
    if (run.misses === 0) save.stats.perfectRuns++;
    let newUnlock = null;
    if (city.daily) {
      save.stats.dailyWins++;
      pushLog(save, `Tantangan Kilat dimenangkan: <b>+${coinReward} koin</b>.`);
    } else {
      const prev = save.progress[city.id] || {};
      const firstClear = !prev.stars;
      save.progress[city.id] = {
        stars: Math.max(prev.stars || 0, stars),
        bestScore: Math.max(prev.bestScore || 0, run.score),
        bestTime: Math.max(prev.bestTime || 0, Math.round(run.timeLeft)),
      };
      if (firstClear) {
        save.stats.citiesDone = CITIES.filter((c) => save.progress[c.id]?.stars > 0).length;
        const next = CITIES[city.id]; // id berikutnya = indeks kota ini
        if (next) newUnlock = next;
      }
      pushLog(save, `<b>${city.name}</b> selesai ${"★".repeat(stars)} · +${coinReward} koin.`);
    }
    sfx.win();
    setTimeout(() => sfx.coin(), 500);
    persist();
    updateHud();
    showModal(`
      <div style="font-size:44px">🏮</div>
      <h2>${city.name} Menyala!</h2>
      <p class="sub">Semua ${city.diffs} perbedaan ditemukan${run.misses === 0 ? " tanpa satu pun salah klik — sempurna!" : ""}</p>
      <div class="win-stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? "lit" : ""}">★</span>`).join("")}</div>
      <div class="stat-grid">
        <div><small>SKOR</small><b>${run.score}</b></div>
        <div><small>SISA WAKTU</small><b>${fmtTime(run.timeLeft)}</b></div>
        <div><small>KOIN BONUS</small><b>🪙 ${coinReward}</b></div>
        <div><small>BONUS WAKTU</small><b>+${timeBonus}</b></div>
        <div><small>BONUS NYAWA</small><b>+${heartBonus}</b></div>
        <div><small>SALAH KLIK</small><b>${run.misses}×</b></div>
      </div>
      ${newUnlock ? `<p class="sub">🔓 Rute baru terbuka: <b style="color:var(--gold)">${newUnlock.name}</b> (${newUnlock.diffs} perbedaan)</p>` : ""}
      <div class="modal-btns">
        ${newUnlock ? `<button class="btn accent" id="modalNext">Lanjut ke ${newUnlock.name} →</button>` : ""}
        <button class="btn" id="modalReplay">↻ Main Lagi</button>
        <button class="btn" id="modalMap">🗺️ Peta Ekspedisi</button>
      </div>`);
    if (newUnlock) $("modalNext").addEventListener("click", () => { hideModal(); startCity(newUnlock, Date.now() % 100000000); });
    $("modalReplay").addEventListener("click", () => { hideModal(); startCity(city, Date.now() % 100000000); });
    $("modalMap").addEventListener("click", () => { hideModal(); run = null; renderMap(); });
  } else {
    sfx.lose();
    pushLog(save, `Ekspedisi di <b>${city.name}</b> terhenti, ${remaining()} perbedaan belum ketemu.`);
    persist();
    showModal(`
      <div style="font-size:44px">🌧️</div>
      <h2>Lentera Padam di ${city.name}</h2>
      <p class="sub">${run.hearts <= 0 ? "Nyawa habis karena salah klik." : "Waktu habis."}
      ${foundCount()} dari ${city.diffs} perbedaan sempat ditemukan, koin temuan tetap milikmu.</p>
      <div class="stat-grid">
        <div><small>DITEMUKAN</small><b>${foundCount()}/${city.diffs}</b></div>
        <div><small>SKOR</small><b>${run.score}</b></div>
        <div><small>KOIN TEMUAN</small><b>🪙 ${run.foundCoins}</b></div>
      </div>
      <p class="sub">Tip: beli <b style="color:var(--gold)">Jam Pasir Emas</b> atau <b style="color:var(--gold)">Jimat Hati</b> di Toko Lentera.</p>
      <div class="modal-btns">
        <button class="btn accent" id="modalRetry">↻ Coba Lagi</button>
        <button class="btn" id="modalMap">🗺️ Peta Ekspedisi</button>
      </div>`);
    $("modalRetry").addEventListener("click", () => { hideModal(); startCity(city, Date.now() % 100000000); });
    $("modalMap").addEventListener("click", () => { hideModal(); run = null; renderMap(); });
  }
}

// ---------- modal ----------
function showModal(html) {
  $("modalBody").innerHTML = html;
  $("modalBackdrop").classList.remove("hidden");
}
function hideModal() { $("modalBackdrop").classList.add("hidden"); }

function showHow() {
  showModal(`
    <div style="font-size:40px">🏮</div>
    <h2>Cara Main Lentera Beda</h2>
    <ul class="how-list">
      <li>🔍 Dua gambar hampir sama. <b>Klik perbedaan</b> di panel mana pun — penanda hijau muncul di keduanya.</li>
      <li>🔢 Penghitung <b>SISA PERBEDAAN</b> di atas menunjukkan berapa yang belum ketemu.</li>
      <li>🔥 Temukan beruntun untuk <b>combo</b>: skor dan koin makin besar, tapi combo padam dalam 5 detik.</li>
      <li>❤️ Salah klik: <b>−1 nyawa dan −5 detik</b>. Nyawa atau waktu habis, lentera padam.</li>
      <li>💡 <b>Petunjuk</b> (H) melingkari satu perbedaan. <b>Lensa</b> (Z) memperbesar area kursor.</li>
      <li>⌨️ Tanpa mouse pun bisa: gerakkan <b>bidik</b> dengan tombol panah/WASD, tandai dengan <b>Enter</b>.</li>
      <li>🗺️ Selesaikan kota untuk membuka rute berikutnya, kumpulkan <b>36 bintang</b>, dan belanjakan koin di Toko Lentera.</li>
      <li>☀️ <b>Tantangan Kilat</b> tiap hari: waktu singkat, koin dobel.</li>
    </ul>
    <div class="modal-btns"><button class="btn accent" id="howClose">Siap, Nyalakan Lentera!</button></div>`);
  $("howClose").addEventListener("click", hideModal);
}

function togglePause(force) {
  if (!run || run.over) return;
  run.paused = force !== undefined ? force : !run.paused;
  if (run.paused) {
    showModal(`
      <div style="font-size:40px">⏸️</div>
      <h2>Jeda di ${run.city.name}</h2>
      <p class="sub">Sisa ${remaining()} perbedaan · waktu ${fmtTime(run.timeLeft)} · skor ${run.score}</p>
      <div class="modal-btns">
        <button class="btn accent" id="pauseResume">▶ Lanjut</button>
        <button class="btn" id="pauseRestart">↻ Ulang Kota</button>
        <button class="btn" id="pauseMap">🗺️ Peta</button>
      </div>`);
    $("pauseResume").addEventListener("click", () => togglePause(false));
    $("pauseRestart").addEventListener("click", () => { hideModal(); startCity(run.city, Date.now() % 100000000); });
    $("pauseMap").addEventListener("click", () => { hideModal(); run = null; renderMap(); });
  } else {
    hideModal();
    run.lastTick = performance.now();
  }
}

// ---------- jam permainan ----------
function tick(now) {
  requestAnimationFrame(tick);
  if (!run || run.paused || run.over || SHOT) return;
  const dt = Math.min(0.1, (now - run.lastTick) / 1000);
  run.lastTick = now;
  run.timeLeft -= dt;
  if (run.comboLeft > 0) {
    run.comboLeft -= dt;
    if (run.comboLeft <= 0) run.combo = 0;
  }
  if (run.timeLeft <= 0) {
    run.timeLeft = 0;
    updateHud();
    finishCity(false);
    return;
  }
  updateHud();
}
requestAnimationFrame(tick);

// ---------- input panel ----------
function panelCoords(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}

for (const [canvasId, layerId] of [["leftCanvas", "leftFx"], ["rightCanvas", "rightFx"]]) {
  const canvas = $(canvasId);
  canvas.addEventListener("click", (event) => {
    startMusic();
    const { x, y } = panelCoords(event, canvas);
    bidik = { x, y, active: bidik.active };
    markAt(x, y, layerId);
  });
  canvas.addEventListener("mousemove", (event) => {
    if (!lensOn || !run) return;
    const { x, y } = panelCoords(event, canvas);
    showLens(canvas, layerId, x, y);
  });
  canvas.addEventListener("mouseleave", () => hideLens());
}

// Lensa zoom: kanvas kecil yang menyalin area di sekitar kursor dengan perbesaran 2×.
let lensEl = null;
function showLens(sourceCanvas, layerId, x, y) {
  if (!lensEl) {
    lensEl = document.createElement("canvas");
    lensEl.width = 190; lensEl.height = 190;
    lensEl.style.cssText = "position:absolute;width:190px;height:190px;border-radius:50%;pointer-events:none;" +
      "border:4px solid var(--gold);box-shadow:0 10px 34px #000c;z-index:6;background:#171233";
  }
  const layer = $(layerId);
  if (lensEl.parentElement !== layer) layer.appendChild(lensEl);
  const holder = layer.parentElement.getBoundingClientRect();
  lensEl.style.left = `${(x / PANEL_W) * holder.width - 95}px`;
  lensEl.style.top = `${(y / PANEL_H) * holder.height - 95}px`;
  const ctx = lensEl.getContext("2d");
  const src = 95; // area sumber 95×95 diperbesar ke 190×190
  ctx.imageSmoothingEnabled = true;
  ctx.clearRect(0, 0, 190, 190);
  ctx.drawImage(sourceCanvas, x - src / 2, y - src / 2, src, src, 0, 0, 190, 190);
  ctx.strokeStyle = "rgba(255,201,77,0.85)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(95, 95, 26, 0, Math.PI * 2); ctx.stroke();
}
function hideLens() { if (lensEl) lensEl.remove(); }

// Bidik keyboard di panel kiri (koordinat sama untuk dua panel).
function drawBidik() {
  document.querySelectorAll(".bidik").forEach((el) => el.remove());
  if (!bidik.active || !run) return;
  for (const layerId of ["leftFx", "rightFx"]) {
    const el = document.createElement("div");
    el.className = "bidik";
    Object.assign(el.style, fxPercent(bidik.x, bidik.y));
    $(layerId).appendChild(el);
  }
}

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "m") { toggleMute(); return; }
  if (!run) {
    if (key === "escape") hideModal();
    return;
  }
  const step = event.shiftKey ? 34 : 16;
  const moves = {
    arrowleft: [-step, 0], a: [-step, 0], arrowright: [step, 0], d: [step, 0],
    arrowup: [0, -step], w: [0, -step], arrowdown: [0, step], s: [0, step],
  };
  if (moves[key]) {
    event.preventDefault();
    bidik.active = true;
    bidik.x = Math.max(10, Math.min(PANEL_W - 10, bidik.x + moves[key][0]));
    bidik.y = Math.max(10, Math.min(PANEL_H - 10, bidik.y + moves[key][1]));
    drawBidik();
  } else if (key === "enter" || key === " ") {
    event.preventDefault();
    bidik.active = true;
    drawBidik();
    markAt(bidik.x, bidik.y, "leftFx");
  } else if (key === "h") useHint();
  else if (key === "z") toggleLens();
  else if (key === "p" || key === "escape") togglePause();
});

function toggleLens() {
  lensOn = !lensOn;
  $("lensBtn").classList.toggle("on", lensOn);
  if (!lensOn) hideLens();
  toast(lensOn ? "Lensa zoom aktif — arahkan kursor ke gambar." : "Lensa zoom mati.");
}

function toggleMute() {
  const nowMuted = setMuted(!isMuted());
  save.muted = nowMuted;
  $("muteBtn").classList.toggle("off", nowMuted);
  persist();
}

// ---------- tombol ----------
$("hintBtn").addEventListener("click", useHint);
$("lensBtn").addEventListener("click", toggleLens);
$("pauseBtn").addEventListener("click", () => togglePause());
$("backBtn").addEventListener("click", () => { run = null; hideLens(); renderMap(); });
$("shuffleBtn").addEventListener("click", () => {
  if (!run || run.over) return;
  if (save.coins < 10) { toast("Acak ulang butuh 10 koin."); return; }
  save.coins -= 10;
  persist();
  startCity(run.city, Date.now() % 100000000);
  toast("Adegan diacak ulang — perbedaan baru!");
});
$("howBtn").addEventListener("click", showHow);
$("dailyBtn").addEventListener("click", () => {
  sfx.click(); startMusic();
  const city = dailyCity();
  startCity(city, city.seed);
});
$("muteBtn").addEventListener("click", toggleMute);
$("modalBackdrop").addEventListener("click", (event) => {
  if (event.target === $("modalBackdrop") && (!run || !run.paused)) hideModal();
});
$("mapCanvas").addEventListener("click", (event) => {
  const rect = event.target.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * 920;
  const y = ((event.clientY - rect.top) / rect.height) * 430;
  let best = -1, bestDist = 44;
  MAP_NODES.forEach(([nx, ny], i) => {
    const dist = Math.hypot(nx - x, ny - y);
    if (dist < bestDist) { bestDist = dist; best = i; }
  });
  if (best >= 0 && cityUnlocked(best)) {
    sfx.click(); startMusic();
    startCity(CITIES[best], Date.now() % 100000000);
  } else if (best >= 0) {
    toast(`Kota ${best + 1} masih terkunci — selesaikan kota sebelumnya.`);
  }
});

// ---------- mode tangkapan layar (?shot=...) ----------
function presetSaveForShot() {
  save = loadSave();
  save.coins = 486;
  save.progress = {
    1: { stars: 3, bestScore: 1840 }, 2: { stars: 3, bestScore: 1725 },
    3: { stars: 2, bestScore: 1510 }, 4: { stars: 3, bestScore: 1960 },
    5: { stars: 2, bestScore: 1680 }, 6: { stars: 2, bestScore: 1745 },
  };
  save.upgrades = { lensa: 2, waktu: 1, hati: 1, petunjuk: 2, koin: 1 };
  save.stats = { citiesDone: 6, bestCombo: 6, perfectRuns: 1, dailyWins: 1, totalFound: 47, totalMisses: 9 };
  save.log = [
    "<b>Festival Lampion</b> selesai ★★ · +118 koin.",
    "🔓 Rute baru terbuka: <b>Pantai Karang Biru</b>.",
    "<b>Lensa Lentera</b> naik ke tingkat 2.",
    "Tantangan Kilat dimenangkan: <b>+96 koin</b>.",
  ];
}

function init() {
  if (save.muted) { setMuted(true); $("muteBtn").classList.add("off"); }
  if (SHOT === "map") {
    presetSaveForShot();
    renderMap();
  } else if (SHOT === "play") {
    presetSaveForShot();
    startCity(CITIES[5], 61216, { foundCount: 3, combo: 4, score: 875, timeLeft: 96, hearts: 4 });
    run.comboLeft = 4.2;
    updateHud();
  } else if (SHOT === "play2") {
    presetSaveForShot();
    startCity(CITIES[6], 71616, { foundCount: 4, combo: 5, score: 1240, timeLeft: 71, hearts: 2, misses: 1 });
    run.comboLeft = 3.6;
    updateHud();
  } else if (SHOT === "win") {
    presetSaveForShot();
    startCity(CITIES[3], 41616, { foundCount: 5, combo: 6, score: 1425, timeLeft: 63, hearts: 4 });
    const last = run.scene.diffs.find((d) => !d.found);
    if (last) { last.found = true; addMarkers(last, false); }
    updateHud();
    finishCity(true);
  } else {
    renderMap();
  }
  refreshWallet();
}

init();
