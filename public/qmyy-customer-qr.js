(() => {
    "use strict";
    const byId = id => document.getElementById(id);
    const result = byId("customerQrResult");
    const feedback = byId("customerQrStatus");
    let latest = 0;

    qmyySetupQrScanner({
        start: byId("customerQrStart"), stop: byId("customerQrStop"),
        video: byId("customerQrVideo"), image: byId("customerQrImage"), feedback,
    }, async qr => {
        const request = ++latest;
        result.hidden = true;
        feedback.textContent = "Checking booking…";
        try {
            const response = await fetch("/api/bookings/qr-status", {
                method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ qr }),
            });
            if (request !== latest) return;
            if (response.status === 404) {
                feedback.textContent = "No booking matches this QR or booking ID.";
                return;
            }
            if (!response.ok) throw new Error("Lookup failed");
            const booking = await response.json();
            if (request !== latest) return;
            byId("customerQrRef").textContent = booking.id;
            byId("customerQrBookingStatus").textContent =
                booking.status === "APPROVED" ? "BOOKING CONFIRMED" : booking.status;
            byId("customerQrArrivalStatus").textContent = booking.arrived ? "Arrived" : "Not checked in";
            result.hidden = false;
            feedback.textContent = "";
        } catch {
            if (request === latest) feedback.textContent = "Unable to check this booking. Please try again.";
        }
    });

    const ownedQr = byId("myArrivalQr");
    const ownedFeedback = byId("myArrivalQrMessage");
    const displayId = byId("displayBookingId");
    new MutationObserver(() => {
        ownedQr.hidden = true;
        ownedQr.removeAttribute("src");
        ownedFeedback.textContent = "";
    }).observe(displayId, { childList: true, characterData: true, subtree: true });

    ownedQr.addEventListener("load", () => {
        ownedQr.hidden = false;
        ownedFeedback.textContent = "Show this QR to the admin to check your booking.";
    });
    ownedQr.addEventListener("error", () => {
        ownedQr.hidden = true;
        ownedFeedback.textContent = "Use the browser you booked with to view your QR after submitting payment proof.";
    });
    byId("viewMyArrivalQr").addEventListener("click", () => {
        const id = displayId.textContent.trim();
        if (!/^[A-Za-z0-9-]{1,50}$/.test(id)) return;
        ownedFeedback.textContent = "Checking booking…";
        ownedQr.src = `/api/bookings/${encodeURIComponent(id)}/receipt-download?format=qr`;
    });
})();
