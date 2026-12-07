# Peta Progres LevelUp

| Tahap | Materi | Implementasi dalam proyek |
|---|---|---|
| 1 | Hono REST API, middleware, Zod | Route API, request logger, skema validasi |
| 2 | Cloudflare D1, Drizzle ORM, CRUD | Tabel users/missions, migrasi SQL, operasi database |
| 3 | JWT dan keamanan autentikasi | Register, login, PBKDF2 password hash, token, proteksi route |
| 4 | Vue 3 + Hono + D1 | Dashboard, form misi, filter, XP, integrasi fetch API |
| 5 | Deployment | Panduan Workers, D1 remote, dan Pages pada DEPLOYMENT.md |

## Perubahan dari proyek awal
- Data contoh di memori diganti database D1 sehingga data tersimpan.
- Endpoint misi kini membutuhkan token dan hanya mengakses misi milik akun yang masuk.
- XP dihitung dari total XP misi yang sudah selesai, bukan variabel global server.
- Tampilan Vue dibuat sebagai aplikasi terpisah di `apps/web`.
