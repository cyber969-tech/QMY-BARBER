"use strict";

const { createHash, randomBytes } = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const { PDFDocument, StandardFonts, rgb } = require("pdf-lib");
const QRCode = require("qrcode");
const { zipSync } = require("fflate");
const { combineReceipt, ReceiptProofError } = require("./combined-receipt");

const COOKIE = "qmyy_receipt";
const BOOKING_ID = /^[A-Za-z0-9-]{1,50}$/;
const QR = /^QMYY1:[a-f0-9]{32}$/;
const ACCESS = /^[a-f0-9]{64}$/;
const RECEIPT_MAX_BYTES = 5 * 1024 * 1024;
const COOKIE_LIFETIME = 30 * 24 * 60 * 60 * 1000;

const receiptCopy = {
    en: {
        heading: "Booking receipt", fields: ["Booking ID", "Customer", "Service", "Barber",
            "Date", "Time", "Total", "Payment proof received", "Booking status"],
        states: { PENDING: "Pending review", APPROVED: "Confirmed", REJECTED: "Rejected", CANCELLED: "Cancelled" },
        notes: { PENDING: "Your payment proof was received and is awaiting review.",
            APPROVED: "The shop has verified your booking. Show this QR at arrival." },
        scan: "Show this QR to the admin to record your arrival.",
        pendingScan: "Scan this QR to check booking status. Arrival requires approval.",
        footer: "QMYY BARBER  /  APPOINTMENT DETAILS",
    },
    ms: {
        heading: "Resit tempahan", fields: ["ID tempahan", "Pelanggan", "Servis", "Barber",
            "Tarikh", "Masa", "Jumlah", "Bukti bayaran diterima", "Status tempahan"],
        states: { PENDING: "Menunggu semakan", APPROVED: "Disahkan", REJECTED: "Ditolak", CANCELLED: "Dibatalkan" },
        notes: { PENDING: "Bukti bayaran telah diterima dan sedang menunggu semakan.",
            APPROVED: "Kedai telah mengesahkan tempahan anda. Tunjukkan QR ini semasa tiba." },
        scan: "Tunjukkan QR ini kepada admin untuk merekodkan kehadiran anda.",
        pendingScan: "Imbas QR ini untuk semak status. Kehadiran perlu kelulusan.",
        footer: "QMYY BARBER  /  BUTIRAN TEMU JANJI",
    },
};

const serviceMalay = {
    Haircut: "Potong rambut",
    "Haircut + Wash": "Potong rambut + cuci",
    "Haircut + Styling": "Potong rambut + gaya",
};
const hashAccess = token => createHash("sha256").update(token).digest("hex");
const receiptPath = id => `/api/bookings/${encodeURIComponent(id)}/receipt-download`;

