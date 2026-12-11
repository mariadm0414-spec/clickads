import { NextResponse } from "next/server";
import { APIMART_BASE_URL } from "../../lib/apimart";

/**
 * Proxy hacia APIMart para cuando el navegador no puede llamarlo directamente
 * (CORS). Solo reenvía los endpoints que usa la app, con la clave que manda
 * el propio usuario en la cabecera x-apimart-key (nunca una clave del servidor).
 *
 * Body: { path, method, body }  → reenvía a APIMart
 *       { download: url }       → descarga una imagen resultante y la devuelve en base64
 */
export const maxDuration = 60;

const ALLOWED_PATH = /^\/v1\/chat\/completions$|^\/v1\/images\/generations$|^\/v1\/tasks\/[A-Za-z0-9_-]+(\?language=[a-z]{2})?$|^\/v1beta\/models\/[A-Za-z0-9._-]+:generateContent$/;

function isPublicHttpsUrl(raw: string): boolean {
    try {
        const u = new URL(raw);
        if (u.protocol !== "https:") return false;
        const h = u.hostname.toLowerCase();
        if (h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") || !h.includes(".")) return false;
        if (/^\d+\.\d+\.\d+\.\d+$/.test(h)) {
            const [a, b] = h.split(".").map(Number);
            if (a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31)) return false;
        }
        if (h.startsWith("[")) return false;
        return true;
    } catch {
        return false;
    }
}

export async function POST(req: Request) {
    const apiKey = req.headers.get("x-apimart-key");
    if (!apiKey) {
        return NextResponse.json({ error: { message: "Configura tu API Key de APIMart en Configuración API." } }, { status: 401 });
    }

    let payload: any;
    try {
        payload = await req.json();
    } catch {
        return NextResponse.json({ error: { message: "Solicitud inválida." } }, { status: 400 });
    }

    try {
        if (payload?.download) {
            const url = String(payload.download);
            if (!isPublicHttpsUrl(url)) {
                return NextResponse.json({ error: { message: "URL de imagen no permitida." } }, { status: 400 });
            }
            const res = await fetch(url);
            if (!res.ok) {
                return NextResponse.json({ error: { message: `No se pudo descargar la imagen (${res.status}).` } }, { status: 502 });
            }
            const mimeType = res.headers.get("content-type")?.split(";")[0] || "image/png";
            if (!mimeType.startsWith("image/")) {
                return NextResponse.json({ error: { message: "El archivo descargado no es una imagen." } }, { status: 502 });
            }
            const data = Buffer.from(await res.arrayBuffer()).toString("base64");
            return NextResponse.json({ mimeType, data });
        }

        const path = String(payload?.path || "");
        const method = payload?.method === "GET" ? "GET" : "POST";
        if (!ALLOWED_PATH.test(path)) {
            return NextResponse.json({ error: { message: "Endpoint de APIMart no permitido." } }, { status: 400 });
        }

        const upstream = await fetch(APIMART_BASE_URL + path, {
            method,
            headers: {
                Authorization: `Bearer ${apiKey}`,
                ...(method === "POST" ? { "Content-Type": "application/json" } : {}),
            },
            body: method === "POST" ? JSON.stringify(payload?.body ?? {}) : undefined,
        });
        const text = await upstream.text();
        return new NextResponse(text, {
            status: upstream.status,
            headers: { "Content-Type": upstream.headers.get("content-type") || "application/json" },
        });
    } catch (error: any) {
        console.error("APIMart proxy error:", error);
        return NextResponse.json({ error: { message: error?.message || "Error conectando con APIMart." } }, { status: 502 });
    }
}
