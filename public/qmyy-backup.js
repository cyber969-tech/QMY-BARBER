(() => {
    const button = document.getElementById("backupExcel");
    const status = document.getElementById("backupStatus");
    button.onclick = async () => {
        button.disabled = true;
        status.textContent = "Preparing backup…";
        try {
            const response = await qmyyProtectedFetch("/api/admin/backup", { method: "POST" });
            if (!response.ok) {
                const error = await response.json().catch(() => ({}));
                throw new Error(error.message || "Backup failed. Please try again.");
            }
            const link = document.createElement("a");
            link.href = URL.createObjectURL(await response.blob());
            link.download = "QMYY-backup-" + new Date().toISOString().replace(/[:.]/g, "-") + ".xlsx";
            document.body.append(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(link.href), 60000);
            status.textContent = "Download started. Check your Downloads folder.";
        } catch (error) {
            status.textContent = error.message;
        } finally {
            button.disabled = false;
        }
    };
})();
