# PROMPT PENGEMBANGAN WEB EWS BANJIR — REACT + VITE

## 1. Tujuan

Buat sebuah web dashboard **Early Warning System (EWS) Banjir Adaptif berbasis IoT** menggunakan **React + Vite**.

Web digunakan untuk menampilkan:

- ketinggian air,
- status kondisi banjir,
- indikator warna,
- status sirine,
- data cuaca BMKG,
- grafik historis ketinggian air,
- status koneksi/perangkat,
- waktu pembaruan terakhir.

Sistem mengacu pada proyek:

> **Rancang Bangun EWS Banjir Adaptif Berbasis IoT dengan Komunikasi LoRa dan Integrasi Data BMKG**

Arsitektur fisik sistem terdiri dari node pengirim dan node penerima. Data sensor dibaca oleh ESP32, dikirim menggunakan LoRa, kemudian data yang diterima dapat dikirim ke Firebase dan ditampilkan pada dashboard web.

---

# 2. Ketentuan Keamanan Proyek

Utamakan keamanan dan kesederhanaan dependency.

## Dependency

Gunakan hanya dependency yang benar-benar dibutuhkan.

Dependency utama:

```text
react
react-dom
vite
@vitejs/plugin-react
```

Jangan memasang library UI, chart, icon, state management, atau package lain jika fitur masih dapat dibuat dengan React, CSS, SVG, dan Web API bawaan browser.

Jika perlu menambah package baru:

1. Jelaskan alasan package diperlukan.
2. Gunakan package yang aktif dipelihara dan berasal dari sumber resmi/tepercaya.
3. Jangan memasang package hanya karena namanya mirip package populer.
4. Periksa package dan dependency sebelum instalasi.
5. Jangan menjalankan `npm audit fix --force` secara otomatis.
6. Jangan menggunakan dependency yang tidak dipakai.
7. Jangan menaruh API key, password, Firebase secret, token, atau credential di source code.

## Environment Variable

Jika nantinya ada konfigurasi yang bersifat privat, simpan di:

```text
.env.local
```

Contoh:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_DATABASE_URL=
VITE_FIREBASE_PROJECT_ID=
```

Tambahkan `.env.local` ke `.gitignore`.

Catatan:

Variabel dengan prefix `VITE_` yang dipakai di frontend akan ikut terkirim ke browser. Oleh karena itu jangan menganggap variabel tersebut sebagai secret. Untuk credential rahasia gunakan backend/server sendiri.

---

# 3. Teknologi

Gunakan:

- React
- Vite
- JavaScript
- CSS biasa
- Fetch API bawaan browser
- Firebase hanya jika integrasi data real-time sudah dilakukan
- API resmi BMKG untuk data cuaca

Jangan gunakan TypeScript kecuali diminta.

Jangan gunakan Tailwind CSS kecuali diminta.

Jangan menggunakan Next.js.

---

# 4. Lokasi Sistem

Lokasi dashboard ditetapkan untuk:

**Universitas Jember (UNEJ)**  
Kampus Tegalboto  
Jl. Kalimantan No. 37  
Jember, Jawa Timur

Untuk data prakiraan cuaca BMKG gunakan wilayah:

**Kelurahan Sumbersari, Kecamatan Sumbersari, Kabupaten Jember**

Kode wilayah administrasi tingkat IV:

```text
35.09.21.1002
```

Endpoint resmi BMKG:

```text
https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=35.09.21.1002
```

API BMKG memberikan prakiraan cuaca kelurahan/desa hingga 3 hari dengan interval prakiraan 3 jam.

Tampilkan teks sumber pada UI:

```text
Sumber cuaca: BMKG
```

Jangan menghapus atribusi BMKG.

---

# 5. Struktur Dashboard

Buat dashboard responsif dengan tampilan modern tetapi tetap cocok untuk aplikasi monitoring teknik.

## Header

Tampilkan:

```text
EWS BANJIR
Universitas Jember
```

Subjudul:

```text
Sistem Monitoring Ketinggian Air dan Peringatan Dini Banjir
```

Di kanan header tampilkan:

- indikator koneksi,
- waktu pembaruan terakhir.

Contoh:

```text
● Sistem Online
Diperbarui: 18:32:15 WIB
```

---

# 6. Kartu Utama

Buat tiga kartu utama.

## 6.1 Ketinggian Air

Tampilkan:

```text
Ketinggian Air
119 cm
```

Tambahkan perubahan terhadap pembacaan sebelumnya, misalnya:

```text
↑ 4 cm dari pembacaan sebelumnya
```

Jika belum ada data sebelumnya, jangan tampilkan perubahan palsu.

---

## 6.2 Status Banjir

Gunakan tiga kategori:

### AMAN

```text
AMAN
```

Warna indikator: hijau.

Sirine:

```text
MATI
```

### SIAGA

```text
SIAGA
```

Warna indikator: kuning.

Sirine:

```text
MATI
```

### BAHAYA

```text
BAHAYA
```

Warna indikator: merah.

Sirine:

```text
AKTIF
```

Jangan menentukan batas tinggi air secara sembarangan jika nilai threshold belum diberikan.

Simpan threshold pada satu file konfigurasi agar mudah diubah, misalnya:

```text
src/config/ewsConfig.js
```

Contoh struktur:

```js
export const EWS_THRESHOLDS = {
  // Isi setelah batas resmi sistem ditentukan.
  siaga: null,
  bahaya: null,
};
```

Selama threshold belum tersedia, data status boleh dibaca langsung dari sumber data sensor/Firebase.

---

## 6.3 Cuaca BMKG

Tampilkan data BMKG untuk wilayah UNEJ/Sumbersari:

- kondisi cuaca,
- suhu,
- kelembapan,
- kecepatan angin,
- arah angin,
- waktu prakiraan.

Contoh tampilan:

```text
Cuaca BMKG

