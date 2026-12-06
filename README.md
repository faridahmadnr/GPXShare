# GPXShare

Platform web untuk berbagi dan menjelajahi rute lari unik berbasis file **GPX**.

## Latar Belakang & Tujuan

Project ini berawal dari hobi lari dan kesenangan membuat rute-rute lari yang unik. **GPXShare** dibuat agar para pelari bisa saling berbagi file GPX, melihat preview rute di peta interaktif, dan mencoba rute unik milik satu sama lain.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Maps & GPX Parsing:** Leaflet, `@tmcw/togeojson`
- **Backend / Database:** Supabase
- **Utilities:** `qrcode.react`, `lucide-react`

## Cara Menjalankan Secara Lokal

1. Clone repository ini:
   ```bash
   git clone https://github.com/faridahmadnr/GPXShare.git
   cd GPXShare
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Salin `.env.example` menjadi `.env` dan isi konfigurasi Supabase kamu.
4. Jalankan development server:
   ```bash
   npm run dev
   ```
