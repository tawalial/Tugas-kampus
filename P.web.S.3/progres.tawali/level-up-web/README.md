# LevelUp — Personal Growth Missions

LevelUp adalah aplikasi pengembangan diri bergaya game. Pengguna dapat membuat misi, menyelesaikannya, memperoleh XP, dan naik level.

## Teknologi
- **Frontend:** Vue 3, TypeScript, Vite
- **Backend:** Hono.js pada Cloudflare Workers
- **Database:** Cloudflare D1 + Drizzle ORM
- **Validasi:** Zod
- **Autentikasi:** JWT

## Menjalankan di komputer (mode lokal)

### 1. Persiapan
Pastikan Node.js versi LTS dan npm sudah terpasang. Buka folder utama `LevelUp` di VS Code.

```bash
npm install
```

### 2. Siapkan secret lokal
Salin `apps/api/.dev.vars.example` menjadi `apps/api/.dev.vars`, lalu isi `JWT_SECRET` dengan teks acak yang panjang. File `.dev.vars` tidak boleh diunggah ke GitHub.

### 3. Siapkan database D1 lokal
```bash
npm run db:migrate:local
```
Perintah ini membuat/memperbarui database simulasi lokal Wrangler berdasarkan file SQL di `apps/api/migrations`. Ini tidak membuat database Cloudflare produksi.

### 4. Jalankan backend dan frontend
Buka dua terminal VS Code pada folder utama.

Terminal pertama:
```bash
npm run dev:api
```
Backend berjalan di `http://localhost:8787`.

Terminal kedua:
```bash
npm run dev:web
```
Buka `http://localhost:5173`.

> Jangan menjalankan `npm run dev` dari folder utama. Proyek ini memiliki dua server terpisah: `dev:api` dan `dev:web`.

## Alur fitur
1. Daftar atau masuk.
2. Backend memvalidasi data dengan Zod.
3. Password di-hash sebelum disimpan.
4. Backend memberikan JWT setelah login berhasil.
5. Pengguna membuat, melihat, menyelesaikan, dan menghapus misi.
6. XP dihitung dari misi yang selesai. Setiap 100 XP menaikkan level.

## Endpoint API
Semua endpoint `/api/missions` dan `/api/profile` memerlukan header `Authorization: Bearer <token>`.

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/auth/register` | Membuat akun |
| POST | `/api/auth/login` | Masuk |
| GET | `/api/profile` | Profil, XP, level, statistik |
| GET | `/api/missions` | Daftar misi pengguna |
| POST | `/api/missions` | Membuat misi |
| PATCH | `/api/missions/:id/complete` | Menyelesaikan misi dan memperoleh XP |
| DELETE | `/api/missions/:id` | Menghapus misi |

## Peta progres tugas
- **Progres 1:** Hono REST API, middleware, Zod (fondasi dari proyek awal).
- **Progres 2:** D1 dan Drizzle ORM untuk penyimpanan data.
- **Progres 3:** Registrasi, login, password hashing, JWT, dan proteksi endpoint.
- **Progres 4:** Integrasi Vue 3 dengan API.
- **Progres 5:** Persiapan deployment Cloudflare Workers + Pages.

## Deployment
Lihat `docs/DEPLOYMENT.md`. Untuk deployment sungguhan diperlukan akun Cloudflare dan database D1 remote. Jangan menjalankan langkah remote sebelum memahami bahwa database tersebut dibuat di akun Cloudflare.

## Catatan keamanan pembelajaran
Ini adalah proyek pembelajaran, belum diaudit untuk penggunaan produksi. Token disimpan di localStorage agar alur autentikasi mudah dipelajari; aplikasi produksi sebaiknya mempertimbangkan cookie HttpOnly, pembatasan percobaan login, verifikasi email, dan pengelolaan secret yang lebih ketat.
