# Panduan Deployment Cloudflare

Dokumen ini untuk tahap deployment setelah aplikasi berhasil diuji secara lokal.

## API + D1
1. Buat akun Cloudflare dan login melalui Wrangler dari folder `apps/api`:
   `npx wrangler login`
2. Buat database remote:
   `npx wrangler d1 create levelup-db`
3. Salin `database_id` yang diberikan Cloudflare ke `wrangler.toml` (menggantikan ID contoh).
4. Terapkan migrasi ke database remote:
   `npm run db:migrate:remote`
5. Atur secret produksi:
   `npx wrangler secret put JWT_SECRET`
6. Deploy API:
   `npm run deploy`

## Frontend
1. Atur konfigurasi Vite agar proxy pengembangan tidak dipakai pada produksi.
2. Deploy folder `apps/web` sebagai Cloudflare Pages project dengan build command `npm run build` dan output directory `dist` (jalankan build dari workspace web atau sesuaikan root directory menjadi `apps/web`).
3. Untuk produksi, ubah pemanggilan API agar memakai URL Worker yang sudah dideploy, bukan alamat localhost.
4. Atur CORS API agar mengizinkan domain Pages milikmu.

**Penting:** jangan commit `.dev.vars`, token, password, atau secret ke GitHub. Deployment remote membuat resource pada akun Cloudflare dan dapat menggunakan kuota/layanan akun tersebut. Baca dan periksa setiap perintah sebelum menjalankannya.
