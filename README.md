# FlipPlay

Platform hiburan digital: nonton anime dan drama, baca manga dan light novel.
Proyek praktikum Pemrograman Web (UMM) yang terdiri dari **backend REST API (Laravel)** dan **frontend JavaScript murni**.

## Teknologi

- Backend: Laravel 13, PHP 8.3+, MySQL
- Autentikasi: JWT (`php-open-source-saver/jwt-auth`)
- Frontend: HTML, JavaScript murni (fetch), Tailwind CSS v4
- Pengujian API: Postman

## Fitur

- Register, login, logout dengan token JWT
- Dua role: `user` (default) dan `creator`
- Katalog konten (anime, drama, manga, light novel) dengan pencarian judul dan pagination
- Creator Studio: tambah, ubah, hapus konten, lengkap dengan upload cover
- Route guard di frontend dan middleware role di backend

## Cara Penggunaan Fitur

**Register dan Login**

1. Buka `register.html`, isi nama, email, dan password, lalu klik Daftar.
2. Setelah berhasil, kamu diarahkan ke `login.html`. Masukkan email dan password.
3. Setelah login, navbar menampilkan nama pengguna dan tombol **Keluar**.

**Logout**

Klik **Keluar** di navbar. Token dihapus di browser dan dibatalkan di server.

**Katalog Konten**

1. Buka menu **Konten**, lalu pilih kategori: Anime, Drama, Manga, atau Light Novel.
2. Ketik judul di kolom pencarian untuk memfilter konten.
3. Gunakan tombol halaman di bagian bawah untuk berpindah halaman.

**Creator Studio (khusus role creator)**

1. Login dengan akun creator. Menu **Creator Studio** muncul di navbar.
2. **Tambah**: isi form konten (judul, jenis, genre, deskripsi, dan cover/thumbnail), lalu klik **Simpan**.
3. **Ubah**: klik tombol ubah pada konten, edit datanya di form, lalu klik **Simpan** (tombol **Batal** untuk membatalkan).
4. **Hapus**: klik tombol hapus dan konfirmasi.
5. User biasa atau pengunjung yang membuka halaman ini otomatis dialihkan ke halaman login.

## Struktur Folder

```
flipplay-api/
├── app/Http/Controllers/    AuthController, MediaController, UserController
├── app/Http/Middleware/     CheckRole (middleware role)
├── app/Http/Requests/       validasi (Register, Login, StoreMedia)
├── app/Http/Resources/      bentuk response (MediaResource, UserResource)
├── config/cors.php          pengaturan CORS (alamat frontend)
├── database/seeders/        MediaSeeder, CreatorSeeder
├── routes/api.php           daftar endpoint
├── docs/                    Postman Collection
└── frontend/                aplikasi web (HTML + JS)
    ├── js/api.js            base URL API + fungsi apiFetch
    ├── js/auth.js           helper sesi login (token, role, logout)
    ├── js/nav.js            navbar sesuai status login dan role
    ├── js/catalog.js        halaman katalog
    └── js/creator.js        halaman Creator Studio
```

## Instalasi Backend

```bash
git clone <url-repository>
cd flipplay-api
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
```

Buat database kosong bernama `flipplay` di MySQL, lalu sesuaikan `DB_USERNAME` dan `DB_PASSWORD` di file `.env`. Setelah itu:

```bash
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

Backend berjalan di `http://127.0.0.1:8000`.

> Data sensitif (kredensial database dan `JWT_SECRET`) hanya disimpan di file `.env`, yang tidak ikut di-commit.

## Menjalankan Frontend

1. Pastikan backend sudah berjalan.
2. Buka folder proyek di VS Code, klik kanan `frontend/index.html`, pilih **Open with Live Server**.
3. Buka `http://127.0.0.1:5500/frontend/index.html`.

Pengaturan penting:

- Base URL API disimpan terpusat di `frontend/js/api.js` (`API_BASE_URL`).
- Alamat frontend yang diizinkan ada di `config/cors.php` (`allowed_origins`). Ubah jika port Live Server berbeda.

Opsional, jika mengubah class Tailwind:

```bash
cd frontend
npm install
npx @tailwindcss/cli -i main.css -o output.css
```

## Akun Demo

| Role    | Email                | Password    |
| ------- | -------------------- | ----------- |
| creator | creator@flipplay.com | password123 |
| user    | abi@example.com      | password    |

Akun `user` baru juga bisa dibuat lewat halaman **Daftar**. Akun baru selalu berole `user`; role `creator` hanya bisa dibuat lewat seeder.

## Dokumentasi Endpoint

Base URL: `http://127.0.0.1:8000/api`. Endpoint dengan Auth "Ya" memerlukan header `Authorization: Bearer <token>`.

