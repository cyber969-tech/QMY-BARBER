"use strict";

const fs = require("node:fs");
const { randomBytes, scryptSync, timingSafeEqual } = require("node:crypto");

module.exports = function createAdminPinGuard(configPath) {
    const envPin = process.env.ADMIN_PIN;
    let config;
    if (envPin !== undefined) {
        if (!/^\d{9}$/.test(envPin)) throw new Error("ADMIN_PIN must contain exactly nine digits.");
        const salt = randomBytes(16).toString("hex");
        config = { salt, hash: scryptSync(envPin, salt, 32).toString("hex") };
    } else {
        config = fs.existsSync(configPath) ? JSON.parse(fs.readFileSync(configPath, "utf8")) : null;
    }
    const configured = config && /^[\da-f]{32}$/.test(config.salt) && /^[\da-f]{64}$/.test(config.hash);
    const target = configured ? Buffer.from(config.hash, "hex") : null;
    let failures = 0;
    let resetAt = 0;

    return function requireAdminPin(req, res, next) {
        if (!target) return res.status(503).json({ message: "Admin PIN is unavailable." });
        if (Date.now() >= resetAt) {
            resetAt = Date.now() + 5 * 60 * 1000;
            failures = 0;
        }
        if (failures >= 5) {
            res.set("Retry-After", String(Math.ceil((resetAt - Date.now()) / 1000)));
            return res.status(429).json({ message: "Too many incorrect PIN attempts. Try again in five minutes." });
        }

        const pin = req.get("X-QMYY-PIN") || "";
        if (!/^\d{9}$/.test(pin) || !timingSafeEqual(scryptSync(pin, config.salt, 32), target)) {
            if (pin) failures++;
            return res.status(403).json({ message: "Incorrect or missing admin PIN." });
        }
        failures = 0;
        return next();
    };
};
