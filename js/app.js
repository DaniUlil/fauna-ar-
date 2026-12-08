// Urutan DATA = targetIndex di targets.mind. Periksa status konservasi di IUCN Red List.
const DATA = [
  { nama: "Orangutan", ilmiah: "Pongo spp.", habitat: "Hutan hujan Sumatra dan Kalimantan", status: "Kritis",
    fakta: "Kera besar yang banyak menghabiskan hidupnya di atas pohon.", suara: "assets/audio/orangutan.mp3",
    foto: "assets/foto/orangutan.jpg", aksen: "#e8741e", pal: ["#ff8c28", "#c84614", "#78280f", "#ffcd78", "#3c140a"] },
  { nama: "Komodo", ilmiah: "Varanus komodoensis", habitat: "Pulau Komodo, Rinca, dan Flores (NTT)", status: "Terancam",
    fakta: "Kadal terbesar di dunia.", suara: "assets/audio/komodo.mp3",
    foto: "assets/foto/komodo.jpg", aksen: "#7db82e", pal: ["#5a8c28", "#285014", "#143014", "#bec85a", "#78aa3c"] },
  { nama: "Maleo", ilmiah: "Macrocephalon maleo", habitat: "Hutan dataran rendah Sulawesi", status: "Terancam",
    fakta: "Mengubur telurnya di tanah yang hangat dan tidak mengeraminya.", suara: "assets/audio/maleo.mp3",
    foto: "assets/foto/maleoo.jpg", aksen: "#e58c6e", pal: ["#1e1e23", "#f09682", "#f5e6cd", "#e68c1e", "#6e3c28"] },
];
const WARNA_STATUS = { Kritis: "#c0392b", Terancam: "#d98e04" };
const SOAL = [
  { q: "Hewan apa yang namanya berarti \"manusia hutan\"?", opsi: ["Orangutan", "Komodo", "Maleo"], benar: 0, info: "Orangutan berasal dari kata \"orang\" dan \"hutan\"." },
  { q: "Komodo hidup liar di wilayah mana?", opsi: ["Hutan Sumatra", "Pulau Komodo dan sekitarnya (NTT)", "Pegunungan Papua"], benar: 1, info: "Komodo hanya hidup liar di beberapa pulau di Nusa Tenggara Timur." },
  { q: "Burung maleo berasal dari pulau apa?", opsi: ["Jawa", "Kalimantan", "Sulawesi"], benar: 2, info: "Maleo adalah burung endemik Sulawesi." },
  { q: "Di mana maleo menyimpan telurnya?", opsi: ["Dikubur di tanah atau pasir yang hangat", "Di sarang pohon yang tinggi", "Di semak dekat sungai"], benar: 0, info: "Telur maleo menetas oleh panas tanah." },
  { q: "Apa ancaman utama bagi satwa langka di Indonesia?", opsi: ["Terlalu banyak makanan", "Cuaca yang terlalu sejuk", "Kerusakan habitat dan perburuan"], benar: 2, info: "Hilangnya habitat dan perburuan membuat banyak satwa terancam punah." },
];

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const scene = $("scene"), audio = new Audio();
let aktif = null, arJalan = false;

