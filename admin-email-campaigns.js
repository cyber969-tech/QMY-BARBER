"use strict";

const MAX_RECIPIENTS = 25;
const EMAIL = /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?)+$/i;
const KEY = /^[0-9a-f-]{36}$/i;
const HOUR = 60 * 60 * 1000;

module.exports = function registerCampaigns(app, requireAdmin, transporter, requireAdminPin) {
    const campaigns = new Map();
    let sending = false;

    app.post("/api/admin/email-campaigns", requireAdmin, requireAdminPin, async (req, res) => {
        if (!req.is("application/json") || req.get("X-QMYY-Campaign") !== "1") {
            return res.status(415).json({ code: "invalid" });
        }

        const { key, recipients, subject, message, confirmed } = req.body ?? {};
        if (typeof key !== "string" || !KEY.test(key) || !Array.isArray(recipients) ||
            recipients.length < 1 || recipients.length > MAX_RECIPIENTS ||
            typeof subject !== "string" || !subject.trim() || subject.length > 120 || /[\r\n]/.test(subject) ||
            typeof message !== "string" || !message.trim() || message.length > 5000 || confirmed !== true ||
            recipients.some(email => typeof email !== "string" || email.length > 254 || !EMAIL.test(email))) {
            return res.status(400).json({ code: "invalid" });
        }

        const addresses = [...new Set(recipients.map(email => email.toLowerCase()))];
        const fingerprint = JSON.stringify([addresses, subject.trim(), message.trim()]);
        for (const [id, campaign] of campaigns) {
            if (campaign.result && Date.now() - campaign.completedAt > HOUR) campaigns.delete(id);
        }

        const previous = campaigns.get(key);
        if (previous) {
            if (previous.fingerprint !== fingerprint || !previous.result) {
                return res.status(409).json({ code: "busy" });
            }
            return res.json(previous.result);
        }
        if (sending || campaigns.size >= 100) {
            return res.status(409).json({ code: "busy" });
        }
        if (!process.env.EMAIL_USER) {
            return res.status(503).json({ code: "unavailable" });
        }

        sending = true;
        const campaign = { fingerprint };
        campaigns.set(key, campaign);
        const sent = [];
        const failed = [];
        try {
            for (const address of addresses) {
                try {
                    const delivery = await transporter.sendMail({
                        from: { name: "QMYY BARBER", address: process.env.EMAIL_USER },
                        to: { address },
                        subject: subject.trim(),
                        text: message.trim(),
                        disableFileAccess: true,
                        disableUrlAccess: true,
                    });
                    if (delivery.accepted?.length) sent.push(address);
                    else failed.push(address);
                } catch {
                    failed.push(address);
                }
            }
            campaign.result = { sent, failed };
            campaign.completedAt = Date.now();
            return res.json(campaign.result);
        } finally {
            sending = false;
        }
    });
};
