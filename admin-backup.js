"use strict";

const writeExcel = require("write-excel-file/node");

const bookings = [
    ["booking_id", "Booking ID", 22], ["full_name", "Customer", 32],
    ["phone", "Phone", 23], ["email", "Email", 38],
    ["booking_date", "Booking date", 18], ["booking_time", "Time", 16],
    ["barber", "Barber", 22], ["service", "Service", 32],
    ["amount", "Price (RM)", 16], ["status", "Status", 18],
    ["archived", "Archived", 14], ["rejection_reason", "Rejection reason", 42],
    ["receipt_filename", "Receipt filename", 44], ["receipt_uploaded_at", "Receipt uploaded", 30],
    ["created_at", "Created", 30], ["updated_at", "Updated", 30]
];
const sales = [
    ["booking_id", "Booking ID", 22], ["service", "Service", 32],
    ["amount_cents", "Sale (RM)", 16], ["checked_in_at", "Check-in (UTC)", 30]
];

function sheet(fields, records) {
    const header = fields.map(([, value]) => ({
        value, fontWeight: "bold", backgroundColor: "#212121", color: "#F5D592"
    }));
    return [header, ...records.map(row => fields.map(([key]) => {
        const value = row[key];
        if (key === "archived") return { value: value ? "Yes" : "No" };
        if (value == null) return null;
        if (key === "amount" || key === "amount_cents") {
            return { type: Number, value: Number(value) / (key === "amount" ? 1 : 100), format: "#,##0.00" };
        }
        // Keep phone prefixes and formula-like customer input as literal text.
        return { type: String, value: String(value) };
    }))];
}

module.exports = function registerBackup(app, db, requireAdmin, requirePin) {
    const read = db.transaction(async () => [
        await db.prepare("SELECT " + bookings.map(([key]) => key).join(", ") + " FROM bookings ORDER BY id").all(),
        await db.prepare("SELECT booking_id, service, amount_cents, checked_in_at FROM booking_sales ORDER BY checked_in_at").all()
    ]);
    app.post("/api/admin/backup", requireAdmin, requirePin, async (_req, res) => {
        res.set("Cache-Control", "private, no-store");
        const [customers, ledger] = await read();
        const file = await writeExcel([sheet(bookings, customers), sheet(sales, ledger)], {
            buffer: true, sheets: ["Bookings", "Sales"], stickyRowsCount: 1,
            columns: [bookings, sales].map(fields => fields.map(([, , width]) => ({ width })))
        });
        res.attachment("QMYY-backup.xlsx").send(file);
    });
};
