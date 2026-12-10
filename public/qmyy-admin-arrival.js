(() => {
    "use strict";
    const pinDialog = document.getElementById("adminPinDialog");
    const pinInput = document.getElementById("adminActionPin");
    const editDialog = document.getElementById("customerEditDialog");
    const editForm = document.getElementById("customerEditForm");
    const salesFeedback = document.getElementById("salesFeedback");
    let editing;
    let requestedSales = 0;

    const text = (id, value) => { document.getElementById(id).textContent = value; };
    const currency = cents => `RM ${(cents / 100).toFixed(2)}`;

    async function requestPin() {
        if (pinDialog.open) return null;
        pinDialog.returnValue = "";
        pinInput.value = "";
        pinDialog.showModal();
        pinInput.focus();
        return await new Promise(resolve => {
            pinDialog.addEventListener("close", () => {
                const pin = pinDialog.returnValue === "confirm" ? pinInput.value : null;
                pinInput.value = "";
                resolve(pin);
            }, { once: true });
        });
    }

    window.qmyyProtectedFetch = async function (url, options) {
        const pin = await requestPin();
        if (!pin) throw new Error("Action cancelled.");
        const headers = new Headers(options.headers);
        headers.set("X-QMYY-PIN", pin);
        return fetch(url, { ...options, headers });
    };

    window.qmyyLoadSales = async function () {
        const request = ++requestedSales;
        try {
            const response = await fetch("/api/admin/sales");
            if (!response.ok) throw new Error("Sales unavailable.");
            const sales = await response.json();
            if (request !== requestedSales) return;
            text("totalSales", currency(sales.totalCents));
            text("monthSales", currency(sales.monthCents));
            const rows = document.getElementById("dailySalesRows");
            rows.replaceChildren();
            const max = Math.max(1, ...sales.days.map(day => day.amount_cents));
            for (const day of sales.days) {
                const row = document.createElement("tr");
                for (const value of [day.day, day.visits, currency(day.amount_cents)]) {
                    const cell = document.createElement("td");
                    cell.textContent = value;
                    row.append(cell);
                }
                const barCell = document.createElement("td");
                const bar = document.createElement("meter");
                bar.max = max;
                bar.value = day.amount_cents;
                bar.setAttribute("aria-hidden", "true");
                barCell.append(bar);
                row.append(barCell);
                rows.append(row);
            }
            renderSimpleChart("salesChart", Object.fromEntries(sales.services.map(service => [service.service, service.amount_cents / 100])), "green", true);
            salesFeedback.textContent = "";
        } catch {
            if (requestedSales === request) salesFeedback.textContent = "Sales could not be loaded.";
        }
    };

    window.qmyyCheckIn = async function (id) {
        if (!qmyyLanguage.confirm("Record this customer's arrival and add the sale?")) return false;
        const response = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}/check-in`, {
            method: "POST", headers: { "Content-Type": "application/json" }, body: "{}",
        });
        const outcome = await response.json();
        if (!response.ok) throw new Error(outcome.message || "Arrival could not be recorded.");
        showMessage(outcome.already ? "Arrival was already recorded." : "Arrival recorded. Sale added.");
        await loadBookings();
        return true;
    };

    document.addEventListener("click", async event => {
        const edit = event.target.closest?.("[data-edit-customer]");
        if (edit) {
            editing = allBookings.find(booking => booking.booking_id === edit.dataset.editCustomer);
            if (!editing) return;
            editForm.elements.customerName.value = editing.full_name;
            editForm.elements.customerPhone.value = editing.phone;
            editForm.elements.customerEmail.value = editing.email;
            text("customerEditFeedback", "");
            editDialog.showModal();
        }

        const checkIn = event.target.closest?.("[data-check-in]");
        if (checkIn) {
            checkIn.disabled = true;
            try {
                await qmyyCheckIn(checkIn.dataset.checkIn);
            } catch (error) {
                showMessage(error.message, true);
            } finally {
                checkIn.disabled = false;
            }
        }
    });

    document.getElementById("cancelCustomerEdit").addEventListener("click", () => editDialog.close());
    editForm.addEventListener("submit", async event => {
        event.preventDefault();
        if (!editing) return;
        const submit = editForm.querySelector('[type="submit"]');
        submit.disabled = true;
        try {
            const response = await qmyyProtectedFetch(`/api/admin/bookings/${encodeURIComponent(editing.booking_id)}/customer`, {
                method: "PATCH", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: editForm.elements.customerName.value, phone: editForm.elements.customerPhone.value,
                    email: editForm.elements.customerEmail.value,
                }),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || "Customer details could not be saved.");
            editDialog.close();
            showMessage("Customer details saved.");
            await loadBookings();
        } catch (error) {
            text("customerEditFeedback", error.message);
        } finally {
            submit.disabled = false;
        }
    });
    void qmyyLoadSales();
})();
