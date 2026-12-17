(() => {
    const form = document.querySelector("#dayForm");
    const list = document.querySelector("#dayList");
    const status = document.querySelector("#daysOff [role=status]");
    const api = "/api/admin/barber-days";
    const submit = form.querySelector("button");
    async function load() {
        const response = await fetch(api);
        if (!response.ok) throw new Error("Unable to load days off. Refresh the page.");
        const { today, barbers, days } = await response.json();
        form.day.min = today;
        if (!form.day.value) form.day.value = today;
        if (!form.barber.length) barbers.forEach(name => form.barber.add(new Option(name, name)));
        list.textContent = days.length ? "" : "No upcoming days off.";
        for (const { day, barber, active } of days) {
            const row = document.createElement("div");
            const label = document.createElement("span");
            label.textContent = day + " · " + barber;
            if (Number(active)) label.textContent += " — ⚠ " + active + " active booking(s). Contact customers.";
            const open = document.createElement("button");
            open.textContent = "Reopen";
            open.onclick = () => save(barber, day, false);
            row.append(label, open);
            list.append(row);
        }
        submit.disabled = false;
    }
    async function save(barber, date, off) {
        status.textContent = "";
        submit.disabled = true;
        try {
            const response = await qmyyProtectedFetch(api, {
                method: "PUT", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ barber, date, off })
            });
            if (!response.ok) throw new Error((await response.json()).message || "Unable to save.");
            await load();
            status.textContent = barber + " · " + date + (off ? " · OFF" : " · Reopened");
        } catch (error) {
            status.textContent = error.message;
        } finally {
            submit.disabled = false;
        }
    }
    form.onsubmit = event => {
        event.preventDefault();
        save(form.barber.value, form.day.value, true);
    };
    load().catch(error => { status.textContent = error.message; });
})();
