"use strict";

module.exports = async function barberDays(app, db, requireAdmin, requirePin) {
    const barbers = ["Danish Barber", "Najib Barber", "Aiman Barber"];
    function validDate(date) {
        return typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)
            && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date;
    }
    const valid = (barber, date) => barbers.includes(barber) && validDate(date);
    await db.exec(`CREATE TABLE IF NOT EXISTS barber_days_off (
        day TEXT NOT NULL, barber TEXT NOT NULL, PRIMARY KEY(day, barber)
    )`);
    const find = db.prepare("SELECT barber FROM barber_days_off WHERE day = ? AND barber = ?");
    const isOff = async (barber, date) => Boolean(await find.get(date, barber));
    app.get("/api/barber-days", async (req, res) => {
        const { date } = req.query;
        if (!validDate(date)) return res.status(400).json({ message: "Invalid date." });
        const rows = await db.prepare("SELECT barber FROM barber_days_off WHERE day = ?").all(date);
        res.set("Cache-Control", "no-store").json({ off: rows.map(row => row.barber) });
    });
    app.get("/api/admin/barber-days", requireAdmin, async (req, res) => {
        const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Kuala_Lumpur" });
        const days = await db.prepare(`SELECT d.day, d.barber, COUNT(b.booking_id) AS active
            FROM barber_days_off d LEFT JOIN bookings b ON b.barber = d.barber
            AND b.booking_date = d.day AND b.status IN ('PENDING','APPROVED')
            AND COALESCE(b.archived, 0) = 0 WHERE d.day >= ?
            GROUP BY d.day, d.barber ORDER BY d.day, d.barber`).all(today);
        res.set("Cache-Control", "no-store").json({ today, barbers, days });
    });
    const save = db.transaction(async (barber, date, off) => {
        const sql = off
            ? "INSERT INTO barber_days_off (day, barber) VALUES (?, ?) ON CONFLICT DO NOTHING"
            : "DELETE FROM barber_days_off WHERE day = ? AND barber = ?";
        await db.prepare(sql).run(date, barber);
    });
    app.put("/api/admin/barber-days", requireAdmin, requirePin, async (req, res) => {
        const { barber, date, off } = req.body || {};
        if (!valid(barber, date) || typeof off !== "boolean") {
            return res.status(400).json({ message: "Invalid barber or date." });
        }
        await save(barber, date, off);
        res.json({ success: true });
    });
    return { valid, isOff };
};