Hujan Ringan
29 °C

Kelembapan      82 %
Angin           7 km/jam
Arah Angin      SE
```

Di bawah kartu:

```text
Sumber: BMKG
```

---

# 7. Pemrosesan Data BMKG

Buat file:

```text
src/services/bmkgService.js
```

Gunakan Fetch API:

```js
const BMKG_URL =
  "https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=35.09.21.1002";

export async function getBmkgWeather() {
  const response = await fetch(BMKG_URL);

  if (!response.ok) {
    throw new Error(`BMKG request gagal: ${response.status}`);
  }

  return response.json();
}
```

Jangan melakukan request BMKG setiap beberapa detik.

Data BMKG tidak berubah secepat data sensor.

Gunakan strategi:

- request ketika halaman dibuka,
- simpan hasil di state,
- refresh secara wajar, misalnya setiap 30–60 menit,
- hindari request berlebihan.

Tambahkan:

- loading state,
- error state,
- timeout request,
- fallback tampilan jika BMKG sedang tidak dapat diakses.

Contoh error UI:

```text
Data cuaca BMKG sementara tidak tersedia.
```

Jangan mengganti data gagal dengan data cuaca palsu.

---

# 8. Pemilihan Prakiraan BMKG

Dari respons BMKG, pilih prakiraan yang waktu `local_datetime` paling dekat dengan waktu sekarang.

Parameter BMKG yang dapat digunakan:

```text
local_datetime
t
hu
weather_desc
weather_desc_en
ws
wd
tcc
vs_text
analysis_date
```

Utamakan:

```text
weather_desc
t
hu
ws
wd
local_datetime
```

Buat fungsi parsing terpisah agar komponen React tidak penuh dengan logika pemrosesan data.

---

# 9. Grafik Ketinggian Air

Buat bagian:

```text
Grafik Real-time Ketinggian Air
```

Tampilkan:

- sumbu X = waktu,
- sumbu Y = ketinggian air dalam cm.

Untuk versi awal, jangan install library chart.

Gunakan SVG React sederhana.

Jika kemudian diperlukan library grafik, minta persetujuan dahulu sebelum memasang dependency.

Data contoh boleh digunakan selama integrasi Firebase belum tersedia tetapi tandai secara jelas sebagai:

```text
DATA SIMULASI
```

Setelah Firebase aktif, hapus data simulasi.

---

# 10. Informasi Sensor

Buat panel:

```text
Status Sensor
```

Karena rancangan menggunakan 10 titik pengukuran dengan interval 10 cm, tampilkan visual level:

```text
100 cm  ●
 90 cm  ●
 80 cm  ●
 70 cm  ●
 60 cm  ●
 50 cm  ●
 40 cm  ●
 30 cm  ●
 20 cm  ●
 10 cm  ●
