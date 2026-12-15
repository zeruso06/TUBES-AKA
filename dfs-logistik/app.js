const $ = id => document.getElementById(id);
let DATA = null; // koordinat dari CSV (opsional)

// PRNG deterministik agar hasil bisa direproduksi
const rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;

// Bangun graf tak berarah. Titik diurutkan menurut lintang; tiap titik
// terhubung ke tetangga terdekat dan satu rute acak di dekatnya (E ~ 2V).
function build(n) {
  const r = rng(42);
  let pts = [];
  if (DATA) pts = DATA.slice(0, n);
  else for (let i = 0; i < n; i++) pts.push([12.9 + r() * .3, 77.5 + r() * .3]);
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const V = pts.length, adj = Array.from({ length: V }, () => []);
  let E = 0;
  const add = (a, b) => { adj[a].push(b); adj[b].push(a); E++; };
  for (let i = 0; i < V; i++) {
    if (i + 1 < V) add(i, i + 1);
    const j = i + 2 + Math.floor(r() * 18);
    if (j < V) add(i, j);
  }
  return { adj, V, E };
}

// DFS iteratif: stack eksplisit, O(V + E)
function dfsIter(adj, s) {
  const vis = new Uint8Array(adj.length), st = [s];
  let c = 0;
  while (st.length) {
    const u = st.pop();
    if (vis[u]) continue;
    vis[u] = 1; c++;
    const a = adj[u];
    for (let k = a.length - 1; k >= 0; k--) if (!vis[a[k]]) st.push(a[k]);
  }
  return c;
}

// DFS rekursif: call stack, O(V + E), rawan stack overflow pada graf dalam
function dfsRec(adj, s) {
  const vis = new Uint8Array(adj.length);
  let c = 0;
  (function go(u) {
    vis[u] = 1; c++;
    const a = adj[u];
    for (let k = 0; k < a.length; k++) if (!vis[a[k]]) go(a[k]);
  })(s);
  return c;
}

// Rata-rata waktu per eksekusi; diulang hingga >= 8 ms agar stabil
function timeit(f) {
  try { f(); } catch (e) { return null; } // null = stack overflow
  const t0 = performance.now();
  let n = 0, res;
  try { do { res = f(); n++; } while (performance.now() - t0 < 8 && n < 5000); }
  catch (e) { return null; }
  return { ms: (performance.now() - t0) / n, res };
}

// Grafik garis SVG tanpa library
function draw(rows) {
  const W = 640, H = 300, m = { l: 52, r: 14, t: 12, b: 32 };
  const pw = W - m.l - m.r, ph = H - m.t - m.b;
  const xmax = Math.max(...rows.map(r => r.V), 1);
  const ys = rows.flatMap(r => [r.i, r.r]).filter(v => v != null);
  const ymax = Math.max(...ys, 1e-6) * 1.1;
  const X = v => m.l + v / xmax * pw, Y = v => m.t + ph - v / ymax * ph;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Grafik running time">`;
  for (let k = 0; k <= 4; k++) {
    const y = m.t + ph * k / 4, val = ymax * (1 - k / 4), x = m.l + pw * k / 4;
    s += `<line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}"/>`;
    s += `<text x="${m.l - 6}" y="${y + 4}" text-anchor="end">${val.toFixed(val < 1 ? 3 : 1)}</text>`;
    s += `<text x="${x}" y="${H - 12}" text-anchor="middle">${Math.round(xmax * k / 4)}</text>`;
  }
  s += `<text x="${m.l + pw / 2}" y="${H - 1}" text-anchor="middle">Ukuran input V</text><text x="12" y="${m.t + 8}">ms</text>`;
  for (const [key, col] of [["i", "var(--a)"], ["r", "var(--b)"]]) {
    const p = rows.filter(r => r[key] != null);
    if (!p.length) continue;
    s += `<polyline fill="none" stroke="${col}" stroke-width="2" points="${p.map(r => X(r.V) + "," + Y(r[key])).join(" ")}"/>`;
    p.forEach(r => s += `<circle cx="${X(r.V)}" cy="${Y(r[key])}" r="3" fill="${col}"/>`);
  }
  $("ch").innerHTML = s + "</svg>";
}

// Muat CSV Amazon Delivery Dataset (kolom Drop_Latitude, Drop_Longitude)
$("csv").onchange = e => {
  const f = e.target.files[0];
  if (!f) { DATA = null; return; }
  f.text().then(t => {
    const L = t.split(/\r?\n/), h = L[0].split(",").map(x => x.trim());
    const a = h.indexOf("Drop_Latitude"), b = h.indexOf("Drop_Longitude");
    if (a < 0 || b < 0) { $("note").textContent = "Kolom Drop_Latitude/Drop_Longitude tidak ditemukan."; DATA = null; return; }
    DATA = [];
    for (let i = 1; i < L.length; i++) {
      const c = L[i].split(","), x = +c[a], y = +c[b];
      if (x && y) DATA.push([x, y]);
    }
    $("note").textContent = `CSV dimuat: ${DATA.length} titik. V dibatasi sebanyak itu.`;
  });
};

$("go").onclick = () => {
  const alg = document.querySelector("input[name=alg]:checked").value;
  const sizes = $("sz").value.split(",").map(x => parseInt(x)).filter(x => x > 0);
  if (!sizes.length) return;
  const tb = $("tb").tBodies[0];
  tb.innerHTML = "";
  $("go").disabled = true;
  const rows = [];
  setTimeout(() => {
    for (const n of sizes) {
      const g = build(n);
      const I = alg !== "rec" ? timeit(() => dfsIter(g.adj, 0)) : null;
      const R = alg !== "iter" ? timeit(() => dfsRec(g.adj, 0)) : null;
      const rec = { V: g.V, E: g.E, i: I ? I.ms : null, r: R ? R.ms : null };
      rows.push(rec);
      const f = v => v == null ? "-" : v.toFixed(4);
      const vis = (I || R) ? (I || R).res : "-";
      const rtxt = alg !== "iter" && !R ? "Stack overflow" : f(rec.r);
      tb.insertAdjacentHTML("beforeend",
        `<tr><td>${g.V}</td><td>${g.E}</td><td>${f(rec.i)}</td><td>${rtxt}</td><td>${vis}</td><td>${I ? (I.ms / (g.V + g.E) * 1e6).toFixed(1) : "-"}</td></tr>`);
    }
    draw(rows);
    $("go").disabled = false;
  }, 20);
};
