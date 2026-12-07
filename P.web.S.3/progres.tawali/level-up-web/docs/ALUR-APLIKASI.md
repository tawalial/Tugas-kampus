# Alur Aplikasi LevelUp

1. Pengguna mendaftar atau masuk.
2. Server memvalidasi input dengan Zod.
3. Password di-hash menggunakan PBKDF2 sebelum disimpan.
4. Server menerbitkan JWT setelah autentikasi berhasil.
5. Browser mengirim JWT pada header Authorization saat meminta data privat.
6. Pengguna membuat misi; Hono memvalidasi dan Drizzle menyimpan ke D1.
7. Ketika misi diselesaikan, status dan waktu selesai disimpan.
8. Profil menghitung XP dari seluruh misi selesai milik pengguna.
9. Setiap 100 XP menaikkan level satu tingkat.
