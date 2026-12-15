# DFS pada Jaringan Distribusi: Iteratif vs Rekursif

Tugas Besar Analisis Kompleksitas Algoritma 2026/2027.
Anggota: 1012400138 Zuriel Egan Souisa, 1012400203 Ravadandi Oudeny Punca.

Aplikasi web murni (HTML/CSS/JS, tanpa dependensi) yang membandingkan running time DFS iteratif
(stack eksplisit) dan rekursif pada graf jaringan distribusi. Kompleksitas keduanya O(V + E).

## Menjalankan
Buka `index.html` di browser, atau di VS Code pakai ekstensi **Live Server** (klik kanan `index.html` > Open with Live Server).

## Struktur
- `index.html` antarmuka
- `style.css` tampilan
- `app.js` pembangkit graf, DFS iteratif/rekursif, pengukuran waktu, tabel, grafik

## Dataset
Opsional unggah CSV Amazon Delivery Dataset (Kaggle: sujalsuthar/amazon-delivery-dataset).
Kolom yang dipakai: `Drop_Latitude`, `Drop_Longitude`. Tanpa CSV, koordinat acak (seed 42).

## Push ke GitHub
```bash
git init
git add .
git commit -m "Initial commit: DFS iteratif vs rekursif"
git branch -M main
git remote add origin https://github.com/<username>/dfs-logistik.git
git push -u origin main
```
Aktifkan GitHub Pages: Settings > Pages > Source: branch `main`, folder `/ (root)`.
