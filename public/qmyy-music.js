(() => {
    const song = new Audio();
    song.preload = "none";
    song.loop = true;
    song.volume = 0.35;
    song.src = "/background.mp3";

    const button = document.createElement("button");
    button.type = "button";
    button.className = "qmyy-sound";
    button.style.right = "calc(max(12px, env(safe-area-inset-right)) + 105px)";
    document.body.append(button);

    function display(active) {
        button.textContent = active ? "♫ Music: On" : "♫ Music: Off";
        button.setAttribute("aria-pressed", String(active));
    }
    display(false);
    song.onplaying = () => display(true);
    song.onpause = () => display(false);
    async function play() {
        try {
            await song.play();
        } catch (error) {
            display(false);
            if (error.name === "NotSupportedError") button.textContent = "Music unavailable";
        }
    }
    button.onclick = () => {
        const start = song.paused;
        if (start) void play();
        else song.pause();
        try {
            localStorage.setItem("qmyy-music", start ? "on" : "off");
        } catch {}
    };
    window.addEventListener("pagehide", () => {
        song.pause();
        try { sessionStorage.setItem("qmyy-position", String(song.currentTime)); } catch {}
    });
    window.addEventListener("pageshow", () => {
        try {
            song.currentTime = Number(sessionStorage.getItem("qmyy-position")) || 0;
            if (localStorage.getItem("qmyy-music") === "on") void play();
        } catch {}
    });
})();
