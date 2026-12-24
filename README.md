# Neuraly Studio

Web app layanan video pendek: user masuk/daftar dengan Google, order dari topik/naskah, pilih template + rasio + branding kanal (opsional), VO upload sendiri atau TTS server (3 kredit), order masuk antrean dan dikerjakan admin, hasil MP4 diunduh dari dashboard.

## Struktur
- `server.js` — backend satu file Node.js stdlib, tanpa npm install. Data JSON di `data/db.json`, file di `data/uploads/{vo,results}`.
- `web/` — sumber UI React (Vite + Tailwind). Build: `cd web && npm install && npm run build`, lalu salin `web/dist/index.html` ke `public/app.html` (singlefile, disajikan server sebagai SPA).
- `public/app.html` — hasil build UI yang disajikan. `public/style.css` — stylesheet lama (cadangan).

## API JSON (dipakai UI React)
- `GET /api/bootstrap` — user sesi + order (milik user; semua order untuk admin).
- `GET /auth/google` + `GET /auth/google/callback` — login/daftar Google OAuth, sesi cookie HttpOnly. Form username/password lama dimatikan.
- `GET /api/queue/public` — antrean publik anonim (ID, status, posisi, rasio, tipe VO, waktu masuk). Topik, pemilik, brand, catatan, dan hasil tidak diekspos.
- `POST /api/auth/logout` — keluar.
- `POST /api/orders` — multipart, field sama seperti form lama termasuk `brandName`/`brandHandle` dan file `voFile`.
- `POST /api/admin/orders/<id>/claim|fail|fallback`, `GET /api/admin/orders/<id>/package` — khusus admin; paket master prompt dari server (aturan branding universal + token upload sekali pakai).
- Rute lama tetap jalan: `POST /api/orders/<id>/result` (token sekali pakai), `GET /api/orders/<id>/vo?token=`, `GET /orders/<id>/download` (pemilik/admin), `GET /admin/vo/<id>` (admin).

## Flow
1. User masuk/daftar dengan Google (akun baru 10 kredit) → order: topik, template (andalan/app/sendiri+deskripsi), nama kanal/brand + handle YouTube (opsional; kosong = video tanpa brand, pojok layar bersih), rasio, VO upload atau TTS server. Maks 3 order aktif/user.
2. Admin klaim → status `diproses` + token upload sekali pakai (6 jam) → salin paket master prompt ke arena.ai.
3. Arena upload MP4 ke `POST /api/orders/<id>/result` header `x-upload-token`. Maks 200 MB, cek ekstensi + ftyp.
4. Status otomatis `selesai`; user mengunduh dari dashboard. Fallback admin: tempel link hasil. Gagal: refund kredit TTS.

## Jalankan / deploy
```bash
bash start.sh             # http://127.0.0.1:3210, env dari .env.local
```
Live di **https://studio.neuraly.web.id** (CNAME `studio` ke tunnel, ingress hostname `studio.neuraly.web.id` → port 3210 di VM `fresh`). Domain utama `neuraly.web.id` diarahkan 308 ke subdomain studio. Situs ikut mati saat VM suspend sampai dibangunkan lagi.

### Auto-deploy dari GitHub
Repo: `ywildan/neuraly-studio`, branch `main`. Setiap push ke `main`, server live otomatis berganti:
- Webhook GitHub → `POST /hooks/github` (signature HMAC `x-hub-signature-256` diverifikasi dengan env `GITHUB_WEBHOOK_SECRET`; signature salah ditolak 401).
- Cadangan: polling `deploy.sh` berkala di VM menarik commit baru walau webhook terlewat (mis. VM sedang suspend).
- `deploy.sh`: `git fetch` + reset ke `origin/main`, build frontend (`npm ci && npm run build` di `web/`, hasil ke `public/app.html`) hanya bila `web/` berubah, cek sintaks `server.js`, restart hanya bila semua sukses. Kegagalan build tidak mematikan versi yang jalan. Log di `deploy.log`. Folder `data/` tidak disentuh.

### Env (di `.env.local` server, tidak masuk repo)
`PUBLIC_BASE_URL=https://studio.neuraly.web.id`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `ADMIN_EMAILS` (email Google admin, pisahkan koma), `GITHUB_WEBHOOK_SECRET`, opsional `PORT`, `HOST`, `DATA_DIR`. Di Google Cloud Console, Authorized redirect URI wajib persis `https://studio.neuraly.web.id/auth/google/callback`.

## Catatan operasional
- Eksekusi render manual oleh admin + arena.ai; TTS dibuatkan admin, belum otomatis.
- Data JSON file, belum ada pembayaran/top-up, verifikasi email, atau rate-limit serius.
- Tidak ada password bawaan di kode. Akun awal hanya di-seed bila env password diisi.
