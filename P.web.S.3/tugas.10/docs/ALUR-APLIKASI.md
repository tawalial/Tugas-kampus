# Alur LevelUp

1. Pengguna membuat misi, misalnya "Belajar HTML".
2. Server menerima data melalui POST `/api/missions`.
3. Zod memvalidasi judul, kategori, dan XP.
4. Misi disimpan sementara.
5. Pengguna menyelesaikannya melalui PATCH `/api/missions/:id/complete`.
6. Server menandai misi selesai dan menambahkan XP.
7. Setiap 100 XP menaikkan level satu tingkat.

Contoh: 0–99 XP = Level 1, 100–199 XP = Level 2, 200–299 XP = Level 3.
Setiap misi hanya memberi XP satu kali.
