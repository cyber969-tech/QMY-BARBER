const Database = require("better-sqlite3");
const fs = require("node:fs");
const path = require("node:path");

const dataDir = process.env.QMYY_DATA_DIR;
if (dataDir) fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(dataDir ? path.join(dataDir, "qmyy-barber.db") : "qmyy-barber.db");

// Aktifkan foreign keys
db.pragma("foreign_keys = ON");

// =====================================================
// CREATE BOOKINGS TABLE
// =====================================================

db.prepare(`
    CREATE TABLE IF NOT EXISTS bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,

        booking_id TEXT UNIQUE NOT NULL,

        full_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT NOT NULL,

        service TEXT NOT NULL,
        barber TEXT NOT NULL,

        booking_date TEXT NOT NULL,
        booking_time TEXT NOT NULL,

        amount REAL NOT NULL,

        receipt TEXT,

        receipt_filename TEXT,
        receipt_path TEXT,
        receipt_uploaded_at TEXT,

        status TEXT NOT NULL DEFAULT 'PENDING',

        rejection_reason TEXT,

        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
`).run();


// =====================================================
// DATABASE MIGRATION
// Tambah column yang mungkin belum ada
// =====================================================

const columns = db
    .prepare(`
        PRAGMA table_info(bookings)
    `)
    .all()
    .map(column => column.name);


// receipt_filename
if (!columns.includes("receipt_filename")) {
    db.prepare(`
        ALTER TABLE bookings
        ADD COLUMN receipt_filename TEXT
    `).run();

    console.log(
        "Database: receipt_filename column added."
    );
}


// receipt_path
if (!columns.includes("receipt_path")) {
    db.prepare(`
        ALTER TABLE bookings
        ADD COLUMN receipt_path TEXT
    `).run();

    console.log(
        "Database: receipt_path column added."
    );
}


// receipt_uploaded_at
if (!columns.includes("receipt_uploaded_at")) {
    db.prepare(`
        ALTER TABLE bookings
        ADD COLUMN receipt_uploaded_at TEXT
    `).run();

    console.log(
        "Database: receipt_uploaded_at column added."
    );
}


console.log(
    "QMYY BARBER database connected."
);


module.exports = db;
