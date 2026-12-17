(() => {
    "use strict";
    const params = new URLSearchParams(location.search);
    const id = params.get("bookingId");
    if (!id || !/^[A-Za-z0-9-]{1,50}$/.test(id)) return;
    const path = "/api/bookings/" + encodeURIComponent(id) + "/receipt-download";
    const panel = document.getElementById("bookingDownloads");
    const status = document.getElementById("receiptDownloadStatus");
    const modal = document.getElementById("saveQr");
    const confirm = document.getElementById("qrSaved");
    const options = document.getElementById("qrOptions");
    const placeholder = document.createComment("receipt downloads");
    panel.before(placeholder);
    const key = "qmyy-saved-" + id;
    let saved = false;
    let exporting = false;
    try { saved = localStorage.getItem(key) === "yes"; } catch {}

    function requireDownload() {
        if (saved || modal.open) return;
        options.append(panel);
        panel.hidden = false;
        modal.showModal();
    }
    function restore() {
        modal.close();
        placeholder.after(panel);
    }
    modal.oncancel = event => event.preventDefault();
    confirm.onclick = () => {
        if (confirm.disabled) return;
        saved = true;
        try { localStorage.setItem(key, "yes"); } catch {}
        restore();
    };
    if (params.has("saveQr")) requireDownload();

    const qr = panel.querySelector('[data-receipt-format="qr"]');
    for (const link of panel.querySelectorAll("[data-receipt-format]")) {
        const format = link.dataset.receiptFormat;
        link.onclick = async event => {
            event.preventDefault();
            if (exporting) return;
            exporting = true;
            status.textContent = "Preparing your receipt…";
            try {
                const response = await fetch(path + "?format=" + format + "&lang=" + document.documentElement.lang);
                if (!response.ok) {
                    const error = await response.json().catch(() => ({}));
                    throw new Error(error.message || "Unable to download the combined receipt. Try again.");
                }
                const blob = await response.blob();
                if (!blob.size || blob.type !== (format === "pdf" ? "application/pdf" : "image/png")) {
                    throw new Error("Unable to download the combined receipt. Try again.");
                }
                const file = document.createElement("a");
                file.href = URL.createObjectURL(blob);
                file.download = "QMYY-" + id + (format === "pdf" ? ".pdf" : format === "qr" ? "-QR.png" : ".png");
                document.body.append(file);
                file.click();
                file.remove();
                setTimeout(() => URL.revokeObjectURL(file.href), 60000);
                status.textContent = "Download started. Check your Downloads folder.";
                confirm.disabled = false;
            } catch (error) {
                status.textContent = error.message;
                if (modal.open) {
                    qr.hidden = false;
                    if (format === "qr") await checkReceipt();
                }
            } finally {
                exporting = false;
            }
        };
    }

    async function checkReceipt() {
        try {
            const response = await fetch(path);
            if (response.status === 404) {
                restore();
                panel.hidden = false;
                status.textContent = "Receipt unavailable. Open the original booking browser or contact QMYY.";
                panel.querySelector("div").hidden = true;
                return;
            }
            if (!response.ok) throw new Error();
            const data = await response.json();
            if (data.available && data.canShowQr) requireDownload();
            else restore();
            panel.hidden = !data.available;
        } catch {
            panel.hidden = false;
            status.textContent = "Unable to check receipt. Try downloading again.";
        }
    }
    checkReceipt();
})();