```

Titik aktif harus mengikuti data sensor yang sebenarnya.

Jangan menampilkan semua titik aktif jika data sensor belum diterima.

---

# 11. Informasi Sistem

Tambahkan panel informasi:

```text
Status Sistem
```

Tampilkan:

- ESP32 Node Pengirim
- LoRa
- ESP32 Node Penerima
- Firebase
- BMKG API

Contoh:

```text
Node Pengirim       Online
LoRa                Terhubung
Node Penerima       Online
Firebase            Terhubung
BMKG API            Terhubung
```

Status harus berasal dari data aktual bila integrasi sudah tersedia.

Jika belum tersedia, gunakan label:

```text
Belum terhubung
```

Jangan membuat status online palsu.

---

# 12. Struktur Folder

Gunakan struktur sederhana:

```text
src/
├── components/
│   ├── Header.jsx
│   ├── WaterLevelCard.jsx
│   ├── FloodStatusCard.jsx
│   ├── WeatherCard.jsx
│   ├── WaterLevelChart.jsx
│   ├── SensorLevel.jsx
│   └── SystemStatus.jsx
│
├── services/
│   ├── bmkgService.js
│   └── firebaseService.js
│
├── config/
│   └── ewsConfig.js
│
├── hooks/
│   └── useBmkgWeather.js
│
├── App.jsx
├── App.css
├── index.css
└── main.jsx
```

Jangan membuat folder atau abstraksi berlebihan.

---

# 13. Desain

Gunakan gaya dashboard monitoring.

Karakter desain:

- profesional,
- bersih,
- minimal,
- responsif,
- mudah dibaca pada laptop maupun smartphone,
- tidak terlalu banyak animasi.

Gunakan warna status:

```text
Hijau  = Aman
Kuning = Siaga
Merah  = Bahaya
```

Gunakan background netral.

Pastikan teks tetap memiliki kontras tinggi.

Hindari penggunaan warna sebagai satu-satunya penanda status. Status harus tetap memiliki teks seperti:

```text
AMAN
SIAGA
BAHAYA
```

---

# 14. Responsif

Layout desktop:

```text
[Ketinggian Air] [Status] [Cuaca BMKG]

[      Grafik Ketinggian Air       ]

