"use strict";

const path = require("node:path");
const { createCanvas, loadImage } = require("@napi-rs/canvas");
const { imageSize } = require("image-size");
const { PDFDocument } = require("pdf-lib");

const WIDTH = 960;
const HEIGHT = 1358;
const MAX_PAGES = 12;
const MAX_PIXELS = 22_000_000;
const MAX_PHOTO_PIXELS = 48_000_000;
const MARGIN = 44;
const CONTENT_TOP = 114;
const CONTENT_HEIGHT = HEIGHT - CONTENT_TOP - MARGIN;
const CONTENT_WIDTH = WIDTH - MARGIN * 2;
const pdfjsRoot = path.dirname(require.resolve("pdfjs-dist/package.json"));
let renderer;
const assetPath = folder => path.join(pdfjsRoot, folder).split(path.sep).join("/") + "/";

class ReceiptProofError extends Error {}

function whiteCanvas(width, height) {
    const canvas = createCanvas(width, height);
    const context = canvas.getContext("2d");
    context.fillStyle = "white";
    context.fillRect(0, 0, width, height);
    return { canvas, context };
}

function proofSheet(heading) {
    const sheet = whiteCanvas(WIDTH, HEIGHT);
    const { context } = sheet;
    context.fillStyle = "#20170e";
    context.fillRect(0, 0, WIDTH, 88);
    context.fillStyle = "#f4d191";
    context.font = "bold 19px sans-serif";
    context.fillText("QMYY BARBER", MARGIN, 33);
    context.font = "bold 23px sans-serif";
    context.fillStyle = "#ffffff";
    context.fillText(heading, MARGIN, 65);
    return sheet;
}

async function renderPdf(bytes, onPage, maxPages = MAX_PAGES) {
    renderer ??= import("pdfjs-dist/legacy/build/pdf.mjs");
    const { getDocument } = await renderer;
    const task = getDocument({
        data: new Uint8Array(bytes),
        standardFontDataUrl: assetPath("standard_fonts"),
        cMapUrl: assetPath("cmaps"),
        cMapPacked: true,
        wasmUrl: assetPath("wasm"),
        useWorkerFetch: false,
        isEvalSupported: false,
        maxImageSize: MAX_PIXELS,
        canvasMaxAreaInBytes: MAX_PIXELS * 4,
        stopAtErrors: true,
    });
    try {
        const document = await task.promise;
        if (document.numPages > maxPages) throw new ReceiptProofError("Payment proof has too many pages.");
        for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber++) {
            const page = await document.getPage(pageNumber);
            const base = page.getViewport({ scale: 1 });
            if (!(base.width > 0 && base.height > 0)) throw new ReceiptProofError("Payment proof has an invalid page size.");
            const viewport = page.getViewport({ scale: Math.min(WIDTH / base.width, HEIGHT / base.height) });
            const rendered = whiteCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
            try {
                await page.render({ canvas: rendered.canvas, canvasContext: rendered.context, viewport }).promise;
                await onPage(rendered.canvas);
            } finally {
                rendered.canvas.width = 1;
                rendered.canvas.height = 1;
                page.cleanup();
            }
        }
    } finally {
        await task.destroy();
    }
}

async function prepareProof(bytes, heading) {
    const pages = [];
    function save(sheet) {
        pages.push(sheet.canvas.toBuffer("image/jpeg", 95));
        sheet.canvas.width = 1;
        sheet.canvas.height = 1;
    }

    try {
        if (bytes.subarray(0, 1024).includes(Buffer.from("%PDF-"))) {
            await renderPdf(bytes, async page => {
                const sheet = proofSheet(heading);
                const scale = Math.min(CONTENT_WIDTH / page.width, CONTENT_HEIGHT / page.height);
                const width = page.width * scale;
                const height = page.height * scale;
                sheet.context.drawImage(page, (WIDTH - width) / 2, CONTENT_TOP, width, height);
                save(sheet);
            });
        } else {
            const { width, height, type } = imageSize(bytes);
            if (!["png", "jpg", "webp"].includes(type) || !width || !height || width * height > MAX_PHOTO_PIXELS) {
                throw new ReceiptProofError("Payment proof image is not supported or is too large.");
            }

            const image = await loadImage(bytes);
            // Use the decoded size so photos with rotated EXIF orientation fit correctly.
            const scale = Math.min(CONTENT_WIDTH / image.width, 1);
            const pageCount = Math.ceil(image.height * scale / CONTENT_HEIGHT);
            if (pageCount > MAX_PAGES) throw new ReceiptProofError("Payment proof image is too long.");
            for (let i = 0; i < pageCount; i++) {
                const sheet = proofSheet(heading);
                const sourceTop = i * CONTENT_HEIGHT / scale;
                const sourceHeight = Math.min(CONTENT_HEIGHT / scale, image.height - sourceTop);
                sheet.context.drawImage(image, 0, sourceTop, image.width, sourceHeight,
                    (WIDTH - image.width * scale) / 2, CONTENT_TOP, image.width * scale, sourceHeight * scale);
                save(sheet);
            }
        }
    } catch (error) {
        if (error instanceof ReceiptProofError) throw error;
        throw new ReceiptProofError("Payment proof could not be opened.");
    }
    if (!pages.length) throw new ReceiptProofError("Payment proof has no readable pages.");
    return pages;
}

async function combineReceipt(summary, proof, format, lang) {
    const heading = lang === "ms" ? "Bukti bayaran pelanggan" : "Customer payment proof";
    const pages = await prepareProof(proof, heading);
    if (format === "pdf") {
        const doc = await PDFDocument.load(summary);
        for (const data of pages) {
            const page = doc.addPage([595, 842]);
            const proofImage = await doc.embedJpg(data);
            page.drawImage(proofImage, { x: 0, y: 0, width: 595, height: 842 });
        }
        return Buffer.from(await doc.save());
    }

    const gap = 14;
    const count = pages.length + 1;
    const output = whiteCanvas(WIDTH, HEIGHT * count + gap * (count - 1));
    const { canvas, context } = output;
    context.fillStyle = "#e3dacf";
    context.fillRect(0, 0, canvas.width, canvas.height);
    try {
        await renderPdf(summary, async page => {
            context.fillStyle = "#ffffff";
            context.fillRect(0, 0, WIDTH, HEIGHT);
            context.drawImage(page, (WIDTH - page.width) / 2, 0);
        }, 1);
        for (let i = 0; i < pages.length; i++) {
            const image = await loadImage(pages[i]);
            context.drawImage(image, 0, (i + 1) * (HEIGHT + gap), WIDTH, HEIGHT);
        }
        return canvas.toBuffer("image/png");
    } finally {
        canvas.width = 1;
        canvas.height = 1;
    }
}

module.exports = { combineReceipt, ReceiptProofError };
