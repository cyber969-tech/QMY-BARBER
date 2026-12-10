# QMYY BARBER untuk VS Code

Versi localhost terkini disediakan sebagai salinan ujian dengan pangkalan data kosong. Versi ini menggunakan Node.js dan SQLite. Ia berasingan daripada versi pratonton yang dibina dalam Netlify.

## Cara mula di Windows

Ekstrak ZIP dan buka folder `QMYY-BARBER-VSCode` dalam VS Code. Gunakan Node.js 24 pada Windows 64-bit dan jalankan arahan ini dalam terminal VS Code.

```powershell
npm.cmd ci --ignore-scripts
npm.cmd run setup:password
npm.cmd start
```

Buka [localhost:3100](http://localhost:3100/). Port ini berasingan daripada projek asal yang menggunakan port 3000. Jika perlu tukar port, edit nilai `PORT` dalam fail `.env` salinan ujian.

Masukkan kata laluan admin yang Kimi mahu guna, termasuk kata laluan dari projek asal jika mahu. Input tidak dipaparkan. Untuk setup baharu dengan pilihan ini, e-melnya `admin@qmyybarber.com` dan PIN ujian baharu dipaparkan sekali. Jika sudah ada fail `.env` ujian, arahan ini mengemas kini kata laluan dalam salinan itu sahaja. E-mel dan PIN sedia ada dikekalkan. Buka [Log masuk Admin](http://localhost:3100/admin-login.html). Untuk jana kata laluan rawak bagi setup baharu, gunakan `npm.cmd run setup`.

## Uji proses tempahan

1. Pilih servis, barber, tarikh dan slot akan datang. Gunakan nama, telefon dan e-mel rekaan.
2. Pada halaman bayaran, muat naik gambar rekaan sebagai bukti. Paparan simulasi tidak meminta pindahan wang.
3. Pada halaman semakan, muat turun PDF atau PNG. Kedua-duanya menggabungkan butiran tempahan, QR dan bukti bayaran walaupun status masih menunggu.
4. Log masuk admin, semak bukti, kemudian luluskan tempahan menggunakan PIN. Gunakan QR atau ID tempahan untuk merekodkan kehadiran dan menyemak jualan.
5. Butang reset dalam admin mengosongkan salinan ujian selepas pengesahan dan PIN. Sistem buat sandaran dahulu.

Kelayakan Gmail dan Telegram tidak disertakan. Notifikasi sebenar kekal tidak aktif dalam salinan ini kecuali Kimi mengkonfigurasikannya sendiri. Gunakan butiran rekaan untuk ujian.

## Pilihan auto-deploy berbayar melalui GitHub dan Render

Fail pilihan `render.paid.yaml` menetapkan deploy automatik setiap kali perubahan dipush ke `main` apabila dipilih sebagai laluan fail Blueprint di Render. Selepas deploy selesai, perubahan akan muncul pada URL Render yang sama.

Blueprint memilih Render Starter di Singapura dan cakera kekal 1 GB. Cakera menyimpan pangkalan data, bukti bayaran dan sandaran di `/data`. Deploy pertama bermula dengan pangkalan data kosong. Isi `ADMIN_EMAIL`, `ADMIN_PASSWORD` dan `ADMIN_PIN` (sembilan digit) dalam Render. Render menjana `SESSION_SECRET`.

Untuk mengaktifkan QR pembayaran, letakkan gambar rasmi di `/data/uploads/payment-qr.png` dan semak halaman pembayaran sebelum menerima tempahan sebenar.
