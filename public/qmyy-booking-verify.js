(() => {
    "use strict";

    const form = document.getElementById("manualBookingLookup");
    const input = document.getElementById("manualBookingId");
    const result = document.getElementById("verificationResult");
    const feedback = document.getElementById("verificationFeedback");
    const details = document.getElementById("verificationDetails");
    const proofButton = document.getElementById("verificationProof");
    const approveButton = document.getElementById("verificationApprove");
    const arrivalButton = document.getElementById("verificationArrival");
    const downloads = [...document.querySelectorAll("[data-admin-receipt]")];
    let selected;
    let latestRequest = 0;

    async function lookup(query) {
        const request = ++latestRequest;
        selected = undefined;
        result.hidden = true;
        feedback.textContent = "Checking booking…";
        try {
            const response = await fetch("/api/admin/verify-booking", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(query),
            });
            if (request !== latestRequest) return;
            if (response.status === 401) {
                feedback.textContent = "Your admin session expired. Sign in again.";
                return;
            }
            if (response.status === 404) {
                feedback.textContent = "No booking matches this QR or booking ID.";
                return;
            }
            if (!response.ok) throw new Error("Lookup failed");
            const booking = await response.json();
            if (request !== latestRequest) return;
            selected = booking;
            details.replaceChildren();
            addDetail("BOOKING ID", booking.id);
            addDetail("CUSTOMER", booking.customer, false);
            addDetail("SERVICE", booking.service);
            addDetail("BARBER", booking.barber, false);
            addDetail("DATE", booking.date);
            addDetail("TIME", booking.time);
            addDetail("BOOKING STATUS", booking.status === "APPROVED" ? "BOOKING CONFIRMED" : booking.status);
            addDetail("Arrival", booking.checkedInAt ? "Arrived" : "Not checked in");
            arrivalButton.hidden = booking.status !== "APPROVED" || booking.archived || Boolean(booking.checkedInAt);
            if (booking.archived) addDetail("HISTORY", "Archived");
            proofButton.hidden = !booking.receiptPath;
            for (const link of downloads) {
                link.hidden = !booking.receiptPath;
                link.href = receiptUrl(booking.id, link.dataset.adminReceipt);
            }
            approveButton.hidden = booking.status !== "PENDING" || !booking.receiptPath || booking.archived;
            result.hidden = false;
            feedback.textContent = booking.receiptPath ? "" : "No payment proof was uploaded for this booking.";
        } catch {
            if (request === latestRequest) feedback.textContent = "Unable to check this booking. Please try again.";
        }
    }

    function addDetail(label, value, translate = true) {
        const group = document.createElement("div");
        const term = document.createElement("dt");
        const description = document.createElement("dd");
        term.textContent = label;
        description.textContent = value || "-";
        if (!translate) description.setAttribute("translate", "no");
        group.append(term, description);
        details.append(group);
    }

    const stopCamera = qmyySetupQrScanner({
        start: document.getElementById("startBookingCamera"),
        stop: document.getElementById("stopBookingCamera"),
        video: document.getElementById("bookingCamera"),
        image: document.getElementById("bookingQrImage"),
        feedback,
    }, qr => void lookup({ qr }));

    form.addEventListener("submit", event => {
        event.preventDefault();
        const bookingId = input.value.trim().toUpperCase();
        if (!bookingId) return;
        stopCamera();
        void lookup({ bookingId });
    });

    document.addEventListener("qmyy:bookings-loaded", () => {
        if (!selected) return;
        const current = allBookings.find(item => item.booking_id === selected.id);
        if (!current || current.status !== selected.status || current.checked_in_at !== selected.checkedInAt) void lookup({ bookingId: selected.id });
    });
    proofButton.addEventListener("click", () => {
        if (selected?.receiptPath) viewReceipt(selected.id, selected.receiptPath);
    });
    approveButton.addEventListener("click", async () => {
        if (!selected) return;
        const { id } = selected;
        approveButton.disabled = true;
        try {
            await approveBooking(id);
            if (selected?.id === id) await lookup({ bookingId: id });
        } finally {
            approveButton.disabled = false;
        }
    });
    arrivalButton.addEventListener("click", async () => {
        if (!selected) return;
        arrivalButton.disabled = true;
        try {
            await qmyyCheckIn(selected.id);
        } catch (error) {
            feedback.textContent = error.message;
        } finally {
            arrivalButton.disabled = false;
        }
    });
    function receiptUrl(id, format) {
        return `/api/bookings/${encodeURIComponent(id)}/receipt-download?format=${format}&lang=${document.documentElement.lang}`;
    }
    for (const link of downloads) {
        link.addEventListener("click", () => {
            if (selected) link.href = receiptUrl(selected.id, link.dataset.adminReceipt);
        });
    }
})();
