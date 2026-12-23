# BNCC Internal Event Feedback System

> Quest Rolling Week RnD 38 — BNCC Alam Sutera · Kelompok 11

**Arsitektur (one-liner):** Browser (HTML + CSS + Vanilla JS/Fetch) → Express.js REST API (`/api/feedback`) → file JSON lokal (`data/feedback.json`).

Aplikasi sederhana untuk mengumpulkan feedback peserta event internal BNCC. Peserta mengisi form, admin melihat, menandai *resolved*, atau menghapus feedback.

## Anggota Kelompok

| Nama | NIM | Peran |
| --- | --- | --- |
| _Vanessa M.W_ | _3002841055_ | _Data_ |
| _Reuben Irniandi_ | _3002766194_ | _BE_ |
| _Alfan Hakim_ | _3002922084_ | _FE_ |

## Fitur

- **Form Feedback** (`/` → `index.html`): input nama, nama event, rating 1–5, komentar opsional. Validasi di frontend dan backend.
- **Admin Panel** (`/admin.html`): tabel semua feedback, statistik (total, open, resolved, rata-rata rating), filter status, tombol *Resolve/Reopen* dan *Hapus*.
- Penyimpanan di file JSON lokal (tanpa database eksternal), otomatis di-seed jika file belum ada.
- Rendering data aman dari XSS (pakai `textContent`, bukan `innerHTML`).

## Tech Stack

- Backend: Node.js + Express.js (CommonJS)
- Frontend: HTML5, CSS3, Vanilla JavaScript (Fetch API)
- Storage: `data/feedback.json`

## Cara Menjalankan

```bash
npm install
npm start          # atau: npm run dev (auto-reload dengan nodemon)
```

Buka:
- Form: http://localhost:3000/
- Admin: http://localhost:3000/admin.html

## Struktur Folder

```
├── .gitignore
├── package.json
├── server.js
├── data/feedback.json
├── public/
│   ├── index.html      # Feedback Form (Create)
│   ├── admin.html      # Admin Panel (Read/Update/Delete)
│   ├── styles.css
│   └── js/
│       ├── form.js
│       └── admin.js
├── docs/screenshots/
└── README.md
```

## Schema Data

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `id` | string | Unik, dibuat otomatis (`crypto.randomUUID()`) |
| `name` | string | Wajib, di-trim, tidak boleh kosong |
| `eventName` | string | Wajib, di-trim, tidak boleh kosong |
| `rating` | number | Wajib, integer 1–5 |
| `comment` | string | Opsional, default `""` |
| `status` | string | `"open"` \| `"resolved"`, default `"open"` |

## API

| Method | Endpoint | Deskripsi | Response |
| --- | --- | --- | --- |
| GET | `/api/feedback` | Ambil semua feedback (opsional `?status=open\|resolved`) | `200` array |
| POST | `/api/feedback` | Buat feedback baru | `201` item, `400` jika invalid |
| PUT | `/api/feedback/:id` | Ubah `status` | `200` item, `400` status invalid, `404` id tidak ada |
| DELETE | `/api/feedback/:id` | Hapus feedback | `200`, `404` id tidak ada |

Contoh:

```bash
curl -X POST http://localhost:3000/api/feedback \
  -H "Content-Type: application/json" \
  -d '{"name":"Budi","eventName":"Tech Talk","rating":5,"comment":"Mantap!"}'

curl -X PUT http://localhost:3000/api/feedback/<id> \
  -H "Content-Type: application/json" -d '{"status":"resolved"}'
```

## Screenshot

> Taruh screenshot di `docs/screenshots/` lalu sesuaikan nama file di bawah.

| Form Feedback | Admin Panel |
| --- | --- |
| ![Form Feedback](docs/screenshots/form.png) | ![Admin Panel](docs/screenshots/admin.png) |
