(() => {
    "use strict";

    const panel = document.getElementById("bookingDownloads");
    const status = document.getElementById("receiptDownloadStatus");
    const id = new URLSearchParams(location.search).get("bookingId");
    if (!id || !/^[A-Za-z0-9-]{1,50}$/.test(id)) return;
    const path = `/api/bookings/${encodeURIComponent(id)}/receipt-download`;
    let exporting = false;

    fetch(path).then(response => response.ok ? response.json() : null).then(data => {
        if (!data?.available) return;
        for (const link of panel.querySelectorAll("[data-receipt-format]")) {
            const format = link.dataset.receiptFormat;
            const refreshLink = () => {
                link.href = `${path}?format=${format}&lang=${document.documentElement.lang}`;
            };
            refreshLink();
            link.addEventListener("focus", refreshLink);
            link.addEventListener("click", async event => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                if (exporting) return;
                exporting = true;
                status.textContent = "Preparing your receipt…";
                refreshLink();
                try {
                    const response = await fetch(link.href);
                    if (!response.ok) {
                        const error = await response.json().catch(() => ({}));
                        throw new Error(error.message || "Unable to download the combined receipt. Try again.");
                    }
                    const objectUrl = URL.createObjectURL(await response.blob());
                    const file = document.createElement("a");
                    file.href = objectUrl;
                    file.download = `QMYY-${id}.${format === "pdf" ? "pdf" : "png"}`;
                    document.body.append(file);
                    file.click();
                    file.remove();
                    setTimeout(() => URL.revokeObjectURL(objectUrl), 15000);
                    status.textContent = "";
                } catch (error) {
                    status.textContent = error.name === "TypeError"
                        ? "Unable to download the combined receipt. Try again." : error.message;
                } finally {
                    exporting = false;
                }
            });
        }
        panel.hidden = false;
    }).catch(() => {});
})();
