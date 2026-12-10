"use strict";

const CONTACT_EMAIL = /^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/;
const PHONE = /^[+0-9() -]{7,32}$/;

module.exports = async function registerAdminSales(app, { db, requireAdmin, requireAdminPin }) {
    await db.prepare(`
        CREATE TABLE IF NOT EXISTS booking_sales (
            booking_id TEXT PRIMARY KEY,
            service TEXT NOT NULL,
            amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
            checked_in_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    `).run();
    const findBooking = db.prepare("SELECT * FROM bookings WHERE booking_id = ?");
    const findSale = db.prepare("SELECT checked_in_at FROM booking_sales WHERE booking_id = ?");
    const insertSale = db.prepare("INSERT INTO booking_sales (booking_id, service, amount_cents) VALUES (?, ?, ?)");
    const updateContact = db.prepare("UPDATE bookings SET full_name = ?, email = ?, phone = ?, updated_at = CURRENT_TIMESTAMP WHERE booking_id = ?");
    const allSales = db.prepare("SELECT COALESCE(SUM(amount_cents), 0) AS total FROM booking_sales");
    const services = db.prepare("SELECT service, SUM(amount_cents) AS amount_cents FROM booking_sales GROUP BY service ORDER BY amount_cents DESC");
    const daily = db.prepare(db.isPostgres ? `
        WITH dates AS (
            SELECT (now() AT TIME ZONE 'Asia/Kuala_Lumpur')::date AS today
        ), days AS (
            SELECT generate_series(date_trunc('month', today), today, interval '1 day')::date AS day FROM dates
        ), totals AS (
            SELECT (checked_in_at::timestamp + interval '8 hours')::date AS day,
                   SUM(amount_cents) AS amount_cents, COUNT(*) AS visits
            FROM booking_sales
            GROUP BY 1
        )
        SELECT days.day::text AS day, COALESCE(amount_cents, 0) AS amount_cents, COALESCE(visits, 0) AS visits
        FROM days LEFT JOIN totals USING (day)
        ORDER BY days.day DESC
    ` : `
        WITH RECURSIVE days(day) AS (
            SELECT date('now', '+8 hours', 'start of month')
            UNION ALL
            SELECT date(day, '+1 day') FROM days WHERE day < date('now', '+8 hours')
        ),
        totals AS (
            SELECT date(checked_in_at, '+8 hours') AS day, SUM(amount_cents) AS amount_cents, COUNT(*) AS visits
            FROM booking_sales
            WHERE checked_in_at >= datetime('now', '+8 hours', 'start of month', '-8 hours')
            GROUP BY day
        )
        SELECT days.day AS day, COALESCE(amount_cents, 0) AS amount_cents, COALESCE(visits, 0) AS visits
        FROM days LEFT JOIN totals USING (day)
        ORDER BY days.day DESC
    `);

    const checkIn = db.transaction(async id => {
        const prior = await findSale.get(id);
        const booking = await findBooking.get(id);
        if (!booking) return { code: 404, message: "Booking not found." };
        if (prior) return { already: true, checkedInAt: prior.checked_in_at };
        if (booking.status !== "APPROVED" || booking.archived) {
            return { code: 409, message: "Only confirmed, active bookings can be checked in." };
        }
        const cents = Math.round(Number(booking.amount) * 100);
        if (!Number.isSafeInteger(cents) || cents < 0) return { code: 409, message: "Booking amount is invalid." };
        await insertSale.run(id, booking.service, cents);
        return { already: false, checkedInAt: (await findSale.get(id)).checked_in_at };
    });

    app.get("/api/admin/sales", requireAdmin, async (_req, res) => {
        res.set("Cache-Control", "private, no-store");
        const days = await daily.all();
        res.json({
            totalCents: (await allSales.get()).total,
            monthCents: days.reduce((sum, day) => sum + day.amount_cents, 0),
            days,
            services: await services.all(),
        });
    });

    app.post("/api/admin/bookings/:bookingId/check-in", requireAdmin, async (req, res) => {
        if (!req.is("application/json")) return res.status(415).json({ message: "Invalid request." });
        const result = await checkIn.immediate(req.params.bookingId);
        if (result.code) return res.status(result.code).json({ message: result.message });
        return res.json(result);
    });

    app.patch("/api/admin/bookings/:bookingId/customer", requireAdmin, requireAdminPin, async (req, res) => {
        const { name, phone, email } = req.body ?? {};
        if (typeof name !== "string" || !name.trim() || name.length > 120 ||
            typeof phone !== "string" || !PHONE.test(phone.trim()) ||
            typeof email !== "string" || email.length > 254 || !CONTACT_EMAIL.test(email.trim())) {
            return res.status(400).json({ message: "Enter a valid name, phone number and email address." });
        }
        if (!(await updateContact.run(name.trim(), email.trim(), phone.trim(), req.params.bookingId)).changes) {
            return res.status(404).json({ message: "Booking not found." });
        }
        return res.json({ success: true });
    });

    return { checkedInAt: async id => (await findSale.get(id))?.checked_in_at ?? null };
};
