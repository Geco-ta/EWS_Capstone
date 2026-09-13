# EWS Banjir Universitas Jember

Dashboard Early Warning System (EWS) banjir adaptif berbasis IoT untuk Kampus Tegalboto, Universitas Jember. Aplikasi menampilkan ketinggian air, status EWS, sirine, prakiraan terdekat BMKG, prediksi cuaca tujuh hari per jam dan riwayat cuaca 72 jam dari Open-Meteo, grafik historis, titik sensor, serta konektivitas komponen sistem.

Versi saat ini menggunakan data simulasi yang diberi label secara jelas untuk sensor dan grafik. Integrasi cuaca BMKG sudah aktif. ESP32, LoRa, dan Firebase belum dihubungkan dan tidak ditampilkan sebagai online.

## Requirement

- Node.js 20.19+ atau 22.12+
- npm
- Browser modern dengan dukungan Fetch API

## Instalasi dan development

```bash
npm install
npm run dev
```

Buka URL lokal yang ditampilkan Vite, biasanya `http://localhost:5173`.

## Build dan preview

```bash
npm run build
npm run preview
```

Pemeriksaan kualitas dan keamanan dependency:

```bash
npm run lint
npm audit
```

## Sumber data BMKG

Prakiraan cuaca menggunakan endpoint resmi BMKG untuk Kelurahan Sumbersari, Kecamatan Sumbersari, Kabupaten Jember (kode adm4 `35.09.21.1002`):

```text
https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=35.09.21.1002
```

Data dimuat saat halaman dibuka dan diperbarui setiap 30 menit. API BMKG menyediakan 8 waktu prakiraan per hari dalam interval tiga jam; dashboard memakai slot BMKG yang paling dekat dengan waktu saat ini. Request memiliki timeout 10 detik serta tampilan loading, error, dan retry. Atribusi BMKG dipertahankan pada antarmuka.

## Prediksi dan riwayat Open-Meteo

Prediksi satu jam menggunakan Forecast API Open-Meteo untuk koordinat UNEJ/Sumbersari (`-8.1710687338, 113.7163860161`). Satu request menghasilkan:

- estimasi kondisi terkini dari parameter `current`, diperbarui aplikasi setiap 10 menit,
- prakiraan tujuh hari dengan 24 slot setiap hari,
- riwayat 72 jam terakhir,
- suhu, kelembapan, curah dan probabilitas hujan, kondisi WMO, serta angin,
- waktu lokal `Asia/Jakarta`.

Riwayat yang ditampilkan adalah keluaran model cuaca Open-Meteo, bukan observasi stasiun cuaca fisik di UNEJ.

## Konfigurasi Firebase

Firebase belum diaktifkan agar proyek tidak mengarang koneksi atau menyimpan credential. Ketika konfigurasi tersedia, buat `.env.local`:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_DATABASE_URL=
VITE_FIREBASE_PROJECT_ID=
```

File `.env.local` sudah tercakup oleh aturan `*.local` di `.gitignore`. Nilai `VITE_*` akan masuk ke bundle browser dan bukan tempat untuk menyimpan secret server. Implementasikan koneksi melalui `src/services/firebaseService.js`, lalu gantikan data simulasi di `src/App.jsx` dengan data yang telah divalidasi.

Threshold EWS belum ditentukan. Konfigurasi disiapkan di `src/config/ewsConfig.js` dan tidak boleh diisi tanpa nilai resmi sistem.

## Struktur proyek

```text
src/
├── components/       # Komponen presentasi dashboard
├── config/           # Threshold dan validasi status EWS
├── hooks/            # Siklus pengambilan data BMKG
├── services/         # Batas integrasi BMKG dan Firebase
├── App.jsx
├── App.css
├── index.css
└── main.jsx
```

## Keamanan dependency

Proyek hanya menggunakan React, React DOM, Vite, plugin React, dan linter yang sudah tersedia. Grafik dan ikon dibuat dengan SVG sehingga tidak memerlukan package tambahan. Jangan menjalankan `npm audit fix --force` tanpa meninjau breaking change, dan jangan menyimpan API key, token, password, atau Firebase secret di source code.