// ===== Mosaik segitiga (meniru gaya kartu marker) =====
function mosaic(pal, seed, n = 6) {
  let s = seed; const r = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const NS = "http://www.w3.org/2000/svg", u = 40, svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${n * u} ${n * u}`); svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
  const p = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const e = !i || !j || i === n || j === n; p.push([i * u + (e ? 0 : (r() - .5) * 28), j * u + (e ? 0 : (r() - .5) * 28)]); }
  const P = (i, j) => p[j * (n + 1) + i]; let k = 0;
  const tri = (a, b, c) => { const h = pal[Math.floor(r() * pal.length)], f = .65 + .7 * r();
    const v = [1, 3, 5].map((x) => Math.min(255, Math.round(parseInt(h.substr(x, 2), 16) * f)));
    const g = document.createElementNS(NS, "polygon"); g.setAttribute("points", [a, b, c].map((q) => q.join(",")).join(" "));
    g.setAttribute("fill", `rgb(${v})`); g.style.setProperty("--i", k++); svg.append(g); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { tri(P(i, j), P(i + 1, j), P(i, j + 1)); tri(P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)); }
  return svg;
}

DATA.forEach((d) => { const c = el("span"); const i = el("i"); i.style.background = d.aksen; c.append(i, d.nama); $("chips").append(c); });

// ===== Navigasi =====
function tampil(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
  if (id !== "scan") hentikanAR();
}
document.querySelectorAll("[data-ke]").forEach((b) => b.addEventListener("click", () => tampil(b.dataset.ke)));

// ===== AR =====
const sistemAR = () => scene.systems["mindar-image-system"];
const pill = (t) => { $("pillTxt").textContent = t; };
function mulaiAR() {
  if (arJalan) return;
  pill("Memuat kamera"); $("err").classList.add("hidden"); $("vf").classList.remove("off"); $("hint").classList.remove("hidden");
  const go = () => { try { sistemAR().start(); arJalan = true; } catch (e) { console.error(e); $("err").classList.remove("hidden"); } };
  scene.hasLoaded ? go() : scene.addEventListener("loaded", go, { once: true });
}
function hentikanAR() {
  if (!arJalan) return;
  try { sistemAR().stop(); } catch (e) { console.error(e); }
  arJalan = false; sembunyikanInfo();
}
scene.addEventListener("arReady", () => pill("Mencari kartu"));
scene.addEventListener("arError", () => { pill("Kamera bermasalah"); $("err").classList.remove("hidden"); $("hint").classList.add("hidden"); });

function bukaAudio() { audio.src = DATA[0].suara; audio.muted = true; audio.play().then(() => { audio.pause(); audio.muted = false; }).catch(() => { audio.muted = false; }); }
function putarSuara() { if (aktif === null) return; audio.src = DATA[aktif].suara; audio.currentTime = 0; audio.play().catch(() => {}); }

function tampilkanInfo(i) {
  aktif = i; const d = DATA[i];
  $("scan").style.setProperty("--acc", d.aksen);
  $("nama").textContent = d.nama; $("ilmiah").textContent = d.ilmiah;
  $("statusTxt").textContent = d.status; $("chip").style.setProperty("--st", WARNA_STATUS[d.status] || "#d98e04");
  $("habitat").textContent = d.habitat; $("fakta").textContent = d.fakta;
  pill(d.nama); $("vf").classList.add("off"); $("hint").classList.add("hidden");
  $("infoCard").classList.remove("hidden"); putarSuara();
}
function sembunyikanInfo(i) {
  if (i !== undefined && aktif !== i) return;
  aktif = null; $("infoCard").classList.add("hidden"); audio.pause();
  $("scan").style.removeProperty("--acc");
  if (arJalan) { pill("Mencari kartu"); $("vf").classList.remove("off"); $("hint").classList.remove("hidden"); }
}
DATA.forEach((_, i) => { const t = $("t" + i); t.addEventListener("targetFound", () => tampilkanInfo(i)); t.addEventListener("targetLost", () => sembunyikanInfo(i)); });
$("grip").addEventListener("click", () => $("infoCard").classList.toggle("mini"));

// ===== Foto (kamera + model 3D digabung) =====
function ambilFoto() {
  const box = $("scan").getBoundingClientRect(), W = Math.round(box.width), H = Math.round(box.height), dpr = Math.min(devicePixelRatio || 1, 2);
  const c = document.createElement("canvas"); c.width = W * dpr; c.height = H * dpr;
  const g = c.getContext("2d"); g.scale(dpr, dpr); g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
  const v = document.querySelector("#scan video");
  if (v) { const r = v.getBoundingClientRect(); g.drawImage(v, r.left - box.left, r.top - box.top, r.width, r.height); }
  scene.renderer.render(scene.object3D, scene.camera); g.drawImage(scene.canvas, 0, 0, W, H);
  g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(0, H - 40, W, 40);
  g.fillStyle = "#fff"; g.font = "bold 16px sans-serif"; g.textBaseline = "middle";
  g.fillText("Fauna AR" + (aktif !== null ? " - " + DATA[aktif].nama : ""), 12, H - 20);
  c.toBlob((b) => { if (!b) return; const u = URL.createObjectURL(b); $("fotoHasil").src = u; $("fotoUnduh").href = u; $("fotoModal").classList.remove("hidden"); }, "image/png");
}
$("btnScan").addEventListener("click", () => { bukaAudio(); tampil("scan"); mulaiAR(); });
$("btnSuara").addEventListener("click", putarSuara);
$("btnFoto").addEventListener("click", ambilFoto);
$("fotoTutup").addEventListener("click", () => $("fotoModal").classList.add("hidden"));

// ===== Koleksi =====
function renderKoleksi() {
  const box = $("listKoleksi"); box.innerHTML = "";
  DATA.forEach((d, i) => {
    const it = el("div", "item"), ban = el("div", "banner"), inn = el("div", "in"), row = el("div", "row"), chip = el("span", "chip");
    it.style.setProperty("--acc", d.aksen); chip.style.setProperty("--st", WARNA_STATUS[d.status]);
    chip.append(el("i"), el("b", "", d.status));
    const img = el("img"); img.src = d.foto; img.alt = d.nama; img.loading = "lazy";
    img.onerror = () => { img.remove(); ban.append(mosaic(d.pal, 11 * (i + 1))); };
    ban.append(img);
    row.append(el("h3", "", d.nama), chip);
    inn.append(row, el("div", "ilmiah", d.ilmiah), el("p", "", "Habitat: " + d.habitat), el("p", "", d.fakta));
    it.append(ban, inn); box.append(it);
  });
}
$("btnKoleksi").addEventListener("click", () => { renderKoleksi(); tampil("koleksi"); });

// ===== Kuis =====
let no = 0, skor = 0, kunci = false;
function segmen() { const s = $("segs"); s.innerHTML = ""; SOAL.forEach((_, k) => s.append(el("i", k <= no ? "on" : ""))); }
function renderSoal() {
  const s = SOAL[no], body = $("kuisBody"); body.innerHTML = ""; kunci = false;
  $("kuisBar").textContent = "Soal " + (no + 1) + " dari " + SOAL.length; segmen();
  body.append(el("div", "soal", s.q));
  s.opsi.forEach((t, k) => { const b = el("button", "opsi"); b.append(el("b", "", "ABC"[k]), t); b.addEventListener("click", () => jawab(k, b)); body.append(b); });
}
function jawab(k, tombol) {
  if (kunci) return; kunci = true;
  const s = SOAL[no], body = $("kuisBody");
  body.querySelectorAll(".opsi")[s.benar].classList.add("benar");
  if (k === s.benar) skor++; else tombol.classList.add("salah");
  const foot = el("div", "foot"), lanjut = el("button", "btn cta", no + 1 < SOAL.length ? "Soal berikutnya" : "Lihat skor");
  foot.append(el("p", "", (k === s.benar ? "Benar. " : "Belum tepat. ") + s.info), lanjut); body.append(foot);
  lanjut.addEventListener("click", () => { no++; no < SOAL.length ? renderSoal() : hasilKuis(); });
  foot.scrollIntoView({ block: "end", behavior: "smooth" });
}
function hasilKuis() {
  $("kuisBar").textContent = "Hasil kuis"; $("segs").querySelectorAll("i").forEach((i) => i.classList.add("on"));
  const body = $("kuisBody"); body.innerHTML = "";
  const ulang = el("button", "btn cta", "Ulangi kuis"), menu = el("button", "btn ghost", "Kembali ke menu");
  ulang.style.background = "var(--forest)"; ulang.style.color = "#fff";
  ulang.addEventListener("click", () => { no = 0; skor = 0; renderSoal(); }); menu.addEventListener("click", () => tampil("menu"));
  body.append(el("div", "skor", skor + "/" + SOAL.length), el("p", "pesan", skor === SOAL.length ? "Sempurna. Kamu sudah mengenal ketiga satwa ini." : skor >= 3 ? "Bagus. Scan kartu lagi untuk mengenal mereka lebih dekat." : "Scan kartu hewan dan coba lagi."), ulang, menu);
}
$("btnKuis").addEventListener("click", () => { no = 0; skor = 0; renderSoal(); tampil("kuis"); });