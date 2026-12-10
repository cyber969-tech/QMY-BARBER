"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");

const RECEIPT_FILE = /^QB-\d{8}-\d{4}-\d{13}\.[a-z0-9]{1,8}$/i;

module.exports = function registerDataReset(app, { db, uploadsDir, backupsDir, receiptStorage, requireAdmin, requireAdminPin }) {
    const countRows = table => db.prepare(`SELECT COUNT(*) AS count FROM ${table}`);
    const bookings = countRows("bookings");
    const sales = countRows("booking_sales");
    const tokens = countRows("booking_receipt_access");
    async function clearRows() {
        await db.prepare("DELETE FROM booking_receipt_access").run();
        const removedBookings = (await db.prepare("DELETE FROM bookings").run()).changes;
        const removedSales = (await db.prepare("DELETE FROM booking_sales").run()).changes;
        return { removedBookings, removedSales };
    }
    const clear = db.transaction(clearRows);
    const backupAndResetCloud = db.transaction(async () => {
        await db.exec("LOCK TABLE bookings, booking_sales, booking_receipt_access IN SHARE ROW EXCLUSIVE MODE");
        const snapshot = {
            bookings: await db.prepare("SELECT * FROM bookings").all(),
            sales: await db.prepare("SELECT * FROM booking_sales").all(),
            receiptAccess: await db.prepare("SELECT * FROM booking_receipt_access").all(),
        };
        if (Object.values(snapshot).some(rows => rows.length)) {
            await receiptStorage.put(`backups/${randomUUID()}.json`, Buffer.from(JSON.stringify(snapshot)), "application/json");
        }
        // Keep the private objects referenced by the backup.
        return { ...await clearRows(), removedReceipts: 0, cleanupFailures: 0 };
    });

    app.post("/api/admin/reset-data", requireAdmin, requireAdminPin, async (req, res) => {
        res.set("Cache-Control", "private, no-store");
        if (!req.is("application/json") || req.body?.confirmation !== "RESET") {
            return res.status(400).json({ message: "Type RESET to confirm." });
        }
        if (db.isPostgres) {
            try {
                return res.json(await backupAndResetCloud());
            } catch (error) {
                console.error("QMYY cloud reset failed:", error.code || error.name);
                return res.status(500).json({ message: "Backup or reset failed. Data reset was not confirmed." });
            }
        }

        const receipts = fs.readdirSync(uploadsDir, { withFileTypes: true })
            .filter(entry => entry.isFile() && RECEIPT_FILE.test(entry.name))
            .map(entry => entry.name);
        if (!(await bookings.get()).count && !(await sales.get()).count && !(await tokens.get()).count && !receipts.length) {
            return res.json({ removedBookings: 0, removedSales: 0, removedReceipts: 0, cleanupFailures: 0 });
        }

        let backup;
        try {
            // Make a private, consistent DB snapshot and copy payment proof before deleting anything.
            fs.mkdirSync(backupsDir, { recursive: true });
            const stamp = new Date().toISOString().replace(/[:.]/g, "-");
            backup = fs.mkdtempSync(path.join(backupsDir, `qmyy-${stamp}-`));
            await db.prepare("VACUUM INTO ?").run(path.join(backup, "qmyy-barber.db"));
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

        const result = await clear.immediate();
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
