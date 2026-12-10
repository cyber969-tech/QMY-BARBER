(() => {
    "use strict";

    const dialog = document.getElementById("dataResetDialog");
    const form = document.getElementById("dataResetForm");
    const confirmation = document.getElementById("dataResetConfirmation");
    const error = document.getElementById("dataResetError");
    const status = document.getElementById("dataResetStatus");
    const submit = form.querySelector('button[type="submit"]');
    let resetting = false;

    document.getElementById("openDataReset").addEventListener("click", () => {
        form.reset();
        error.textContent = "";
        dialog.showModal();
        confirmation.focus();
    });
    document.getElementById("cancelDataReset").addEventListener("click", () => {
        if (!resetting) dialog.close();
    });
    dialog.addEventListener("cancel", event => {
        if (resetting) event.preventDefault();
    });

    form.addEventListener("submit", async event => {
        event.preventDefault();
        if (resetting || confirmation.value !== "RESET") return;
        resetting = true;
        submit.disabled = true;
        error.textContent = "";
        try {
            const response = await qmyyProtectedFetch("/api/admin/reset-data", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ confirmation: confirmation.value }),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || "Reset failed. Check your admin session and try again.");
            dialog.close();
            const campaign = document.getElementById("emailCampaignForm");
            campaign.reset();
            document.getElementById("campaignRecipients").dispatchEvent(new Event("input", { bubbles: true }));
            status.textContent = result.cleanupFailures
                ? "Bookings and sales were cleared. Some receipt files could not be removed. Try reset again."
                : result.removedBookings || result.removedSales || result.removedReceipts
                    ? "Data reset complete. The backup was saved."
                    : "There was no data to reset.";
            await loadBookings();
        } catch (failure) {
            error.textContent = failure.message;
        } finally {
            resetting = false;
            submit.disabled = false;
        }
    });
})();
