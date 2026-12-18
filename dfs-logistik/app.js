// DFS Iteratif vs Rekursif - Jaringan Distribusi
var batasCSV = 0; // jumlah titik dari CSV (0 = tidak pakai CSV)
var seed = 42;

// 1. Angka acak dengan seed tetap (supaya graf selalu sama)
function acak() {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
}

// 2. Buat graf: tiap titik terhubung ke titik berikutnya + 1 rute acak
function buatGraf(n) {
  seed = 42;
  if (batasCSV > 0 && n > batasCSV) n = batasCSV;
  var tetangga = [], E = 0;
  for (var i = 0; i < n; i++) tetangga.push([]);
  for (var i = 0; i < n; i++) {
    var j = i + 1;
    if (j < n) { tetangga[i].push(j); tetangga[j].push(i); E++; }
    j = i + 2 + Math.floor(acak() * 18);
    if (j < n) { tetangga[i].push(j); tetangga[j].push(i); E++; }
  }
  return { tetangga: tetangga, V: n, E: E };
}

// 3. DFS iteratif (pakai stack)
function dfsIteratif(tetangga) {
  var visited = [], stack = [0], jumlah = 0;
  for (var i = 0; i < tetangga.length; i++) visited.push(false);
  while (stack.length > 0) {
    var u = stack.pop();
    if (!visited[u]) {
      visited[u] = true;
      jumlah++;
      for (var k = 0; k < tetangga[u].length; k++) stack.push(tetangga[u][k]);
    }
  }
  return jumlah;
}

// 4. DFS rekursif (fungsi memanggil dirinya sendiri)
var visitedRek, jumlahRek;
function kunjungi(tetangga, u) {
  visitedRek[u] = true;
  jumlahRek++;
  for (var k = 0; k < tetangga[u].length; k++) {
    if (!visitedRek[tetangga[u][k]]) kunjungi(tetangga, tetangga[u][k]);
  }
}
function dfsRekursif(tetangga) {
  visitedRek = [];
  for (var i = 0; i < tetangga.length; i++) visitedRek.push(false);
  jumlahRek = 0;
  kunjungi(tetangga, 0);
  return jumlahRek;
}

// 5. Ukur waktu rata-rata (ms). Hasil -1 = stack overflow
function ukurWaktu(dfs, graf) {
  var ulang = Math.floor(200000 / (graf.V + graf.E)) + 1;
  try {
    dfs(graf.tetangga); // pemanasan
    var mulai = performance.now();
    for (var i = 0; i < ulang; i++) dfs(graf.tetangga);
    return (performance.now() - mulai) / ulang;
  } catch (error) {
    return -1;
  }
}

// 6. Grafik garis (SVG)
function gambarGrafik(hasil) {
  var maxX = 1, maxY = 0.001;
  for (var i = 0; i < hasil.length; i++) {
    maxX = Math.max(maxX, hasil[i].V);
    maxY = Math.max(maxY, hasil[i].iter, hasil[i].rek);
  }
  var svg = '<svg viewBox="0 0 640 300" width="100%">';
  for (var k = 0; k <= 4; k++) { // garis bantu dan angka sumbu
    var y = 270 - k * 255 / 4, x = 50 + k * 570 / 4;
    svg += '<line class="ax" x1="50" y1="' + y + '" x2="620" y2="' + y + '"/>';
    svg += '<text x="46" y="' + (y + 4) + '" text-anchor="end">' + (maxY * k / 4).toFixed(2) + '</text>';
    svg += '<text x="' + x + '" y="290" text-anchor="middle">' + Math.round(maxX * k / 4) + '</text>';
  }
  svg += '<text x="5" y="12">ms</text><text x="620" y="12" text-anchor="end">V = ukuran input</text>';

  var jenis = ["iter", "rek"], warna = ["var(--a)", "var(--b)"];
  for (var s = 0; s < 2; s++) { // satu garis per algoritma
    var titik = "", bulat = "";
    for (var i = 0; i < hasil.length; i++) {
      if (hasil[i][jenis[s]] >= 0) {
        var px = 50 + hasil[i].V / maxX * 570;
        var py = 270 - hasil[i][jenis[s]] / maxY * 255;
        titik += px + "," + py + " ";
        bulat += '<circle cx="' + px + '" cy="' + py + '" r="3" fill="' + warna[s] + '"/>';
      }
    }
    svg += '<polyline fill="none" stroke="' + warna[s] + '" stroke-width="2" points="' + titik + '"/>' + bulat;
  }
  document.getElementById("ch").innerHTML = svg + "</svg>";
}

// 7. CSV (opsional): jumlah baris dipakai sebagai batas V
document.getElementById("csv").onchange = function (e) {
  var file = e.target.files[0];
  if (!file) { batasCSV = 0; return; }
  file.text().then(function (isi) {
    batasCSV = isi.split("\n").length - 1;
    document.getElementById("note").textContent = "CSV dimuat: " + batasCSV + " titik. V dibatasi sebanyak itu.";
  });
};

// 8. Tombol Jalankan
document.getElementById("go").onclick = function () {
  var pilihan = document.querySelector("input[name=alg]:checked").value; // both / iter / rec
  var ukuran = document.getElementById("sz").value.split(",");
  var tabel = document.getElementById("tb").tBodies[0];
  tabel.innerHTML = "";
  var hasil = [];

  for (var i = 0; i < ukuran.length; i++) {
    var n = parseInt(ukuran[i]);
    if (isNaN(n) || n <= 0) continue;
    var graf = buatGraf(n);

    var iter = -2, rek = -2; // -2 = tidak dipilih, -1 = stack overflow
    if (pilihan != "rec") iter = ukurWaktu(dfsIteratif, graf);
    if (pilihan != "iter") rek = ukurWaktu(dfsRekursif, graf);
    hasil.push({ V: graf.V, iter: iter, rek: rek });

    var teksIter = iter >= 0 ? iter.toFixed(4) : "-";
    var teksRek = rek >= 0 ? rek.toFixed(4) : (rek == -1 ? "Stack overflow" : "-");
    var dijangkau = pilihan == "rec" ? (rek >= 0 ? dfsRekursif(graf.tetangga) : "-") : dfsIteratif(graf.tetangga);
    var perElemen = iter >= 0 ? (iter / (graf.V + graf.E) * 1000000).toFixed(1) : "-";

    tabel.innerHTML += "<tr><td>" + graf.V + "</td><td>" + graf.E + "</td><td>" + teksIter +
      "</td><td>" + teksRek + "</td><td>" + dijangkau + "</td><td>" + perElemen + "</td></tr>";
  }
  gambarGrafik(hasil);
};
