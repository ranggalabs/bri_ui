# BRImo — BRI Mobile Banking Web UI Clone

Aplikasi web interaktif tiruan (**UI/UX Clone**) dari **BRImo (BRI Mobile)** yang dibangun menggunakan **React, TypeScript, Tailwind CSS, dan Framer Motion**, siap untuk di-deploy ke **Vercel**.

## Fitur Lengkap (100% Interaktif & Simulasi End-to-End)

- **Splash Screen & Halaman Login BRImo**: Animasi splash logo BRImo, Fast Menu di layar depan, toggle bahasa (ID/EN), Login manual (Username & Password), serta animasi **Login Sidik Jari (Biometrik)**.
- **Beranda (Home)**:
  - Kartu **Saldo Rekening Utama** dengan animasi sembunyikan/tampilkan saldo, salin nomor rekening, dan shortcut **Semua Rekeningmu**.
  - Akses cepat (`Transfer`, `BRIVA`, `E-Wallet`, `Pulsa/Data`), kolom **Pencarian Fitur real-time**, grid 8 menu utama, widget **Catatan Keuangan** live, BRIpoin, dan carousel Promo BRImo FSTVL.
- **Semua Fitur Transaksi Berjalan Penuh (Konfirmasi → PIN 6 Digit → Loading → Struk Bukti Transaksi)**:
  - **Transfer**: Daftar tersimpan, tambah penerima baru, pilih bank, metode **Sesama BRI (Gratis)**, **BI-FAST (Rp2.500)**, dan **Transfer Online (Rp6.500)**.
  - **QRIS All-in-One**: **Scan QR Bayar** (animasi laser scanner + simulasi merchant), **QR Transfer** (tampilkan QR pribadi + simulasi terima dana masuk), dan **QRIS Tap (NFC)** contactless.
  - **BRIVA**: Pembayaran virtual account tersimpan (Tokopedia, UKT Universitas, Shopee, Tiket.com) maupun kode BRIVA baru.
  - **Dompet Digital (E-Wallet)**: Top Up DANA, GoPay, OVO, ShopeePay, dan LinkAja.
  - **Pulsa & Paket Data**: Deteksi otomatis operator seluler Indonesia.
  - **Tagihan**: Token Listrik PLN (menghasilkan 20 digit kode stroom di struk), Tagihan Listrik, PDAM, BPJS Kesehatan, dan Internet/TV.
  - **Setor & Tarik Tunai Tanpa Kartu**: Menghasilkan **Kode Akses 6 digit** lengkap dengan *countdown timer* 5 menit.
  - **BRIZZI (NFC)**: Simulasi cek saldo NFC dan Top Up kartu BRIZZI.
  - **Investasi Tabungan Emas**: Grafik harga emas, Beli Emas, dan Jual Emas.
  - **Lifestyle & Hiburan**: Tiket Kereta KAI, Voucher Game, Tiket BRI Liga 1, dan Donasi.
- **Rekeningku & Kartu Debit**: 3 rekening (BritAma, Simpedes, BritAma Rencana), atur limit harian, blokir kartu sementara, dan ganti rekening utama.
- **Mutasi, Aktivitas & Catatan Keuangan**: Filter uang masuk/keluar, e-Statement, klik transaksi mana pun untuk membuka kembali struk digital, dan grafik *donut chart* arus kas otomatis.
- **Akun & Pusat Bantuan (Sabrina AI)**: Ubah PIN BRImo aktif, toggle biometrik, reset data simulasi, dan live chat interaktif Sabrina.

## Kredensial Demo

| Field | Nilai Default |
| --- | --- |
| **Username** | `ranggaprasetya` |
| **Password** | `brimo123` |
| **PIN Transaksi** | `123456` |

## Menjalankan Lokal

```bash
npm install
npm run dev
```

## Deploy ke Vercel

1. Push repositori ini ke GitHub/GitLab/Bitbucket, atau jalankan `npx vercel` di direktori proyek.
2. Vercel akan otomatis mendeteksi framework **Vite** (`npm run build`, output directory `dist`).
3. File `vercel.json` sudah dikonfigurasi untuk SPA routing.