[Status Sensor] [Status Sistem]
```

Pada layar kecil ubah menjadi satu kolom.

Jangan membuat horizontal scrolling.

---

# 15. Integrasi Firebase

Untuk tahap awal, pisahkan logika Firebase di:

```text
src/services/firebaseService.js
```

Jangan mencampurkan koneksi Firebase langsung ke komponen presentasi.

Struktur data yang diharapkan dapat dibuat seperti:

```json
{
  "waterLevel": 119,
  "status": "AMAN",
  "siren": false,
  "timestamp": 1789120000000,
  "sensors": [
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true
  ]
}
```

Struktur ini hanya rancangan antarmuka data. Sesuaikan dengan format data ESP32/Firebase sebenarnya ketika format akhirnya sudah tersedia.

---

# 16. Validasi Data

Sebelum ditampilkan:

- pastikan waterLevel berupa angka,
- tolak `NaN`,
- jangan langsung merender HTML dari API,
- jangan gunakan `dangerouslySetInnerHTML`,
- validasi status agar hanya menerima nilai yang diperbolehkan,
- gunakan fallback untuk field yang hilang.

Status yang diperbolehkan:

```text
AMAN
SIAGA
BAHAYA
```

Jika status tidak dikenal:

```text
TIDAK DIKETAHUI
```

---

# 17. Penanganan Error

Tidak boleh membuat seluruh dashboard blank hanya karena satu API gagal.

Contoh:

Jika BMKG gagal:

```text
Dashboard sensor tetap berjalan.
Kartu BMKG menampilkan error.
```

Jika Firebase gagal:

```text
Tampilkan status koneksi terputus.
Jangan menampilkan data lama sebagai data baru tanpa penanda.
```

Tambahkan waktu data terakhir berhasil diterima.

---

# 18. Accessibility

Gunakan:

- semantic HTML,
- `aria-label` jika diperlukan,
- tombol yang dapat digunakan keyboard,
- kontras warna cukup,
- teks status selain warna.

---

# 19. Jangan Lakukan

Jangan:

- memasukkan API key rahasia ke repository,
- memakai `eval()`,
- memakai `dangerouslySetInnerHTML`,
- menyimpan password di localStorage,
- melakukan request API setiap detik,
- memasang package npm tidak diperlukan,
- menjalankan command shell dari data pengguna,
- menggunakan data cuaca dummy tanpa label,
- menggunakan nilai sensor dummy tanpa label,
- menampilkan status sistem palsu,
- mengubah threshold tanpa sumber/konfigurasi yang jelas.

---

# 20. File README

Buat `README.md` yang menjelaskan:

1. nama proyek,
2. fungsi sistem,
3. requirement,
4. instalasi,
5. cara menjalankan development server,
6. cara build,
7. sumber data BMKG,
8. konfigurasi Firebase,
9. struktur project,
10. keamanan dependency.

Contoh command:

```bash
npm install
npm run dev
npm run build
npm run preview
npm audit
```

---

# 21. Target Build

Setelah implementasi selesai, wajib memastikan:

```bash
npm run build
```

berhasil tanpa error.

Kemudian jalankan:

```bash
npm audit
```

Laporkan hasil audit.

Jangan menjalankan:

```bash
npm audit fix --force
```

tanpa alasan dan tanpa memeriksa breaking change.

---

# 22. Tahapan Implementasi

Kerjakan secara bertahap.

## Tahap 1

Buat struktur React + Vite dan layout dashboard.

## Tahap 2

Buat kartu:

- ketinggian air,
- status EWS,
- cuaca.

## Tahap 3

Integrasikan API BMKG untuk Sumbersari/UNEJ.

## Tahap 4

Buat grafik SVG dan visual sensor.

## Tahap 5

Siapkan service Firebase.

## Tahap 6

Integrasikan data ESP32/Firebase jika konfigurasi tersedia.

## Tahap 7

Tambahkan loading, error handling, dan status koneksi.

## Tahap 8

Uji responsive design.

## Tahap 9

Jalankan:

```bash
npm run build
npm audit
```

## Tahap 10

Hapus kode yang tidak digunakan dan pastikan tidak ada credential di repository.

---

# 23. Hasil Akhir yang Diharapkan

Web harus menampilkan dashboard seperti:

```text
┌────────────────────────────────────────────────────────────┐
│ EWS BANJIR — UNIVERSITAS JEMBER             ● ONLINE      │
│ Sistem Monitoring dan Peringatan Dini Banjir              │
└────────────────────────────────────────────────────────────┘

┌────────────────┐ ┌────────────────┐ ┌────────────────────┐
│ KETINGGIAN AIR │ │ STATUS BANJIR  │ │ CUACA BMKG         │
│                │ │                │ │                    │
│    119 cm      │ │     AMAN       │ │ Hujan Ringan       │
│                │ │ Sirine: MATI   │ │ 29 °C | 82%        │
└────────────────┘ └────────────────┘ └────────────────────┘

┌────────────────────────────────────────────────────────────┐
│          GRAFIK REAL-TIME KETINGGIAN AIR                  │
│                                                            │
│                 ~~~~~~~~                                   │
└────────────────────────────────────────────────────────────┘

┌──────────────────────────┐ ┌───────────────────────────────┐
│ STATUS SENSOR            │ │ STATUS SISTEM                │
│ 100 cm ●                 │ │ Node Pengirim       Online   │
│  90 cm ●                 │ │ LoRa                Online   │
│ ...                      │ │ Firebase            Online   │
│  10 cm ●                 │ │ BMKG API            Online   │
└──────────────────────────┘ └───────────────────────────────┘

Sumber cuaca: BMKG
```

Prioritaskan keterbacaan, kestabilan, keamanan dependency, dan kemudahan pengembangan lebih lanjut.