module.exports = function registerBookingReceipts(app, { db, uploadsDir, requireAdmin, checkedInAt }) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS booking_receipt_access (
            booking_id TEXT PRIMARY KEY REFERENCES bookings(booking_id) ON DELETE CASCADE,
            access_hash TEXT NOT NULL,
            scan_token TEXT NOT NULL UNIQUE
        )
    `);

    const insertAccess = db.prepare(`
        INSERT INTO booking_receipt_access (booking_id, access_hash, scan_token)
        VALUES (?, ?, ?)
        ON CONFLICT(booking_id) DO NOTHING
    `);
    const findAccess = db.prepare("SELECT * FROM booking_receipt_access WHERE booking_id = ?");
    const findBooking = db.prepare("SELECT * FROM bookings WHERE booking_id = ?");
    const findByScan = db.prepare(`
        SELECT bookings.* FROM booking_receipt_access
        JOIN bookings USING (booking_id)
        WHERE scan_token = ?
    `);

    function createAccess(id) {
        const token = randomBytes(32).toString("hex");
        insertAccess.run(id, hashAccess(token), randomBytes(16).toString("hex"));
        return token;
    }

    function setAccessCookie(req, res, id, token) {
        res.cookie(COOKIE, token, {
            httpOnly: true, sameSite: "lax", secure: req.secure,
            maxAge: COOKIE_LIFETIME, path: receiptPath(id),
        });
    }

    function authorized(req, id) {
        if (req.session?.isAdmin === true) return true;
        const cookie = (req.get("Cookie") || "").split(/;\s*/).find(value => value.startsWith(`${COOKIE}=`));
        const token = cookie?.slice(COOKIE.length + 1);
        return Boolean(token && ACCESS.test(token) && findAccess.get(id)?.access_hash === hashAccess(token));
    }

    async function loadReceiptFile(booking, includeBytes) {
        const stored = String(booking.receipt_path || booking.receipt || "").replace(/\\/g, "/").replace(/^uploads\//, "/uploads/");
        if (!stored.startsWith("/uploads/")) return null;
        const filename = stored.slice("/uploads/".length);
        if (!filename || filename !== path.basename(filename) || !/^[\w.-]+$/.test(filename)) return null;
        try {
            const absolute = path.join(uploadsDir, filename);
            const stat = await fs.lstat(absolute);
            if (!stat.isFile() || stat.size > RECEIPT_MAX_BYTES) return null;
            return { filename, ...(includeBytes ? { bytes: await fs.readFile(absolute) } : {}) };
        } catch (error) {
            if (error.code === "ENOENT") return null;
            throw error;
        }
    }

    const scannerFile = require.resolve("jsqr");
    app.get("/qmyy-jsqr.js", (_req, res) => {
        res.sendFile(path.basename(scannerFile), { root: path.dirname(scannerFile) });
    });

    let activeReceiptExports = 0;
    app.get("/api/bookings/:bookingId/receipt-download", async (req, res) => {
        res.set("Cache-Control", "private, no-store");
        const { bookingId } = req.params;
        if (!BOOKING_ID.test(bookingId) || !authorized(req, bookingId)) return res.sendStatus(404);
        const booking = findBooking.get(bookingId);
        if (!booking) return res.sendStatus(404);

        const { format, lang } = req.query;
        if (format && !["pdf", "image", "zip", "proof", "qr"].includes(format)) return res.sendStatus(400);
        const proof = await loadReceiptFile(booking, ["pdf", "image", "zip", "proof"].includes(format));
        if (!format) return res.json({ available: Boolean(proof) });
        if (!proof) return res.sendStatus(404);
        if (format === "proof") {
            return res.attachment(proof.filename).type("application/octet-stream").send(proof.bytes);
        }

        const canShowQr = !booking.archived && ["PENDING", "APPROVED"].includes(booking.status);
        let scan = null;
        if (canShowQr) {
            if (!findAccess.get(bookingId)) createAccess(bookingId);
            scan = `QMYY1:${findAccess.get(bookingId).scan_token}`;
        }
        if (format === "qr") {
            if (!scan) return res.sendStatus(404);
            return res.type("image/png").send(await QRCode.toBuffer(scan, { width: 384, margin: 4, errorCorrectionLevel: "M" }));
        }
        const language = lang === "ms" ? "ms" : "en";
        const pdf = Buffer.from(await createReceiptPdf(booking, scan, language));
        if (format === "pdf" || format === "image") {
            if (activeReceiptExports >= 2) {
                res.set("Retry-After", "3");
                return res.status(503).json({ message: "Receipt exports are busy. Please try again shortly." });
            }
            activeReceiptExports++;
            try {
                const combined = await combineReceipt(pdf, proof.bytes, format, language);
                const isPdf = format === "pdf";
                return res.attachment(`QMYY-${bookingId}.${isPdf ? "pdf" : "png"}`)
                    .type(isPdf ? "application/pdf" : "image/png").send(combined);
            } catch (error) {
                if (!(error instanceof ReceiptProofError)) throw error;
                return res.status(422).json({
                    message: language === "ms"
                        ? "Bukti bayaran tidak dapat dipaparkan. Hubungi admin untuk menyemak fail asal."
                        : "The payment proof could not be rendered. Contact the admin to check the original file.",
                });
            } finally {
                activeReceiptExports--;
            }
        }
        const zip = zipSync({
            [`QMYY-${bookingId}.pdf`]: pdf,
            [`payment-proof-${proof.filename}`]: proof.bytes,
        }, { level: 0 });
        return res.attachment(`QMYY-${bookingId}.zip`).type("application/zip").send(Buffer.from(zip));
    });

    app.post("/api/bookings/qr-status", (req, res) => {
        res.set("Cache-Control", "private, no-store");
        const { qr } = req.body ?? {};
        const booking = typeof qr === "string" && QR.test(qr)
            ? findByScan.get(qr.slice("QMYY1:".length))
            : null;
        if (!booking) return res.sendStatus(404);
        return res.json({
            id: booking.booking_id, status: booking.status,
            arrived: Boolean(checkedInAt(booking.booking_id)),
        });
    });

    app.post("/api/admin/verify-booking", requireAdmin, async (req, res) => {
        res.set("Cache-Control", "private, no-store");
        const { bookingId, qr } = req.body ?? {};
        const booking = typeof qr === "string" && QR.test(qr)
            ? findByScan.get(qr.slice("QMYY1:".length))
            : typeof bookingId === "string" && BOOKING_ID.test(bookingId)
                ? findBooking.get(bookingId)
                : null;
        if (!booking) return res.status(404).json({ found: false });
        const proof = await loadReceiptFile(booking, false);
        return res.json({
            found: true, id: booking.booking_id, customer: booking.full_name,
            service: booking.service, barber: booking.barber, date: booking.booking_date,
            time: booking.booking_time, status: booking.status, archived: Boolean(booking.archived),
            receiptPath: proof ? `/uploads/${proof.filename}` : null,
            checkedInAt: checkedInAt(booking.booking_id),
        });
    });

    return { createAccess, setAccessCookie, hasProof: async booking => Boolean(await loadReceiptFile(booking, false)) };
};

async function createReceiptPdf(booking, scan, language) {
    const copy = receiptCopy[language];
    const doc = await PDFDocument.create();
    const page = doc.addPage([595, 842]);
    const regular = await doc.embedFont(StandardFonts.Helvetica);
    const bold = await doc.embedFont(StandardFonts.HelveticaBold);
    const dark = rgb(.10, .08, .06);
    const gold = rgb(.75, .54, .25);
    const soft = rgb(.35, .29, .21);
    const printable = (value, font) => [...String(value ?? "-")].map(char => {
        try { font.encodeText(char); return char; } catch { return "?"; }
    }).join("").replace(/\s+/g, " ");
    function line(value, x, y, { font = regular, size = 12, color = dark, maxWidth = 475 } = {}) {
        let text = printable(value, font);
        if (font.widthOfTextAtSize(text, size) > maxWidth) {
            while (text.length && font.widthOfTextAtSize(text + "...", size) > maxWidth) text = text.slice(0, -1);
            text += "...";
        }
        page.drawText(text, { x, y, font, size, color });
    }

    doc.setTitle(`${copy.heading} - ${booking.booking_id}`);
    doc.setAuthor("QMYY BARBER");
    page.drawRectangle({ x: 0, y: 701, width: 595, height: 141, color: dark });
    page.drawRectangle({ x: 0, y: 698, width: 595, height: 3, color: gold });
    line("QMYY BARBER", 48, 784, { font: bold, size: 13, color: rgb(.95, .77, .44) });
    line(copy.heading, 48, 735, { font: bold, size: 33, color: rgb(1, 1, 1) });

    const status = String(booking.status).toUpperCase();
    const receiptTime = booking.receipt_uploaded_at
        ? new Date(`${booking.receipt_uploaded_at.replace(" ", "T").replace(/Z$/, "")}Z`)
        : null;
    const receiptTimeText = receiptTime && !Number.isNaN(receiptTime.getTime())
        ? new Intl.DateTimeFormat(language === "ms" ? "ms-MY" : "en-MY", {
            dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kuala_Lumpur",
        }).format(receiptTime)
        : "-";
    const values = [
        booking.booking_id, booking.full_name,
        (language === "ms" && serviceMalay[booking.service]) || booking.service,
        booking.barber, booking.booking_date, booking.booking_time,
        `RM ${Number(booking.amount || 0).toFixed(2)}`, receiptTimeText,
        copy.states[status] || status,
    ];
    values.forEach((value, i) => {
        const y = 655 - 30 * i;
        line(copy.fields[i], 48, y, { color: soft, maxWidth: 166 });
        line(value, 225, y, { font: bold, maxWidth: 320 });
        page.drawLine({ start: { x: 48, y: y - 9 }, end: { x: 547, y: y - 9 },
            thickness: .5, color: rgb(.89, .85, .80) });
    });

    if (copy.notes[status]) line(copy.notes[status], 48, 371, { color: soft, size: 11 });
    if (scan) {
        const qr = await doc.embedPng(await QRCode.toBuffer(scan, { width: 384, margin: 4, errorCorrectionLevel: "M" }));
        page.drawImage(qr, { x: 211, y: 162, width: 173, height: 173 });
        line(status === "PENDING" ? copy.pendingScan : copy.scan, 48, 126, { color: soft, size: 11 });
    }
    line(copy.footer, 48, 55, { color: soft, font: bold, size: 9 });
    return doc.save();
}
