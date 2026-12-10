(() => {
    let soundEnabled = true;
    try {
        soundEnabled = localStorage.getItem("qmyy-sound") !== "off";
    } catch {
        // Sound can still be toggled for this page.
    }

    let audio;
    async function playClick() {
        try {
            const AudioEngine = window.AudioContext || window.webkitAudioContext;
            if (!AudioEngine) return;
            audio ??= new AudioEngine();
            if (audio.state === "suspended") await audio.resume();

            const start = audio.currentTime;
            const note = audio.createOscillator();
            const volume = audio.createGain();
            note.frequency.setValueAtTime(650, start);
            note.frequency.exponentialRampToValueAtTime(280, start + 0.07);
            volume.gain.setValueAtTime(0.055, start);
            volume.gain.exponentialRampToValueAtTime(0.001, start + 0.075);
            note.connect(volume).connect(audio.destination);
            note.start(start);
            note.stop(start + 0.08);
        } catch {
            // Audio availability does not affect booking or navigation.
        }
    }

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "qmyy-sound";
    function updateToggle() {
        toggle.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
        toggle.setAttribute("aria-pressed", String(soundEnabled));
    }

    toggle.addEventListener("click", () => {
        soundEnabled = !soundEnabled;
        updateToggle();
        try {
            localStorage.setItem("qmyy-sound", soundEnabled ? "on" : "off");
        } catch {
            // The toggle remains usable without storage.
        }
    });
    updateToggle();
    document.body.append(toggle);

    document.addEventListener("click", (event) => {
        if (!soundEnabled || !event.isTrusted || !(event.target instanceof Element)) return;
        const control = event.target.closest("button, a[href], input[type=submit], input[type=button], [role=button], .barber-option");
        if (control && !control.matches(":disabled, [aria-disabled=true]")) void playClick();
    });
})();
