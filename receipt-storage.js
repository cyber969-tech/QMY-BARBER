"use strict";

const fs = require("node:fs/promises");
const path = require("node:path");

module.exports = function createReceiptStorage(uploadsDir, cloud) {
    if (!cloud) {
        return {
            async load(filename, includeBytes, limit) {
                const file = path.join(uploadsDir, filename);
                try {
                    const stat = await fs.lstat(file);
                    if (!stat.isFile() || stat.size > limit) return null;
                    return { filename, ...(includeBytes ? { bytes: await fs.readFile(file) } : {}) };
                } catch (error) {
                    if (error.code === "ENOENT") return null;
                    throw error;
                }
            },
        };
    }

    const key = process.env.SUPABASE_STORAGE_KEY;
    const projectUrl = new URL(process.env.SUPABASE_URL);
    if (!key || projectUrl.protocol !== "https:") throw new Error("Supabase Storage configuration is missing or invalid.");
    const bucket = "qmyy-private";
    const endpoint = new URL("/storage/v1/object/", projectUrl);

    function request(keyPath, method, body, contentType) {
        return fetch(new URL(keyPath, endpoint), {
            method, body,
            headers: {
                apikey: key,
                ...(!key.startsWith("sb_secret_") ? { Authorization: `Bearer ${key}` } : {}),
                ...(contentType ? { "Content-Type": contentType } : {}),
            },
            signal: AbortSignal.timeout(20000),
        });
    }

    const objectPath = name => [bucket, ...name.split("/")].map(encodeURIComponent).join("/");

    async function readFailure(response) {
        const detail = await response.json().catch(() => ({}));
        if (response.status === 404 || (response.status === 400 && (
            String(detail?.statusCode) === "404" ||
            ["NoSuchKey", "not_found"].includes(detail?.code || detail?.error)
        ))) return null;
        const code = detail?.code || detail?.error;
        const label = typeof code === "string" && /^[a-z0-9_]{1,48}$/i.test(code) ? ` ${code}` : "";
        throw new Error(`Storage read failed (HTTP ${response.status}${label}).`);
    }

    async function put(name, bytes, contentType) {
        const response = await request(objectPath(name), "POST", bytes, contentType);
        if (!response.ok) throw new Error(`Storage upload failed (HTTP ${response.status}).`);
    }

    return {
        async load(filename, includeBytes, limit) {
            const response = await request("authenticated/" + objectPath(filename), includeBytes ? "GET" : "HEAD");
            if (!response.ok) return readFailure(response);
            if (Number(response.headers.get("content-length")) > limit) {
                await response.body?.cancel();
                return null;
            }
            const bytes = includeBytes ? Buffer.from(await response.arrayBuffer()) : null;
            if (bytes && bytes.length > limit) return null;
            return { filename, ...(bytes ? { bytes } : {}) };
        },
        put,
        async remove(name) {
            const response = await request(objectPath(name), "DELETE");
            if (!response.ok && response.status !== 404) throw new Error(`Storage deletion failed (HTTP ${response.status}).`);
        },
    };
};
