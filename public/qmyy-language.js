(() => {
    "use strict";

    const phrases = [
  ["Enable alerts", "Aktifkan bunyi notifikasi"],
  ["Alerts on", "Bunyi notifikasi aktif"],
  ["Alerts muted", "Bunyi notifikasi dimatikan"],
  ["Test booking sound", "Uji bunyi tempahan"],
  ["Test payment sound", "Uji bunyi bayaran"],
  ["View booking", "Lihat tempahan"],
  ["New booking", "Tempahan baharu"],
  ["Payment proof received", "Bukti bayaran diterima"],
  ["Tap to enable booking sounds.", "Tekan untuk aktifkan bunyi tempahan."],
  ["Unable to play sound. Try again.", "Bunyi tidak dapat dimainkan. Cuba lagi."],
  ["Save your booking QR", "Simpan QR tempahan anda"],
  ["Download a PDF or image before continuing. Show the QR at the shop after approval.", "Muat turun PDF atau gambar sebelum teruskan. Tunjukkan QR di kedai selepas tempahan diluluskan."],
  ["I saved my QR", "Saya dah simpan QR"],
  ["Save QR only (PNG)", "Simpan QR sahaja (PNG)"],
  ["Customer backup", "Sandaran data pelanggan"],
  ["Download all bookings, including archived records, and sales. Payment images are excluded. Store this file privately.", "Muat turun semua tempahan termasuk arkib dan rekod jualan. Gambar bayaran tidak disertakan. Simpan fail ini di tempat selamat."],
  ["Preparing backup…", "Sedang menyediakan sandaran…"],
  ["Download started. Check your Downloads folder.", "Muat turun bermula. Semak folder muat turun anda."],
  ["Choose a date to see available barbers.", "Pilih tarikh untuk lihat barber yang bertugas."],
  ["Your barber is off. Please select another barber.", "Barber pilihan anda cuti. Sila pilih barber lain."],
  ["All barbers are off. Please choose another date.", "Semua barber cuti. Sila pilih tarikh lain."],
  ["Unable to check availability. Please reselect the date.", "Semakan gagal. Sila pilih semula tarikh."],
  ["BARBER DAYS OFF", "CUTI BARBER"],
  ["Block new bookings for a full day. Existing bookings stay active.", "Sekat tempahan baharu sepanjang hari. Tempahan sedia ada kekal aktif."],
  ["Set off", "Tetapkan cuti"],
  ["Reopen", "Buka semula"],
  ["No upcoming days off.", "Tiada cuti dijadualkan."],
  [
    "A barber experience focused on style, precision and comfort.",
    "Pengalaman gunting rambut yang mengutamakan gaya, ketelitian dan keselesaan."
  ],
  [
    "About",
    "Tentang Kami"
  ],
  [
    "ABOUT QMYY BARBER",
    "TENTANG QMYY BARBER"
  ],
  [
    "ADMIN DASHBOARD",
    "PANEL ADMIN"
  ],
  [
    "ADMIN EMAIL",
    "E-MEL ADMIN"
  ],
  [
    "ADMIN LOGIN",
    "LOG MASUK ADMIN"
  ],
  [
    "After making your payment, upload your payment receipt below.",
    "Selepas membuat bayaran, muat naik resit di bawah."
  ],
  [
    "ALL SET.",
    "SUDAH BERSEDIA."
  ],
  [
    "ALL STATUS",
    "SEMUA STATUS"
  ],
  [
    "AMOUNT",
    "JUMLAH"
  ],
  [
    "ANALYTICS",
    "ANALITIK"
  ],
  [
    "APPOINTMENT.",
    "TEMU JANJI."
  ],
  [
    "APPOINTMENTS",
    "TEMU JANJI"
  ],
  [
    "APPROVED",
    "DILULUSKAN"
  ],
  [
    "BACK TO HOME",
    "KEMBALI KE LAMAN UTAMA"
  ],
  [
    "BARBER",
    "TUKANG GUNTING"
  ],
  [
    "BARBER BOOKINGS",
    "TEMPAHAN MENGIKUT BARBER"
  ],
  [
    "Barbers",
    "Barber"
  ],
  [
    "BOOK AGAIN",
    "TEMPAH SEMULA"
  ],
  [
    "BOOK ANOTHER",
    "BUAT TEMPAHAN LAIN"
  ],
  [
    "BOOK APPOINTMENT",
    "TEMPAH TEMU JANJI"
  ],
  [
    "BOOK NOW",
    "TEMPAH SEKARANG"
  ],
  [
    "Book online, choose your service and receive your booking details.",
    "Tempah dalam talian, pilih servis dan terima butiran tempahan anda."
  ],
  [
    "BOOK YOUR",
    "TEMPAH"
  ],
  [
    "BOOK YOUR APPOINTMENT",
    "TEMPAH TEMU JANJI ANDA"
  ],
  [
    "BOOK →",
    "TEMPAH →"
  ],
  [
    "BOOKING",
    "TEMPAHAN"
  ],
  [
    "BOOKING CANCELLED",
    "TEMPAHAN DIBATALKAN"
  ],
  [
    "BOOKING CONFIRMED",
    "TEMPAHAN DISAHKAN"
  ],
  [
    "BOOKING DETAILS",
    "BUTIRAN TEMPAHAN"
  ],
  [
    "BOOKING ID",
    "ID TEMPAHAN"
  ],
  [
    "BOOKING NOT FOUND",
    "TEMPAHAN TIDAK DIJUMPAI"
  ],
  [
    "BOOKING RECORDS",
    "REKOD TEMPAHAN"
  ],
  [
    "BOOKING STATUS",
    "STATUS TEMPAHAN"
  ],
  [
    "BOOKING SUMMARY",
    "RINGKASAN TEMPAHAN"
  ],
  [
    "BUSINESS OVERVIEW",
    "RINGKASAN PERNIAGAAN"
  ],
  [
    "CANCELLED",
    "DIBATALKAN"
  ],
  [
    "CANCELLED.",
    "DIBATALKAN."
  ],
  [
    "CHECK BOOKING",
    "SEMAK TEMPAHAN"
  ],
  [
    "CHECK MY BOOKING",
    "SEMAK TEMPAHAN SAYA"
  ],
  [
    "Check your appointment status using your Booking ID.",
    "Semak status temu janji menggunakan ID tempahan anda."
  ],
  [
    "Choose a service",
    "Pilih servis"
  ],
  [
    "CHOOSE RECEIPT",
    "PILIH RESIT"
  ],
  [
    "Choose the service that suits your style.",
    "Pilih servis yang sesuai dengan gaya anda."
  ],
  [
    "Choose your barber, service, date and time.",
    "Pilih barber, servis, tarikh dan masa."
  ],
  [
    "Choose your preferred barber and book a time that suits you.",
    "Pilih barber kegemaran dan tempah masa yang sesuai."
  ],
  [
    "Choose your service, barber, date and time.",
    "Pilih servis, barber, tarikh dan masa."
  ],
  [
    "Clean and professional haircut tailored to your style.",
    "Potongan rambut yang kemas dan sesuai dengan gaya anda."
  ],
  [
    "Clean detailing and attention to the finish of every haircut.",
    "Setiap potongan diberi perhatian hingga ke kemasan akhir."
  ],
  [
    "CLEAR COMPLETED",
    "KOSONGKAN TEMPAHAN SELESAI"
  ],
  [
    "Complete your payment to submit your booking.",
    "Selesaikan bayaran untuk menghantar tempahan anda."
  ],
  [
    "CONFIRMATION EMAIL SENT",
    "E-MEL PENGESAHAN DIHANTAR"
  ],
  [
    "Contact",
    "Hubungi Kami"
  ],
  [
    "CONTINUE TO PAYMENT",
    "TERUSKAN KE BAYARAN"
  ],
  [
    "CUSTOMER",
    "PELANGGAN"
  ],
  [
    "DATE",
    "TARIKH"
  ],
  [
    "DuitNow QR Payment",
    "Bayaran QR DuitNow"
  ],
  [
    "DuitNow QR • Malaysia National QR",
    "QR DuitNow • QR Kebangsaan Malaysia"
  ],
  [
    "EASY BOOKING",
    "TEMPAHAN MUDAH"
  ],
  [
    "EMAIL ADDRESS",
    "ALAMAT E-MEL"
  ],
  [
    "Enter admin password",
    "Masukkan kata laluan admin"
  ],
  [
    "Enter your Booking ID",
    "Masukkan ID tempahan anda"
  ],
  [
    "Enter your Booking ID above to view your appointment details and current status.",
    "Masukkan ID tempahan di atas untuk melihat butiran dan status temu janji."
  ],
  [
    "Enter your name",
    "Masukkan nama anda"
  ],
  [
    "ESTIMATED TOTAL",
    "ANGGARAN JUMLAH"
  ],
  [
    "Example: QB-20260922-8664",
    "Contoh — QB-20260922-8664"
  ],
  [
    "FRESH CONFIDENCE",
    "KEYAKINAN BAHARU"
  ],
  [
    "FRESH CONFIDENCE.",
    "KEYAKINAN BAHARU."
  ],
  [
    "From classic cuts to modern styles, our barbers focus on precision, comfort and a quality experience.",
    "Daripada potongan klasik hingga gaya moden, kami mengutamakan ketelitian dan keselesaan."
  ],
  [
    "FULL NAME",
    "NAMA PENUH"
  ],
  [
    "HAIRCUT",
    "POTONG RAMBUT"
  ],
  [
    "Haircut",
    "Potong Rambut"
  ],
  [
    "HAIRCUT + STYLING",
    "POTONG RAMBUT + GAYA"
  ],
  [
    "Haircut + Styling — RM40",
    "Potong Rambut + Gaya — RM40"
  ],
  [
    "HAIRCUT + WASH",
    "POTONG RAMBUT + CUCI"
  ],
  [
    "Haircut + Wash — RM35",
    "Potong Rambut + Cuci — RM35"
  ],
  [
    "Haircut combined with a refreshing hair wash experience.",
    "Potongan rambut bersama cucian yang menyegarkan."
  ],
  [
    "Haircut — RM25",
    "Potong Rambut — RM25"
  ],
  [
    "HISTORY",
    "SEJARAH"
  ],
  [
    "Home",
    "Laman Utama"
  ],
  [
    "JPG, PNG, WEBP or PDF",
    "JPG, PNG, WEBP atau PDF"
  ],
  [
    "JUST A HAIRCUT.",
    "POTONGAN RAMBUT."
  ],
  [
    "MORE THAN",
    "LEBIH DARIPADA"
  ],
  [
    "Leave QMYY BARBER looking sharp and ready for your next move.",
    "Keluar dari QMYY BARBER dengan penampilan kemas dan lebih yakin."
  ],
  [
    "Loading booking details...",
    "Memuatkan butiran tempahan…"
  ],
  [
    "Loading booking information...",
    "Memuatkan maklumat tempahan…"
  ],
  [
    "Loading bookings...",
    "Memuatkan tempahan…"
  ],
  [
    "Loading receipt...",
    "Memuatkan resit…"
  ],
  [
    "Loading upcoming bookings...",
    "Memuatkan tempahan akan datang…"
  ],
  [
    "LOGIN",
    "LOG MASUK"
  ],
  [
    "LOGOUT",
    "LOG KELUAR"
  ],
  [
    "MAKE NEW BOOKING",
    "BUAT TEMPAHAN BAHARU"
  ],
  [
    "MAKE PAYMENT",
    "BUAT BAYARAN"
  ],
  [
    "Manage bookings, appointments, payments and records.",
    "Urus tempahan, temu janji, bayaran dan rekod."
  ],
  [
    "MEET THE TEAM",
    "KENALI PASUKAN KAMI"
  ],
  [
    "MY BOOKING",
    "TEMPAHAN SAYA"
  ],
  [
    "My Booking",
    "Tempahan Saya"
  ],
  [
    "new booking",
    "tempahan baharu"
  ],
  [
    "NEW BOOKING",
    "TEMPAHAN BAHARU"
  ],
  [
    "No pending bookings.",
    "Tiada tempahan menunggu."
  ],
  [
    "OUR BARBERS",
    "BARBER KAMI"
  ],
  [
    "OUR SERVICES",
    "SERVIS KAMI"
  ],
  [
    "PAID",
    "DIBAYAR"
  ],
  [
    "PASSWORD",
    "KATA LALUAN"
  ],
  [
    "PAYMENT",
    "BAYARAN"
  ],
  [
    "PAYMENT APPROVED",
    "BAYARAN DILULUSKAN"
  ],
  [
    "PAYMENT RECEIPT",
    "RESIT BAYARAN"
  ],
  [
    "PAYMENT REJECTED",
    "BAYARAN DITOLAK"
  ],
  [
    "PAYMENT REVIEW",
    "SEMAKAN BAYARAN"
  ],
  [
    "PAYMENT SUBMITTED",
    "BAYARAN DIHANTAR"
  ],
  [
    "PAYMENT UNDER REVIEW",
    "BAYARAN SEDANG DISEMAK"
  ],
  [
    "PENDING",
    "MENUNGGU"
  ],
  [
    "PENDING APPROVAL",
    "MENUNGGU KELULUSAN"
  ],
  [
    "PHONE NUMBER",
    "NOMBOR TELEFON"
  ],
  [
    "Please arrive at least 5–10 minutes before your appointment time.",
    "Sila tiba sekurang-kurangnya 5–10 minit sebelum temu janji anda."
  ],
  [
    "POPULAR SERVICES",
    "SERVIS POPULAR"
  ],
  [
    "PRECISION CUT",
    "POTONGAN TELITI"
  ],
  [
    "PREMIUM BARBER EXPERIENCE",
    "PENGALAMAN BARBER PREMIUM"
  ],
  [
    "Premium haircut with professional styling for a fresh finish.",
    "Potongan rambut premium dengan penggayaan profesional untuk kemasan segar."
  ],
  [
    "Professional Barber",
    "Barber Profesional"
  ],
  [
    "Professional barber services designed for your best look.",
    "Servis barber profesional untuk penampilan terbaik anda."
  ],
  [
    "PROFESSIONAL BARBERS",
    "BARBER PROFESIONAL"
  ],
  [
    "QMYY BARBER is built around a simple idea: every customer should leave looking sharp and feeling confident.",
    "QMYY BARBER percaya setiap pelanggan patut pulang dengan penampilan kemas dan rasa yakin."
  ],
  [
    "QMYY BARBER Logo",
    "Logo QMYY BARBER"
  ],
  [
    "QMYY BARBER · ADMIN AREA",
    "QMYY BARBER · RUANG ADMIN"
  ],
  [
    "READY FOR A FRESH LOOK?",
    "SEDIA UNTUK GAYA BAHARU?"
  ],
  [
    "REFRESH",
    "MUAT SEMULA"
  ],
  [
    "REJECTED",
    "DITOLAK"
  ],
  [
    "REMINDER",
    "PERINGATAN"
  ],
  [
    "SALES BY SERVICE",
    "JUALAN MENGIKUT SERVIS"
  ],
  [
    "SCAN QR TO PAY",
    "IMBAS QR UNTUK BAYAR"
  ],
  [
    "Scan the DuitNow QR below using your banking or e-wallet application.",
    "Imbas QR DuitNow di bawah menggunakan aplikasi bank atau e-dompet anda."
  ],
  [
    "Search Booking ID, customer, phone...",
    "Cari ID tempahan, pelanggan, telefon…"
  ],
  [
    "SECURE ACCESS",
    "AKSES SELAMAT"
  ],
  [
    "SELECT BARBER",
    "PILIH BARBER"
  ],
  [
    "Select barber and date first",
    "Pilih barber dan tarikh dahulu"
  ],
  [
    "SELECT DATE",
    "PILIH TARIKH"
  ],
  [
    "SELECT SERVICE",
    "PILIH SERVIS"
  ],
  [
    "SELECT TIME",
    "PILIH MASA"
  ],
  [
    "Senior Barber",
    "Barber Kanan"
  ],
  [
    "SERVICE",
    "SERVIS"
  ],
  [
    "Services",
    "Servis"
  ],
  [
    "SHARP LOOK.",
    "PENAMPILAN KEMAS."
  ],
  [
    "Sharp Look. Fresh Confidence.",
    "Penampilan Kemas. Keyakinan Baharu."
  ],
  [
    "Skilled barbers ready to create your look.",
    "Barber mahir yang sedia membentuk gaya anda."
  ],
  [
    "SUBMIT PAYMENT",
    "HANTAR BAYARAN"
  ],
  [
    "THE QMYY DIFFERENCE",
    "KEISTIMEWAAN QMYY"
  ],
  [
    "This booking cannot be reactivated. If you still want an appointment, please create a",
    "Tempahan ini tidak boleh diaktifkan semula. Jika masih mahu membuat temu janji, sila buat"
  ],
  [
    "TIME",
    "MASA"
  ],
  [
    "TOTAL BOOKINGS",
    "JUMLAH TEMPAHAN"
  ],
  [
    "TOTAL PAYMENT",
    "JUMLAH BAYARAN"
  ],
  [
    "TOTAL SALES",
    "JUMLAH JUALAN"
  ],
  [
    "TOTAL TO PAY",
    "JUMLAH PERLU DIBAYAR"
  ],
  [
    "Unable to load your booking information.",
    "Maklumat tempahan anda tidak dapat dimuatkan."
  ],
  [
    "Unfortunately, your payment could not be verified. Your appointment has been cancelled.",
    "Bayaran anda tidak dapat disahkan. Temu janji anda telah dibatalkan."
  ],
  [
    "until our admin verifies your payment.",
    "sehingga admin mengesahkan bayaran anda."
  ],
  [
    "UPCOMING BOOKINGS",
    "TEMPAHAN AKAN DATANG"
  ],
  [
    "UPLOAD YOUR RECEIPT",
    "MUAT NAIK RESIT ANDA"
  ],
  [
    "VIEW SERVICES",
    "LIHAT SERVIS"
  ],
  [
    "WHAT WE OFFER",
    "SERVIS YANG KAMI TAWARKAN"
  ],
  [
    "WHAT'S NEXT?",
    "LANGKAH SETERUSNYA"
  ],
  [
    "WHY CHOOSE QMYY",
    "KENAPA PILIH QMYY"
  ],
  [
    "YOU'RE",
    "TEMPAHAN ANDA"
  ],
  [
    "YOUR APPOINTMENT",
    "TEMU JANJI ANDA"
  ],
  [
    "Your booking confirmation has been sent to your registered email address.",
    "Pengesahan tempahan telah dihantar ke alamat e-mel berdaftar anda."
  ],
  [
    "Your booking has been successfully confirmed.",
    "Tempahan anda telah disahkan."
  ],
  [
    "YOUR BOOKING ID",
    "ID TEMPAHAN ANDA"
  ],
  [
    "Your booking is no longer active.",
    "Tempahan anda sudah tidak aktif."
  ],
  [
    "Your booking will remain",
    "Tempahan anda kekal"
  ],
  [
    "YOUR DETAILS",
    "MAKLUMAT ANDA"
  ],
  [
    "Your payment has been approved and your appointment is officially confirmed.",
    "Bayaran anda diluluskan dan temu janji anda disahkan."
  ],
  [
    "Your payment receipt has been received. Please keep your Booking ID for future reference.",
    "Resit bayaran diterima. Simpan ID tempahan untuk rujukan."
  ],
  [
    "Your payment receipt has been received. Please wait while our admin verifies your payment.",
    "Resit bayaran diterima. Sila tunggu semakan admin."
  ],
  [
    "Your payment receipt has been successfully submitted to QMYY BARBER.",
    "Resit bayaran anda telah dihantar kepada QMYY BARBER."
  ],
  [
    "← BACK TO QMYY BARBER",
    "← KEMBALI KE QMYY BARBER"
  ],
  [
    "Admin Dashboard",
    "Panel Admin"
  ],
  [
    "Admin Login",
    "Log Masuk Admin"
  ],
  [
    "Book Appointment",
    "Tempah Temu Janji"
  ],
  [
    "Booking Cancelled",
    "Tempahan Dibatalkan"
  ],
  [
    "Booking Confirmed",
    "Tempahan Disahkan"
  ],
  [
    "Payment Review",
    "Semakan Bayaran"
  ],
  [
    "Payment",
    "Bayaran"
  ],
  [
    "Consistent style",
    "Gaya yang konsisten"
  ],
  [
    "Choose Danish if you want to keep your usual haircut looking neat and refreshed.",
    "Pilih Danish jika anda mahu mengekalkan potongan kegemaran dengan kemasan yang segar."
  ],
  [
    "A fresh direction",
    "Idea gaya baharu"
  ],
  [
    "Choose Najib if you want to talk through a new look before deciding on your cut.",
    "Pilih Najib jika anda mahu berbincang tentang gaya baharu sebelum menentukan potongan."
  ],
  [
    "Easy everyday styling",
    "Mudah digayakan setiap hari"
  ],
  [
    "Choose Aiman if you want a haircut that fits the way you get ready each day.",
    "Pilih Aiman jika anda mahukan potongan yang sesuai dengan rutin harian anda."
  ],
  [
    "APPROVE",
    "LULUSKAN"
  ],
  [
    "ARCHIVE",
    "ARKIBKAN"
  ],
  [
    "DELETE PERMANENTLY",
    "PADAM SECARA KEKAL"
  ],
  [
    "OPEN RECEIPT",
    "BUKA RESIT"
  ],
  [
    "PHONE",
    "TELEFON"
  ],
  [
    "Payment Receipt",
    "Resit Bayaran"
  ],
  [
    "RECEIPT",
    "RESIT"
  ],
  [
    "REJECT",
    "TOLAK"
  ],
  [
    "RESTORE",
    "PULIHKAN"
  ],
  [
    "VIEW RECEIPT",
    "LIHAT RESIT"
  ],
  [
    "LOGGING IN...",
    "Sedang log masuk…"
  ],
  [
    "Login failed.",
    "Login gagal."
  ],
  [
    "Are you sure you want to log out?",
    "Adakah Kimi pasti mahu logout?"
  ],
  [
    "Approve this booking?",
    "Approve booking ini?"
  ],
  [
    "Archive this booking?\n\nThe record will be kept.",
    "Archive booking ini?\n\nRekod tidak akan dipadam."
  ],
  [
    "No data yet.",
    "Belum ada data."
  ],
  [
    "Booking archived. The record has been kept.",
    "Booking berjaya di-archive. Rekod masih disimpan."
  ],
  [
    "Booking restored.",
    "Booking berjaya dipulihkan."
  ],
  [
    "Booking permanently deleted.",
    "Booking telah dipadam PERMANENTLY."
  ],
  [
    "Unable to archive the booking.",
    "Gagal archive booking."
  ],
  [
    "Unable to clear completed bookings.",
    "Gagal clear completed booking."
  ],
  [
    "Unable to delete the booking.",
    "Gagal delete booking."
  ],
  [
    "Unable to update the booking.",
    "Gagal kemaskini booking."
  ],
  [
    "Unable to retrieve the booking.",
    "Gagal mendapatkan booking."
  ],
  [
    "Unable to load booking records.",
    "Gagal mendapatkan data booking."
  ],
  [
    "Unable to restore the booking.",
    "Gagal restore booking."
  ],
  [
    "Unable to log out.",
    "Logout gagal."
  ],
  [
    "Enter the reason for rejection:",
    "Masukkan sebab rejection:"
  ],
  [
    "The payment could not be verified.",
    "Payment tidak dapat disahkan."
  ],
  [
    "The receipt is unavailable for this booking.",
    "Receipt belum tersedia untuk booking ini."
  ],
  [
    "The receipt file is available.",
    "Receipt file tersedia."
  ],
  [
    "Status updated. The customer email could not be sent.",
    "Status berjaya. Email customer gagal dihantar."
  ],
  [
    "No bookings found.",
    "Tiada booking dijumpai."
  ],
  [
    "There are no completed bookings to clear.",
    "Tiada completed booking untuk di-clear."
  ],
  [
    "No bookings awaiting approval 🎉",
    "Tiada pending booking 🎉"
  ],
  [
    "No upcoming bookings.",
    "Tiada upcoming booking."
  ],
  [
    "WARNING!\n\nThis booking will be permanently deleted from the database.\n\nThis action cannot be undone.\n\nContinue?",
    "WARNING!\n\nBooking ini akan dipadam PERMANENTLY daripada database.\n\nTindakan ini tidak boleh di-undo.\n\nTeruskan?"
  ],
  [
    "Booking failed.",
    "Tempahan gagal."
  ],
  [
    "CHECKING SLOT...",
    "SEDANG MENYEMAK SLOT…"
  ],
  [
    "Checking availability...",
    "Menyemak ketersediaan…"
  ],
  [
    "Checking available slots...",
    "Menyemak slot yang tersedia…"
  ],
  [
    "Please choose a valid future date.",
    "Sila pilih tarikh akan datang yang sah."
  ],
  [
    "Please select a barber.",
    "Sila pilih barber."
  ],
  [
    "Please select a booking date.",
    "Sila pilih tarikh tempahan."
  ],
  [
    "Please select an available time slot.",
    "Sila pilih slot masa yang tersedia."
  ],
  [
    "Something went wrong. Please try again.",
    "Ralat berlaku. Sila cuba lagi."
  ],
  [
    "Sorry, this slot has just been booked. Please choose another time.",
    "Slot ini baru sahaja ditempah. Sila pilih masa lain."
  ],
  [
    "Unable to check availability.",
    "Ketersediaan tidak dapat disemak."
  ],
  [
    "Unable to check availability. Please try again.",
    "Ketersediaan tidak dapat disemak. Sila cuba lagi."
  ],
  [
    "Unable to load availability",
    "Ketersediaan tidak dapat dimuatkan"
  ],
  [
    "Unable to verify the selected slot.",
    "Slot pilihan tidak dapat disahkan."
  ],
  [
    "BOOKING REJECTED",
    "TEMPAHAN DITOLAK"
  ],
  [
    "Booking ID not found. Please check your Booking ID and try again.",
    "ID tempahan tidak dijumpai. Sila semak ID dan cuba lagi."
  ],
  [
    "Booking found successfully.",
    "Tempahan dijumpai."
  ],
  [
    "Booking information could not be loaded.",
    "Maklumat tempahan tidak dapat dimuatkan."
  ],
  [
    "Please check the reason below.",
    "Sila semak sebab di bawah."
  ],
  [
    "Please enter your Booking ID.",
    "Sila masukkan ID tempahan anda."
  ],
  [
    "Please wait while our admin verifies your payment.",
    "Sila tunggu sementara admin menyemak bayaran anda."
  ],
  [
    "This appointment has been cancelled.",
    "Temu janji ini telah dibatalkan."
  ],
  [
    "Unable to retrieve booking information.",
    "Maklumat tempahan tidak dapat diperoleh."
  ],
  [
    "We look forward to seeing you at QMYY BARBER.",
    "Kami menantikan kedatangan anda di QMYY BARBER."
  ],
  [
    "Your appointment is confirmed.",
    "Temu janji anda telah disahkan."
  ],
  [
    "Your payment could not be verified.",
    "Bayaran anda tidak dapat disahkan."
  ],
  [
    "Your payment has been approved.",
    "Bayaran anda telah diluluskan."
  ],
  [
    "Your payment receipt has been received.",
    "Resit bayaran anda telah diterima."
  ],
  [
    "AUTO REFRESH STATUS:",
    "STATUS MUAT SEMULA AUTOMATIK:"
  ],
  [
    "Booking ID not found. Please check it again.",
    "Booking ID tidak dijumpai. Sila semak semula Booking ID anda."
  ],
  [
    "The booking could not be loaded.",
    "Booking tidak dapat dimuatkan."
  ],
  [
    "Booking not found.",
    "Booking tidak dijumpai."
  ],
  [
    "PAYMENT NOT VERIFIED",
    "BAYARAN TIDAK DISAHKAN"
  ],
  [
    "This booking has been cancelled.",
    "Tempahan ini telah dibatalkan."
  ],
  [
    "Your appointment is now confirmed.",
    "Temu janji anda kini disahkan."
  ],
  [
    "Booking ID not found.",
    "Booking ID tidak dijumpai."
  ],
  [
    "Unsupported format. Use JPG, PNG, WEBP or PDF.",
    "Format tidak disokong. Sila gunakan JPG, PNG, WEBP atau PDF."
  ],
  [
    "Unable to upload the receipt.",
    "Gagal memuat naik resit."
  ],
  [
    "Receipt submitted. Please wait for admin review…",
    "Resit berjaya dihantar. Sila tunggu semakan admin..."
  ],
  [
    "Uploading receipt…",
    "Resit sedang dimuat naik..."
  ],
  [
    "The receipt exceeds the 5 MB limit.",
    "Saiz resit terlalu besar. Maksimum 5MB."
  ],
  [
    "Please choose a payment receipt first.",
    "Sila pilih resit pembayaran dahulu."
  ],
  [
    "SELECT TIME SLOT",
    "PILIH SLOT MASA"
  ],
  [
    "Language",
    "Bahasa"
  ],
  [
    "Sound: On",
    "Bunyi: Hidup"
  ],
  [
    "Sound: Off",
    "Bunyi: Senyap"
  ],
  [
    "Your payment has been approved. Your appointment is now confirmed. We look forward to seeing you at QMYY BARBER.",
    "Bayaran anda diluluskan dan temu janji anda disahkan. Kami menantikan kedatangan anda di QMYY BARBER."
  ],
  [
    "Your payment has been approved. Your appointment is confirmed. We look forward to seeing you at QMYY BARBER.",
    "Bayaran anda diluluskan. Temu janji anda disahkan. Kami menantikan kedatangan anda di QMYY BARBER."
  ],
  [
    "Your payment could not be verified. Please check the reason below.",
    "Bayaran anda tidak dapat disahkan. Sila semak sebab di bawah."
  ],
  [
    "30 MIN",
    "30 MINIT"
  ],
  [
    "45 MIN",
    "45 MINIT"
  ],
  [
    "Haircut + Wash",
    "Potong Rambut + Cuci"
  ],
  [
    "Haircut + Styling",
    "Potong Rambut + Gaya"
  ]
];
    phrases.push(...[
  [
    "Email campaigns",
    "Kempen e-mel"
  ],
  [
    "Send a promotion, opening-hours update or shop announcement.",
    "Hantar promosi, perubahan waktu operasi atau pengumuman kedai."
  ],
  [
    "Start with a template",
    "Mulakan dengan templat"
  ],
  [
    "Write my own message",
    "Tulis mesej sendiri"
  ],
  [
    "Promotion",
    "Promosi"
  ],
  [
    "Opening-hours update",
    "Perubahan waktu operasi"
  ],
  [
    "Shop announcement",
    "Pengumuman kedai"
  ],
  [
    "Recipient email addresses",
    "Alamat e-mel penerima"
  ],
  [
    "Enter up to 25 addresses, separated by commas or new lines. Each recipient receives a separate email.",
    "Masukkan sehingga 25 alamat, dipisahkan dengan koma atau baris baharu. Setiap penerima menerima e-mel berasingan."
  ],
  [
    "Subject",
    "Subjek"
  ],
  [
    "Message",
    "Mesej"
  ],
  [
    "I confirm these recipients agreed to receive this type of email.",
    "Saya mengesahkan bahawa penerima ini bersetuju menerima e-mel jenis ini."
  ],
  [
    "Preview email",
    "Pratonton e-mel"
  ],
  [
    "Review before sending",
    "Semak sebelum menghantar"
  ],
  [
    "Send email now",
    "Hantar e-mel sekarang"
  ],
  [
    "Edit draft",
    "Edit draf"
  ],
  [
    "Replace the current draft with this template?",
    "Gantikan draf semasa dengan templat ini?"
  ],
  [
    "Enter 1 to 25 valid email addresses.",
    "Masukkan antara 1 hingga 25 alamat e-mel yang sah."
  ],
  [
    "Enter a subject and message.",
    "Masukkan subjek dan mesej."
  ],
  [
    "Your message still has text in brackets. Preview anyway?",
    "Mesej masih ada teks dalam kurungan. Teruskan pratonton?"
  ],
  [
    "Send this email to the listed recipients now?",
    "Hantar e-mel ini kepada penerima yang disenaraikan sekarang?"
  ],
  [
    "Sending email…",
    "Sedang menghantar e-mel…"
  ],
  [
    "Your admin session expired. Sign in again to send.",
    "Sesi admin telah tamat. Log masuk semula untuk menghantar."
  ],
  [
    "Email sending is busy. Check again in a moment.",
    "Penghantaran e-mel sedang berjalan. Semak semula sebentar lagi."
  ],
  [
    "Failed addresses remain in the recipient field.",
    "Alamat yang gagal dihantar masih tertera dalam ruangan penerima."
  ],
  [
    "Delivery status could not be confirmed. Use Send email now again to check the same attempt.",
    "Status penghantaran belum dapat disahkan. Tekan Hantar e-mel sekarang semula untuk menyemak cubaan yang sama."
  ],
  [
    "A special offer from QMYY BARBER",
    "Tawaran istimewa daripada QMYY BARBER"
  ],
  [
    "Updated opening hours at QMYY BARBER",
    "Waktu operasi baharu QMYY BARBER"
  ],
  [
    "An update from QMYY BARBER",
    "Makluman daripada QMYY BARBER"
  ],
  [
    "Hello! We have a new offer at QMYY BARBER.\n\nOffer: [add details]\nValid until: [add date]\n\nSee you at QMYY BARBER!",
    "Hai! QMYY BARBER ada tawaran baharu.\n\nTawaran: [isi butiran]\nSah sehingga: [isi tarikh]\n\nJumpa anda di QMYY BARBER!"
  ],
  [
    "Hello! Our opening hours will change from [add date].\n\nNew hours: [add days and hours]\n\nThank you,\nQMYY BARBER",
    "Hai! Waktu operasi kami akan berubah mulai [isi tarikh].\n\nWaktu baharu: [isi hari dan masa]\n\nTerima kasih,\nQMYY BARBER"
  ],
  [
    "Hello! Here is the latest update from QMYY BARBER.\n\n[Add your announcement]\n\nThank you,\nQMYY BARBER",
    "Hai! Ini makluman terkini daripada QMYY BARBER.\n\n[Isi pengumuman anda]\n\nTerima kasih,\nQMYY BARBER"
  ]
]);
    phrases.push(...[
  [
    "Verify a booking",
    "Semak tempahan"
  ],
  [
    "Scan the customer's receipt QR or look up the booking ID. Check the current status before confirming payment.",
    "Imbas QR resit pelanggan atau cari ID tempahan. Semak status terkini sebelum mengesahkan bayaran."
  ],
  [
    "Scan booking QR",
    "Imbas QR tempahan"
  ],
  [
    "Upload QR image",
    "Muat naik imej QR"
  ],
  [
    "Stop camera",
    "Hentikan kamera"
  ],
  [
    "Find booking",
    "Cari tempahan"
  ],
  [
    "Verify payment & approve",
    "Sahkan bayaran dan luluskan"
  ],
  [
    "Checking booking…",
    "Sedang menyemak tempahan…"
  ],
  [
    "Your admin session expired. Sign in again.",
    "Sesi admin telah tamat. Log masuk semula."
  ],
  [
    "No booking matches this QR or booking ID.",
    "Tiada tempahan yang sepadan dengan QR atau ID ini."
  ],
  [
    "No payment proof was uploaded for this booking.",
    "Bukti bayaran belum dimuat naik untuk tempahan ini."
  ],
  [
    "Unable to check this booking. Please try again.",
    "Tempahan ini tidak dapat disemak. Sila cuba lagi."
  ],
  [
    "Archived",
    "Diarkibkan"
  ],
  [
    "This is not a QMYY BARBER booking QR.",
    "Ini bukan QR tempahan QMYY BARBER."
  ],
  [
    "Camera unavailable. Upload a QR image or enter the booking ID.",
    "Kamera tidak tersedia. Muat naik imej QR atau masukkan ID tempahan."
  ],
  [
    "Hold the QR code in front of the camera.",
    "Halakan kod QR ke arah kamera."
  ],
  [
    "Unable to read the QR image. Try a clear screenshot or enter the booking ID.",
    "Imej QR tidak dapat dibaca. Cuba tangkapan skrin yang jelas atau masukkan ID tempahan."
  ],
  [
    "Choose from bookings",
    "Pilih daripada rekod tempahan"
  ],
  [
    "Search name, email or booking ID",
    "Cari nama, e-mel atau ID tempahan"
  ],
  [
    "Use search to find more booking contacts.",
    "Gunakan carian untuk mencari lebih banyak penerima daripada tempahan."
  ],
  [
    "No matching booking contacts.",
    "Tiada penerima daripada tempahan yang sepadan."
  ],
  [
    "Email customer",
    "E-mel pelanggan"
  ],
  [
    "Only this customer is selected.",
    "Hanya pelanggan ini dipilih."
  ],
  [
    "Download your receipt",
    "Muat turun resit anda"
  ],
  [
    "Your booking receipt includes your order details, payment status and a QR for the barber shop. Download the ZIP to keep both the receipt and your original payment proof.",
    "Resit tempahan mengandungi butiran pesanan, status bayaran dan QR untuk kedai. Muat turun fail ZIP untuk menyimpan resit bersama bukti bayaran asal."
  ],
  [
    "Download booking receipt (PDF)",
    "Muat turun resit tempahan (PDF)"
  ],
  [
    "Download receipt and payment proof (ZIP)",
    "Muat turun resit dan bukti bayaran (ZIP)"
  ],
  [
    "Download original payment proof",
    "Muat turun bukti bayaran asal"
  ],
  [
    "Have you checked the payment proof? Approve this booking?",
    "Sudah semak bukti bayaran? Luluskan tempahan ini?"
  ],
  [
    "Only an active pending booking with payment proof can be approved.",
    "Hanya tempahan aktif yang menunggu semakan dan mempunyai bukti bayaran boleh diluluskan."
  ],
  [
    "This booking changed. Refresh and check the payment proof again.",
    "Tempahan ini telah berubah. Muat semula dan semak bukti bayaran sekali lagi."
  ]
]);
    phrases.push(...[
  [
    "Arrival",
    "Kehadiran"
  ],
  [
    "Arrived",
    "Sudah hadir"
  ],
  [
    "Not checked in",
    "Belum direkod hadir"
  ],
  [
    "Arrivals",
    "Jumlah hadir"
  ],
  [
    "Sales",
    "Jualan"
  ],
  [
    "Sales this month",
    "Jualan bulan ini"
  ],
  [
    "Daily sales this month",
    "Jualan harian bulan ini"
  ],
  [
    "Daily sales chart",
    "Carta jualan harian"
  ],
  [
    "Sales are recorded when a confirmed customer arrives. Dates follow Malaysia time.",
    "Jualan direkod apabila pelanggan dengan tempahan yang disahkan hadir. Tarikh mengikut waktu Malaysia."
  ],
  [
    "Sales could not be loaded.",
    "Jualan tidak dapat dimuatkan."
  ],
  [
    "Confirm arrival",
    "Sahkan kehadiran"
  ],
  [
    "Record this customer's arrival and add the sale?",
    "Rekod kehadiran pelanggan ini dan tambah jualan?"
  ],
  [
    "Arrival recorded. Sale added.",
    "Kehadiran direkod. Jualan ditambah."
  ],
  [
    "Arrival was already recorded.",
    "Kehadiran sudah direkod sebelum ini."
  ],
  [
    "Arrival could not be recorded.",
    "Kehadiran tidak dapat direkod."
  ],
  [
    "Only confirmed, active bookings can be checked in.",
    "Kehadiran hanya boleh direkod untuk tempahan aktif yang disahkan."
  ],
  [
    "Booking amount is invalid.",
    "Jumlah tempahan tidak sah."
  ],
  [
    "Edit customer details",
    "Edit maklumat pelanggan"
  ],
  [
    "Save customer details",
    "Simpan maklumat pelanggan"
  ],
  [
    "Customer details saved.",
    "Maklumat pelanggan disimpan."
  ],
  [
    "Customer details could not be saved.",
    "Maklumat pelanggan tidak dapat disimpan."
  ],
  [
    "Enter a valid name, phone number and email address.",
    "Masukkan nama, nombor telefon dan alamat e-mel yang sah."
  ],
  [
    "Admin PIN",
    "PIN admin"
  ],
  [
    "Enter the nine-digit PIN",
    "Masukkan PIN sembilan digit"
  ],
  [
    "Confirm",
    "Sahkan"
  ],
  [
    "Cancel",
    "Batal"
  ],
  [
    "Action cancelled.",
    "Tindakan dibatalkan."
  ],
  [
    "Incorrect or missing admin PIN.",
    "PIN admin salah atau belum dimasukkan."
  ],
  [
    "Too many incorrect PIN attempts. Try again in five minutes.",
    "Terlalu banyak percubaan PIN salah. Cuba lagi dalam lima minit."
  ],
  [
    "Admin PIN is unavailable.",
    "PIN admin belum tersedia."
  ],
  [
    "Your PDF includes your booking and payment details. After confirmation, download it again to get your arrival QR. The ZIP includes the original proof of payment.",
    "PDF mengandungi butiran tempahan dan bayaran. Selepas tempahan disahkan, muat turun semula untuk mendapatkan QR kehadiran. Fail ZIP mengandungi bukti bayaran asal."
  ]
]);
    phrases.push(...[["Show my arrival QR", "Paparkan QR kehadiran saya"], ["My arrival QR", "QR kehadiran saya"], ["Show this QR to the admin when you arrive.", "Tunjukkan QR ini kepada admin apabila anda tiba."], ["An arrival QR is available for confirmed bookings in the browser used to book.", "QR kehadiran tersedia untuk tempahan yang disahkan dalam pelayar yang digunakan untuk menempah."]]);
    phrases.push(...[
  [
    "One file includes the booking receipt and the customer's payment proof. Download it again after confirmation to get the arrival QR.",
    "Satu fail mengandungi resit tempahan dan bukti bayaran pelanggan. Muat turun semula selepas tempahan disahkan untuk mendapatkan QR kehadiran."
  ],
  [
    "Download PDF",
    "Muat turun PDF"
  ],
  [
    "Download image",
    "Muat turun imej"
  ],
  [
    "Completed sales stay in the sales history after customer records are deleted.",
    "Jualan selesai kekal dalam sejarah jualan walaupun rekod pelanggan dipadam."
  ],
  [
    "Preparing your receipt…",
    "Sedang menyediakan resit anda…"
  ],
  [
    "Unable to download the combined receipt. Try again.",
    "Resit gabungan tidak dapat dimuat turun. Sila cuba lagi."
  ],
  [
    "Receipt exports are busy. Please try again shortly.",
    "Muat turun resit sedang sibuk. Cuba lagi sebentar."
  ]
]);
    phrases.push(...[
  [
    "Reset all data",
    "Reset semua data"
  ],
  [
    "Clear all bookings, customer details, uploaded payment receipts and sales history. A backup is created first.",
    "Kosongkan semua tempahan, butiran pelanggan, resit bayaran dan sejarah jualan. Sandaran dibuat dahulu."
  ],
  [
    "Confirm data reset",
    "Sahkan reset data"
  ],
  [
    "Bookings, customer details, payment receipts and sales will be cleared from the live system.",
    "Tempahan, butiran pelanggan, resit bayaran dan jualan akan dikosongkan daripada sistem aktif."
  ],
  [
    "Type RESET to confirm.",
    "Taip RESET untuk mengesahkan."
  ],
  [
    "Backup failed. Data was kept.",
    "Sandaran gagal. Data asal masih disimpan."
  ],
  [
    "Reset failed. Check your admin session and try again.",
    "Reset gagal. Semak sesi admin dan cuba lagi."
  ],
  [
    "Bookings and sales were cleared. Some receipt files could not be removed. Try reset again.",
    "Tempahan dan jualan telah dikosongkan. Beberapa fail resit gagal dibuang. Cuba reset sekali lagi."
  ],
  [
    "Data reset complete. The backup was saved.",
    "Reset selesai. Sandaran telah disimpan."
  ],
  [
    "There was no data to reset.",
    "Tiada data untuk direset."
  ]
]);
    phrases.push(...[
  [
    "The combined receipt includes the booking QR and your payment proof. The same QR can be used after the booking is approved.",
    "Resit gabungan mengandungi QR tempahan dan bukti bayaran anda. QR yang sama boleh digunakan selepas tempahan diluluskan."
  ],
  [
    "Show my booking QR",
    "Paparkan QR tempahan saya"
  ],
  [
    "My booking QR",
    "QR tempahan saya"
  ],
  [
    "Show this QR to the admin to check your booking.",
    "Tunjukkan QR ini kepada admin untuk menyemak tempahan anda."
  ],
  [
    "Use the browser you booked with to view your QR after submitting payment proof.",
    "Guna pelayar yang sama semasa menempah untuk melihat QR selepas menghantar bukti bayaran."
  ]
]);
    const dictionary = new Map();
    for (const pair of phrases) {
        for (const text of pair) dictionary.set(text.replace(/\s+/g, " "), pair);
    }

    const storedLanguage = () => {
        try {
            return localStorage.getItem("qmyy-language");
        } catch {
            return null;
        }
    };
    let language = storedLanguage() === "ms" ? "ms" : "en";
    document.documentElement.lang = language;

    const patterns = [
        [/^(\d+) recipient\(s\)$/, /^(\d+) penerima$/, count => `${count} recipient(s)`, count => `${count} penerima`],
        [/^(\d+) accepted by the email server · (\d+) failed\.$/, /^(\d+) diterima oleh pelayan e-mel · (\d+) gagal\.$/, (sent, failed) => `${sent} accepted by the email server · ${failed} failed.`, (sent, failed) => `${sent} diterima oleh pelayan e-mel · ${failed} gagal.`],
        [/^✓ (.+) selected$/, /^✓ (.+) dipilih$/, name => `✓ ${name} selected`, name => `✓ ${name} dipilih`],
        [/^(.+) — BOOKED$/, /^(.+) — DITEMPAH$/, time => `${time} — BOOKED`, time => `${time} — DITEMPAH`],
        [/^(.+) is fully booked for this date\.$/, /^Slot (.+) penuh pada tarikh ini\.$/, name => `${name} is fully booked for this date.`, name => `Slot ${name} penuh pada tarikh ini.`],
        [/^(\d+) time slot\(s\) available for (.+)\.$/, /^(\d+) slot masa tersedia untuk (.+)\.$/, (count, name) => `${count} time slot(s) available for ${name}.`, (count, name) => `${count} slot masa tersedia untuk ${name}.`],
        [/^Your booking status is currently (.+)$/, /^Status tempahan anda sekarang ialah (.+)$/, status => `Your booking status is currently ${translate(status)}`, status => `Status tempahan anda sekarang ialah ${translate(status)}`],
        [/^Current booking status: (.+)$/, /^Status tempahan semasa: (.+)$/, status => `Current booking status: ${translate(status)}`, status => `Status tempahan semasa: ${translate(status)}`],
        [/^Archive (\d+) completed booking\?\s*Rekod masih disimpan dalam database dan boleh dipulihkan\.$/, /^Arkibkan (\d+) tempahan selesai\?/, count => `Archive ${count} completed bookings?\n\nRecords are kept and can be restored.`, count => `Arkibkan ${count} tempahan selesai?\n\nRekod disimpan dan boleh dipulihkan.`],
        [/^Pasti mahu DELETE PERMANENTLY booking (.+)\?\s*Data booking dan receipt akan dipadam\.$/, /^Padam tempahan (.+) secara kekal\?/, id => `Permanently delete booking ${id}?\n\nThe booking and receipt will be deleted.`, id => `Padam tempahan ${id} secara kekal?\n\nRekod tempahan dan resit akan dipadam.`],
        [/^Booking berjaya (.+)\.$/, /^Status (.+) berjaya dikemas kini\.$/, status => `Booking status updated to ${translate(status)}.`, status => `Status ${translate(status)} berjaya dikemas kini.`],
        [/^(\d+) booking berjaya di-clear\. Rekod masih disimpan\.$/, /^(\d+) tempahan dikosongkan\. Rekod masih disimpan\.$/, count => `${count} bookings cleared. The records have been kept.`, count => `${count} tempahan dikosongkan. Rekod masih disimpan.`],
    ];

    function translate(text) {
        if (typeof text !== "string") return text;
        const index = language === "ms" ? 1 : 0;
        const key = text.trim().replace(/\s+/g, " ");
        const pair = dictionary.get(key);
        if (pair) return pair[index];
        for (const [english, malay, formatEnglish, formatMalay] of patterns) {
            const match = key.match(english) || key.match(malay);
            if (match) return (index ? formatMalay : formatEnglish)(...match.slice(1));
        }
        return text;
    }

    window.qmyyLanguage = {
        translate,
        get locale() { return language === "ms" ? "ms-MY" : "en-MY"; },
        alert: text => window.alert(translate(text)),
        confirm: text => window.confirm(translate(text)),
        prompt: (text, initialValue) => window.prompt(translate(text), initialValue),
    };

    document.addEventListener("DOMContentLoaded", () => {
        const original = new WeakMap();
        const excluded = "script, style, textarea, [translate=no], .customer-name, .upcoming-name, .pending-main > strong, #customerName, #customer, .logo-text, #reasonBox, .reason, #fileName";
        const attributes = ["placeholder", "title", "alt", "aria-label"];
        const title = document.title.split(" | ");
        const group = document.createElement("div");
        group.className = "qmyy-language";
        group.setAttribute("role", "group");
        group.setAttribute("translate", "no");
        const buttons = ["ms", "en"].map(code => {
            const button = document.createElement("button");
            button.type = "button";
            button.lang = code;
            button.textContent = code === "ms" ? "BM" : "EN";
            button.setAttribute("aria-label", code === "ms" ? "Bahasa Melayu" : "English");
            button.addEventListener("click", () => {
                language = code;
                try { localStorage.setItem("qmyy-language", code); } catch {}
                refresh();
            });
            group.append(button);
            return button;
        });
        document.body.prepend(group);

        function localizeNode(node) {
            if (node.nodeType !== Node.TEXT_NODE || !node.parentElement || node.parentElement.closest(excluded)) return;
            const value = node.data;
            const saved = original.get(node);
            const source = saved?.display === value ? saved.source : value;
            const replacement = translate(source);
            const display = replacement === source ? source :
                source.replace(/\S[\s\S]*\S|\S/, () => replacement);
            original.set(node, { source, display });
            if (display !== value) node.data = display;
        }

        function localizeTree(root) {
            if (root.nodeType === Node.TEXT_NODE) {
                localizeNode(root);
                return;
            }
            if (!(root instanceof Element) || root.closest(excluded)) return;
            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
            while (walker.nextNode()) localizeNode(walker.currentNode);
            for (const element of [root, ...root.querySelectorAll(attributes.map(attr => `[${attr}]`).join(","))]) {
                if (element.closest(excluded)) continue;
                for (const attr of attributes) {
                    if (!element.hasAttribute(attr)) continue;
                    const text = element.getAttribute(attr);
                    const display = translate(text);
                    if (display !== text) element.setAttribute(attr, display);
                }
            }
        }

        function refresh() {
            document.documentElement.lang = language;
            document.title = title.map(translate).join(" | ");
            group.setAttribute("aria-label", translate("Language"));
            buttons.forEach(button => button.setAttribute("aria-pressed", String(button.lang === language)));
            localizeTree(document.body);
        }

        refresh();
        new MutationObserver(changes => {
            for (const change of changes) {
                if (change.type === "characterData") localizeNode(change.target);
                else change.addedNodes.forEach(localizeTree);
            }
        }).observe(document.body, { subtree: true, childList: true, characterData: true });
    });
})();
