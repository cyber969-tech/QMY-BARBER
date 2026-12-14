const nodemailer = require("nodemailer");

module.exports = function createEmailTransport(env = process.env) {
    const apiKey = env.BREVO_API_KEY?.trim();
    const senderEmail = (apiKey ? env.BREVO_SENDER_EMAIL : env.EMAIL_USER)?.trim();
    const sender = { name: "QMYY BARBER", address: senderEmail };
    const smtp = apiKey ? null : nodemailer.createTransport({
        service: "gmail",
        auth: { user: senderEmail, pass: env.EMAIL_APP_PASSWORD },
        disableFileAccess: true,
        disableUrlAccess: true,
    });
    const configured = Boolean(senderEmail && (apiKey || env.EMAIL_APP_PASSWORD));

    return {
        configured,
        testRecipient: env.EMAIL_USER?.trim() || senderEmail,
        async sendMail({ to, subject, html, text }) {
            if (!configured) {
                throw new Error(apiKey
                    ? "Tetapkan BREVO_SENDER_EMAIL untuk hantar e-mel."
                    : "Tetapkan BREVO_API_KEY dan BREVO_SENDER_EMAIL, atau kelayakan Gmail SMTP.");
            }
            if (smtp) return smtp.sendMail({ from: sender, to, subject, html, text });

            const recipient = typeof to === "string" ? to : to.address;
            const response = await fetch("https://api.brevo.com/v3/smtp/email", {
                method: "POST",
                headers: { "api-key": apiKey, "Content-Type": "application/json" },
                body: JSON.stringify({
                    sender: { name: sender.name, email: sender.address },
                    to: [{ email: recipient }],
                    subject,
                    htmlContent: html,
                    textContent: text,
                }),
                signal: AbortSignal.timeout(10000),
            });
            if (!response.ok) {
                await response.body?.cancel();
                throw new Error(`Brevo menolak penghantaran (HTTP ${response.status}).`);
            }
            const { messageId } = await response.json();
            return { messageId, accepted: [recipient] };
        },
    };
};
