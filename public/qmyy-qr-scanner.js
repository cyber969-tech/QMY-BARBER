window.qmyySetupQrScanner = function (controls, onQr) {
    "use strict";
    const feedback = controls.feedback;
    const start = controls.start;
    const stop = controls.stop;
    const video = controls.video;
    const imageInput = controls.image;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const receiptFormat = /^QMYY1:[a-f0-9]{32}$/;
    let stream;
    let cameraRun = 0;
    let timer;
    function readFrame(image, width, height, maxDimension) {
        const scale = Math.min(1, maxDimension / Math.max(width, height));
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));
        ctx.drawImage(image, 0, 0, width, height, 0, 0, canvas.width, canvas.height);
        const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
        return window.jsQR(frame.data, frame.width, frame.height, { inversionAttempts: "attemptBoth" })?.data;
    }

    function stopCamera() {
        cameraRun++;
        clearTimeout(timer);
        stream?.getTracks().forEach(track => track.stop());
        stream = undefined;
        video.srcObject = null;
        video.hidden = true;
        start.disabled = false;
        stop.hidden = true;
    }

    function readQr(data) {
        if (!receiptFormat.test(data || "")) {
            feedback.textContent = "This is not a QMYY BARBER booking QR.";
            return;
        }
        stopCamera();
        onQr(data);
    }

    start.addEventListener("click", async () => {
        if (!navigator.mediaDevices?.getUserMedia || !window.jsQR || !ctx) {
            feedback.textContent = "Camera unavailable. Upload a QR image or enter the booking ID.";
            return;
        }
        const run = ++cameraRun;
        start.disabled = true;
        stop.hidden = false;
        feedback.textContent = "Hold the QR code in front of the camera.";
        try {
            const feed = await navigator.mediaDevices.getUserMedia({
                audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 960 } },
            });
            if (run !== cameraRun) {
                feed.getTracks().forEach(track => track.stop());
                return;
            }
            stream = feed;
            video.srcObject = stream;
            video.hidden = false;
            await video.play();
            function scan() {
                if (run !== cameraRun || !stream) return;
                if (video.readyState >= 2 && video.videoWidth) {
                    const data = readFrame(video, video.videoWidth, video.videoHeight, 740);
                    if (receiptFormat.test(data || "")) {
                        readQr(data);
                        return;
                    }
                }
                timer = setTimeout(scan, 165);
            }
            scan();
        } catch {
            if (run !== cameraRun) return;
            stopCamera();
            feedback.textContent = "Camera unavailable. Upload a QR image or enter the booking ID.";
        }
    });

    stop.addEventListener("click", () => {
        stopCamera();
        feedback.textContent = "";
    });
    window.addEventListener("pagehide", stopCamera);

    imageInput.addEventListener("change", async () => {
        const file = imageInput.files[0];
        imageInput.value = "";
        if (!file) return;
        stopCamera();
        try {
            if (file.size > 12 * 1024 * 1024 || !window.jsQR || !ctx) throw new Error("Image unavailable");
            const bitmap = await createImageBitmap(file);
            try {
                let data = readFrame(bitmap, bitmap.width, bitmap.height, 1800);
                // A combined receipt puts the check-in QR above any QR on the bank proof.
                if (!receiptFormat.test(data || "") && bitmap.height > bitmap.width * 1.6) {
                    data = readFrame(bitmap, bitmap.width, Math.floor(bitmap.width * 1.5), 1800);
                }
                readQr(data);
            } finally {
                bitmap.close();
            }
        } catch {
            feedback.textContent = "Unable to read the QR image. Try a clear screenshot or enter the booking ID.";
        }
    });

    return stopCamera;
};
