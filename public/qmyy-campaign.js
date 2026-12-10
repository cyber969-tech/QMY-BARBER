(() => {
    "use strict";

    const byId = id => document.getElementById(id);
    const form = byId("emailCampaignForm");
    const recipients = byId("campaignRecipients");
    const subject = byId("campaignSubject");
    const message = byId("campaignMessage");
    const consent = byId("campaignConsent");
    const preview = byId("campaignPreview");
    const send = byId("campaignSend");
    const edit = byId("campaignEdit");
    const status = byId("campaignStatus");
    const email = /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?)+$/i;
    let draft;
    let inFlight = false;

const search = byId("campaignContactSearch");
    const contactList = byId("campaignContacts");
    const contactHint = byId("campaignContactHint");
    const currentAddresses = () => [...new Set(recipients.value.trim().toLowerCase().split(/[\s,;]+/).filter(Boolean))];

    function setRecipients(addresses) {
        recipients.value = addresses.join("\n");
        consent.checked = false;
        recipients.dispatchEvent(new Event("input", { bubbles: true }));
    }

    function renderContacts() {
        const query = search.value.trim().toLowerCase();
        const contacts = new Map();
        for (const booking of allBookings) {
            const address = String(booking.email || "").trim().toLowerCase();
            if (!email.test(address)) continue;
            const name = String(booking.full_name || "").trim();
            const matches = `${name} ${address} ${booking.booking_id || ""}`.toLowerCase().includes(query);
            if (matches && !contacts.has(address)) contacts.set(address, name);
        }
        const chosen = new Set(currentAddresses());
        const entries = [...contacts.entries()].sort((a, b) => {
            return Number(chosen.has(b[0])) - Number(chosen.has(a[0])) || a[1].localeCompare(b[1]);
        });
        contactList.replaceChildren();
        contactHint.textContent = entries.length
            ? entries.length > 12 ? "Use search to find more booking contacts." : ""
            : "No matching booking contacts.";
        for (const [address, name] of entries.slice(0, 12)) {
            const row = document.createElement("li");
            const label = document.createElement("label");
            const box = document.createElement("input");
            box.type = "checkbox";
            box.value = address;
            box.checked = chosen.has(address);
            box.disabled = inFlight;
            const text = document.createElement("span");
            text.setAttribute("translate", "no");
            text.textContent = name ? `${name} · ${address}` : address;
            label.append(box, text);
            row.append(label);
            contactList.append(row);
            box.addEventListener("change", () => {
                const current = new Set(currentAddresses());
                if (box.checked && !current.has(address) && current.size >= 25) {
                    status.textContent = "Enter 1 to 25 valid email addresses.";
                    box.checked = false;
                    return;
                }
                if (box.checked) current.add(address);
                else current.delete(address);
                setRecipients([...current]);
                [...contactList.querySelectorAll("input")].find(input => input.value === address)?.focus();
            });
        }
    }

    search.addEventListener("input", renderContacts);
    document.addEventListener("qmyy:bookings-loaded", renderContacts);
    document.addEventListener("click", event => {
        const button = event.target.closest?.("[data-campaign-booking]");
        if (!button || inFlight) return;
        const booking = allBookings.find(item => item.booking_id === button.dataset.campaignBooking);
        const address = String(booking?.email || "").trim().toLowerCase();
        if (!email.test(address)) return;
        setRecipients([address]);
        status.textContent = "Only this customer is selected.";
        document.getElementById("email-campaign").scrollIntoView({ block: "start" });
        subject.focus({ preventScroll: true });
    });
    renderContacts();

    const templates = {
        promotion: ["A special offer from QMYY BARBER", "Hello! We have a new offer at QMYY BARBER.\n\nOffer: [add details]\nValid until: [add date]\n\nSee you at QMYY BARBER!"],
        hours: ["Updated opening hours at QMYY BARBER", "Hello! Our opening hours will change from [add date].\n\nNew hours: [add days and hours]\n\nThank you,\nQMYY BARBER"],
        announcement: ["An update from QMYY BARBER", "Hello! Here is the latest update from QMYY BARBER.\n\n[Add your announcement]\n\nThank you,\nQMYY BARBER"],
    };

    byId("campaignTemplate").addEventListener("change", event => {
        const template = templates[event.target.value];
        if (!template) return;
        if ((subject.value.trim() || message.value.trim()) &&
            !qmyyLanguage.confirm("Replace the current draft with this template?")) {
            event.target.value = "";
            return;
        }
        [subject.value, message.value] = template.map(qmyyLanguage.translate);
        form.dispatchEvent(new Event("input"));
    });

    form.addEventListener("input", event => {
        preview.hidden = true;
        draft = undefined;
        status.textContent = "";
        if (event.target === recipients) {
            consent.checked = false;
            renderContacts();
        }
    });

    form.addEventListener("submit", event => {
        event.preventDefault();
        const addresses = [...new Set(recipients.value.trim().toLowerCase().split(/[\s,;]+/).filter(Boolean))];
        if (!addresses.length || addresses.length > 25 || addresses.some(address => address.length > 254 || !email.test(address))) {
            status.textContent = "Enter 1 to 25 valid email addresses.";
            return;
        }
        if (!subject.value.trim() || !message.value.trim()) {
            status.textContent = "Enter a subject and message.";
            return;
        }
        if (/\[[^\[\]\r\n]+\]/.test(message.value) && !qmyyLanguage.confirm("Your message still has text in brackets. Preview anyway?")) return;
        const next = {
            recipients: addresses, subject: subject.value.trim(),
            message: message.value.trim(), confirmed: consent.checked,
        };
        draft = { key: draft?.key ?? crypto.randomUUID(), ...next };
        byId("campaignCount").textContent = `${addresses.length} recipient(s)`;
        byId("campaignSelectedPreview").textContent = addresses.join(", ");
        byId("campaignSubjectPreview").textContent = draft.subject;
        byId("campaignMessagePreview").textContent = draft.message;
        preview.hidden = false;
        status.textContent = "";
        send.focus();
    });

    edit.addEventListener("click", () => {
        preview.hidden = true;
        subject.focus();
    });

    send.addEventListener("click", async () => {
        if (!draft || inFlight || !qmyyLanguage.confirm("Send this email to the listed recipients now?")) return;
        inFlight = true;
        send.disabled = true;
        edit.disabled = true;
        for (const control of form.elements) control.disabled = true;
        status.textContent = "Sending email…";
        try {
            const response = await qmyyProtectedFetch("/api/admin/email-campaigns", {
                method: "POST",
                headers: { "Content-Type": "application/json", "X-QMYY-Campaign": "1" },
                body: JSON.stringify(draft),
            });
            if (response.status === 401) {
                status.textContent = "Your admin session expired. Sign in again to send.";
                return;
            }
            if (response.status === 409) {
                status.textContent = "Email sending is busy. Check again in a moment.";
                return;
            }
            if ([403,429,503].includes(response.status)) {
                status.textContent = (await response.json()).message;
                return;
            }
            if (!response.ok) throw new Error("Campaign not confirmed");
            const result = await response.json();
            recipients.value = result.failed.join("\n");
            consent.checked = false;
            preview.hidden = true;
            draft = undefined;
            status.textContent = `${result.sent.length} accepted by the email server · ${result.failed.length} failed.`;
            if (result.failed.length) {
                const retry = document.createElement("span");
                retry.textContent = " Failed addresses remain in the recipient field.";
                status.append(retry);
            }
        } catch (error) {
            if (error.message === "Action cancelled.") { status.textContent = error.message; return; }
            status.textContent = "Delivery status could not be confirmed. Use Send email now again to check the same attempt.";
        } finally {
            inFlight = false;
            send.disabled = false;
            edit.disabled = false;
            for (const control of form.elements) control.disabled = false;
            renderContacts();
        }
    });
})();
