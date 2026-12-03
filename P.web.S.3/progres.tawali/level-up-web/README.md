# LevelUp – Progres Awal

Aplikasi pengembangan diri bergaya game: buat misi, selesaikan misi, dapatkan XP, dan naik level.

## Menjalankan
Pastikan Node.js dan npm tersedia, lalu jalankan:

```bash
npm install
npm run dev
```

Buka http://localhost:3000

## Endpoint
| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/` | Cek server |
| GET | `/api/missions` | Daftar misi |
| GET | `/api/missions/:id` | Detail misi |
| POST | `/api/missions` | Buat misi |
| PATCH | `/api/missions/:id/complete` | Selesaikan misi dan dapat XP |
| DELETE | `/api/missions/:id` | Hapus misi |
| GET | `/api/profile` | Lihat XP dan level |

Contoh body POST `/api/missions`:
```json
{"title":"Belajar dasar HTML","description":"Memahami struktur halaman web","category":"study","xp":20}
```
Kategori: `study`, `fitness`, `career`, `personal`.

**Catatan:** tahap awal ini memakai penyimpanan sementara dalam memori. Data akan kembali ke contoh awal saat server dimatikan. Database D1, autentikasi JWT, dan frontend Vue akan dibuat pada tahap selanjutnya.
