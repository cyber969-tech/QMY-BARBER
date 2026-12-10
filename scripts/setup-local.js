"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { randomBytes, randomInt, scryptSync } = require("node:crypto");
const { createCanvas } = require("@napi-rs/canvas");
const dotenv = require("dotenv");

const root = path.join(__dirname, "..");
const configuration = path.join(root, ".env");
const pinFile = path.join(root, ".env.admin-pin.json");
const paymentPreview = path.join(root, "uploads", "payment-qr.png");
const sqlite = require("better-sqlite3/package.json");
const runtime = require("./native/runtime.json");
const bindingDir = path.join(root, "node_modules", "better-sqlite3", "build", "Release");
const binding = path.join(bindingDir, "better_sqlite3.node");
if (!fs.existsSync(binding)) {
    if (sqlite.version !== runtime.version || process.platform !== runtime.platform ||
        process.arch !== runtime.arch || process.versions.modules !== runtime.abi) {
        throw new Error("Pakej ini untuk Windows 64-bit dengan Node.js 24.");
    }
    fs.mkdirSync(bindingDir, { recursive: true });
    fs.copyFileSync(path.join(__dirname, "native", "better_sqlite3.node"), binding, fs.constants.COPYFILE_EXCL);
}
const Database = require("better-sqlite3");
const testDatabase = new Database(":memory:");
testDatabase.close();


if (!fs.existsSync(paymentPreview)) {
    const canvas = createCanvas(580, 580);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#17130e";
    ctx.fillRect(0, 0, 580, 580);
    ctx.fillStyle = "#eed28e";
    ctx.textAlign = "center";
    ctx.font = "bold 38px sans-serif";
    ctx.fillText("QMYY BARBER", 290, 205);
    ctx.font = "bold 30px sans-serif";
    ctx.fillText("SIMULASI BAYARAN", 290, 282);
    ctx.font = "21px sans-serif";
    ctx.fillStyle = "#f7f0e3";
    ctx.fillText("Tiada pindahan wang diperlukan.", 290, 348);
    fs.writeFileSync(paymentPreview, canvas.toBuffer("image/png"), { flag: "wx" });
}

const customPassword = process.env.QMYY_SETUP_PASSWORD;
if (customPassword !== undefined && (!customPassword.trim() || /[\r\n]/.test(customPassword))) {
    throw new Error("Kata laluan mesti diisi dalam satu baris.");
}

function dotenvPassword(password) {
    for (const quote of ["'", String.fromCharCode(96), '"']) {
        const value = quote + password + quote;
        if (!password.includes(quote) && dotenv.parse("PASSWORD=" + value).PASSWORD === password) {
            return value;
        }
    }
    throw new Error("Kata laluan ini tidak dapat disimpan tanpa perubahan dalam fail .env.");
}

console.log("QMYY BARBER — Akaun ujian di PC ini");
if (!fs.existsSync(configuration)) {
    const email = customPassword ? "admin@qmyybarber.com" : "admin@example.test";
    const password = customPassword ?? randomBytes(15).toString("base64url");
    const secret = randomBytes(32).toString("hex");
    fs.writeFileSync(configuration, [
        "PORT=3100", `ADMIN_EMAIL=${email}`, `ADMIN_PASSWORD=${dotenvPassword(password)}`,
        `SESSION_SECRET=${secret}`, "EMAIL_USER=", "EMAIL_APP_PASSWORD=", "TELEGRAM_BOT_TOKEN=",
        "TELEGRAM_ADMIN_CHAT_ID=", "",
    ].join("\n"), { flag: "wx", mode: 0o600 });
    console.log(`E-mel admin: ${email}`);
    if (!customPassword) console.log(`Kata laluan admin: ${password}`);
} else if (customPassword) {
    const existing = fs.readFileSync(configuration, "utf8");
    const settings = dotenv.parse(existing);
    const passwordLine = /^ADMIN_PASSWORD=.*$/m;
    if (!passwordLine.test(existing)) throw new Error("ADMIN_PASSWORD tiada dalam fail .env salinan ujian.");
    fs.writeFileSync(configuration, existing.replace(passwordLine, () => `ADMIN_PASSWORD=${dotenvPassword(customPassword)}`), { mode: 0o600 });
    console.log(`E-mel admin kekal: ${settings.ADMIN_EMAIL}. Kata laluan salinan ujian dikemas kini.`);
}
if (!fs.existsSync(pinFile)) {
    const pin = String(randomInt(100_000_000, 1_000_000_000));
    const salt = randomBytes(16).toString("hex");
    const hash = scryptSync(pin, salt, 32).toString("hex");
    fs.writeFileSync(pinFile, JSON.stringify({ salt, hash }), { flag: "wx", mode: 0o600 });
    console.log(`PIN tindakan admin: ${pin}`);
}
console.log("Simpan butiran akses ujian yang dipaparkan. Kemudian jalankan npm.cmd start.");
