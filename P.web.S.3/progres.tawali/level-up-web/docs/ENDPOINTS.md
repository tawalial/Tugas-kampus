# Ringkasan Endpoint

Base URL lokal API: `http://localhost:8787`

## Autentikasi
`POST /api/auth/register` body: `{ "name": "Nama", "email": "nama@email.com", "password": "minimal8" }`

`POST /api/auth/login` body: `{ "email": "nama@email.com", "password": "minimal8" }`

Kedua endpoint mengembalikan `token`. Kirim token tersebut pada endpoint privat dengan header `Authorization: Bearer TOKEN`.

## Misi
`POST /api/missions` body contoh:

```json
{"title":"Belajar HTML","description":"Latihan 30 menit","category":"study","xp":20}
```

Kategori: `study`, `fitness`, `career`, `personal`. XP harus bilangan bulat 5–100.

## Profil
`GET /api/profile` mengembalikan total XP, level, XP di level saat ini, XP menuju level berikutnya, dan jumlah misi.

Aturan level: level = floor(total XP / 100) + 1.
