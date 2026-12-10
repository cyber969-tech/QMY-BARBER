"use strict";

const fs = require("node:fs");
const path = require("node:path");

const RECEIPT_FILE = /^QB-\d{8}-\d{4}-\d{13}\.[a-z0-9]{1,8}$/i;

module.exports = function registerDataReset(app, { db, uploadsDir, backupsDir, requireAdmin, requireAdminPin }) {
    const countRows = table => db.prepare(`SELECT COUNT(*) FROM ${table}`).pluck();
    const bookings = countRows("bookings");
    const sales = countRows("booking_sales");
    const tokens = countRows("booking_receipt_access");
    const clear = db.transaction(() => {
        db.prepare("DELETE FROM booking_receipt_access").run();
        const removedBookings = db.prepare("DELETE FROM bookings").run().changes;
        const removedSales = db.prepare("DELETE FROM booking_sales").run().changes;
        return { removedBookings, removedSales };
    });

    app.post("/api/admin/reset-data", requireAdmin, requireAdminPin, (req, res) => {
        res.set("Cache-Control", "private, no-store");
        if (!req.is("application/json") || req.body?.confirmation !== "RESET") {
            return res.status(400).json({ message: "Type RESET to confirm." });
        }

        const receipts = fs.readdirSync(uploadsDir, { withFileTypes: true })
            .filter(entry => entry.isFile() && RECEIPT_FILE.test(entry.name))
            .map(entry => entry.name);
        if (!bookings.get() && !sales.get() && !tokens.get() && !receipts.length) {
            return res.json({ removedBookings: 0, removedSales: 0, removedReceipts: 0, cleanupFailures: 0 });
        }

        let backup;
        try {
            // Make a private, consistent DB snapshot and copy payment proof before deleting anything.
            fs.mkdirSync(backupsDir, { recursive: true });
            const stamp = new Date().toISOString().replace(/[:.]/g, "-");
            backup = fs.mkdtempSync(path.join(backupsDir, `qmyy-${stamp}-`));
            db.prepare("VACUUM INTO ?").run(path.join(backup, "qmyy-barber.db"));
            if (receipts.length) {
                const proofBackup = path.join(backup, "receipts");
                fs.mkdirSync(proofBackup);
                for (const filename of receipts) {
                    fs.copyFileSync(path.join(uploadsDir, filename), path.join(proofBackup, filename), fs.constants.COPYFILE_EXCL);
                }
            }
        } catch (error) {
            console.error("QMYY reset backup failed:", error.code || error.name);
            return res.status(500).json({ message: "Backup failed. Data was kept." });
        }

        const result = clear.immediate();
        let cleanupFailures = 0;
        for (const filename of receipts) {
            try {
                fs.unlinkSync(path.join(uploadsDir, filename));
            } catch (error) {
                if (error.code !== "ENOENT") cleanupFailures++;
            }
        }
        return res.json({
            ...result,
            removedReceipts: receipts.length - cleanupFailures,
            cleanupFailures,
        });
    });
};
