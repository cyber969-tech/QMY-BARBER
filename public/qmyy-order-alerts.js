(() => {
    "use strict";
    const toggle = document.getElementById("orderToggle");
    const test = document.getElementById("orderTest");
    const hint = document.getElementById("orderHint");
    const notice = document.getElementById("orderNotice");
    const link = notice.querySelector("a");
    const title = document.title;
    let muted = false;
    let audio;
    let stream;
    let refreshTimer;
    let initialized = false;
    const seen = new Map();
    const unread = new Map();
    try { muted = localStorage.getItem("qmyy-order-sound") === "off"; } catch {}

    function updateSound() {
        const on = !muted && audio?.state === "running";
        toggle.setAttribute("aria-pressed", String(Boolean(on)));
        toggle.textContent = muted ? "Alerts muted" : on ? "Alerts on" : "Enable alerts";
        hint.textContent = muted || on ? "" : "Tap to enable booking sounds.";
    }

    // A soft bell attack, rising major chord and a quiet delayed echo.
    function chime(payment) {
        const notes = payment ? [659.25, 987.77, 1318.51] : [523.25, 659.25, 783.99, 1174.66];
        const start = audio.currentTime + 0.02;
        notes.forEach((hz, index) => {
            const at = start + index * 0.115;
            for (const [ratio, gain, delay] of [[1, .17, 0], [2.01, .026, 0], [1, .035, .24]]) {
                const note = audio.createOscillator();
                const envelope = audio.createGain();
                const time = at + delay;
                note.frequency.value = hz * ratio;
                envelope.gain.setValueAtTime(0, time);
                envelope.gain.linearRampToValueAtTime(gain, time + .012);
                envelope.gain.exponentialRampToValueAtTime(.0001, time + .95);
                note.connect(envelope).connect(audio.destination);
                note.start(time);
                note.stop(time + 1);
            }
        });
    }

    async function unlock(preview) {
        try {
            audio ??= new (window.AudioContext || window.webkitAudioContext)();
            audio.onstatechange = updateSound;
            await audio.resume();
            updateSound();
            if (preview) chime(false);
        } catch {
            hint.textContent = "Unable to play sound. Try again.";
        }
    }
    toggle.onclick = () => {
        muted = !muted && audio?.state === "running";
        try { localStorage.setItem("qmyy-order-sound", muted ? "off" : "on"); } catch {}
        if (!muted) void unlock(true);
        updateSound();
    };
    test.onclick = () => unlock(true);
    document.addEventListener("click", event => {
        if (!muted && event.isTrusted && !event.target.closest("#orderAudio") && audio?.state !== "running") {
            void unlock(false);
        }
    });
    updateSound();

    function display() {
        notice.hidden = !unread.size;
        document.title = unread.size ? "(" + unread.size + ") " + title : title;
        if (!unread.size) return;
        const { booking, payment } = unread.values().next().value;
        notice.querySelector("strong").textContent = payment ? "Payment proof received" : "New booking";
        notice.querySelector("p").textContent = [
            booking.full_name, booking.service, booking.barber, booking.booking_date, booking.booking_time
        ].join(" · ");
        link.href = "#pending-" + booking.booking_id;
    }
    notice.querySelector("button").onclick = () => {
        unread.delete(unread.keys().next().value);
        display();
    };
    link.onclick = event => {
        event.preventDefault();
        location.hash = link.hash;
        notice.querySelector("button").click();
    };

    document.addEventListener("qmyy:bookings-loaded", () => {
        const active = new Set();
        let sound;
        for (const booking of allBookings) {
            const id = booking.booking_id;
            const payment = Boolean(booking.receipt_path || booking.receipt_uploaded_at || booking.receipt);
            const incoming = !seen.has(id) || (payment && !seen.get(id));
            seen.set(id, payment);
            if (isArchived(booking) || booking.status !== "PENDING") continue;
            active.add(id);
            if (initialized && incoming) {
                unread.set(id, { booking, payment });
                sound = payment;
            }
        }
        initialized = true;
        for (const id of unread.keys()) if (!active.has(id)) unread.delete(id);
        display();
        if (sound !== undefined && !muted && audio?.state === "running") chime(sound);
    });

    function connect() {
        if (!window.EventSource || stream) return;
        stream = new EventSource("/api/admin/booking-events");
        stream.onmessage = () => {
            clearTimeout(refreshTimer);
            refreshTimer = setTimeout(loadBookings, 200);
        };
        stream.onopen = () => { if (initialized) stream.onmessage(); };
    }
    window.addEventListener("pagehide", () => {
        stream?.close();
        stream = null;
        clearTimeout(refreshTimer);
    });
    window.addEventListener("pageshow", connect);
})();