| Method    | Endpoint                            | Auth  | Role          | Deskripsi                                                                          |
| --------- | ----------------------------------- | ----- | ------------- | ---------------------------------------------------------------------------------- | --- |
| POST      | `/auth/register`                    | Tidak | -             | Mendaftarkan akun baru (role otomatis `user`)                                      |
| POST      | `/auth/login`                       | Tidak | -             | Login, mengembalikan token JWT                                                     |
| GET       | `/auth/me`                          | Ya    | user, creator | Profil pengguna yang sedang login                                                  |
| POST      | `/auth/logout`                      | Ya    | user, creator | Logout, token tidak berlaku lagi                                                   |
| GET       | `/media`                            | Tidak | -             | Daftar konten. Query: `search`, `type` (anime, drama, manga, light novel), `page`  |
| GET       | `/media/{id}`                       | Tidak | -             | Detail satu konten                                                                 |
| GET       | `/users/{id}/collection`            | Ya    | user, creator | Melihat koleksi pengguna                                                           |
| POST      | `/users/{id}/collection`            | Ya    | user, creator | Menambah konten ke koleksi                                                         |
| DELETE    | `/users/{id}/collection/{media_id}` | Ya    | user, creator | Menghapus konten dari koleksi                                                      |
| GET       | `/creator/media`                    | Ya    | creator       | Daftar konten untuk Creator Studio                                                 |
| POST      | `/creator/media`                    | Ya    | creator       | Menambah konten (mendukung upload `thumbnail`, multipart/form-data)                |
| GET       | `/creator/media/{id}`               | Ya    | creator       | Detail konten                                                                      |
| PUT/PATCH | `/creator/media/{id}`               | Ya    | creator       | Mengubah konten. Dengan file, kirim `POST` plus field `_method=PATCH`              |
| DELETE    | `/creator/media/{id}`               | Ya    | creator       | Menghapus konten beserta file thumbnail                                            |
| GET       | `/ratings`                          | Ya    | user, creator | Daftar rating milik pengguna yang login (paginasi)                                 |
| POST      | `/media/{id}/rating`                | Ya    | user, creator | Memberi rating 1-5. 201 jika berhasil, 409 jika sudah pernah, 422 jika tidak valid |
| PUT       | `/media/{id}/rating`                | Ya    | user, creator | Mengubah rating milik sendiri. 404 jika belum pernah memberi rating                |
| DELETE    | `/media/{id}/rating`                | Ya    | user, creator | Menghapus rating milik sendiri. 404 jika belum pernah memberi rating               |     |

### Kode Status

| Kode      | Arti                                                               |
| --------- | ------------------------------------------------------------------ |
| 200 / 201 | Berhasil / berhasil dibuat                                         |
| 401       | Tidak ada token, token tidak valid, kedaluwarsa, atau sudah logout |
| 403       | Login, tetapi role tidak berhak                                    |
| 404       | Data tidak ditemukan                                               |
| 409       | Konten sudah ada di koleksi                                        |
| 422       | Validasi gagal (respons berisi `errors` per field)                 |

### Aturan Upload

Field `thumbnail`: gambar `jpg`, `jpeg`, `png`, atau `webp`, maksimal 10 MB. Respons memuat `thumbnail_url` yang bisa dibuka langsung di browser.

## Pengujian dengan Postman

Import file `docs/FlipPlay-API.postman_collection.json`. Jalankan **Login Creator** atau **Login User** terlebih dahulu; token tersimpan otomatis ke variabel collection `token`.

## Pengembangan UAP (Development Challenge)

Fitur baru: **Media Rating Management**. Pengguna yang login dapat memberi, melihat, mengubah, dan menghapus rating untuk konten FlipPlay.

### Fitur Baru

- Beri rating 1-5 (sangat buruk, buruk, cukup, baik, sangat baik) pada konten dari halaman katalog
- Halaman **Rating Saya** untuk melihat daftar rating pribadi
- Ubah dan hapus rating milik sendiri
- Satu pengguna hanya bisa memberi satu rating per konten (duplikat ditolak dengan 409)
- Nilai di luar 1-5 atau bukan bilangan bulat ditolak dengan 422
- Identitas pengguna diambil dari token JWT, jadi pengguna hanya bisa mengakses rating miliknya sendiri

### Cara Penggunaan Rating

1. Login, lalu buka salah satu halaman katalog (Anime, Drama, Manga, atau Light Novel).
2. Pada kartu konten, pilih nilai rating lalu klik **Kirim**.
3. Buka menu **Rating Saya** untuk melihat semua rating yang pernah diberikan.
4. Pilih nilai baru lalu klik **Ubah** untuk mengubah rating, atau klik **Hapus** untuk menghapusnya.

### Belum Selesai / Kendala

Tidak ada.
