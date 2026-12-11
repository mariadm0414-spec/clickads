/**
 * Cliente de APIMart (https://apimart.ai), el proveedor de IA que reemplaza a
 * la API de Google Gemini en ClickAds.
 *
 * - Texto: APIMart expone el "formato nativo de Gemini"
 *   (POST /v1beta/models/{model}:generateContent, mismo cuerpo y misma
 *   respuesta que Google), así que las llamadas de texto no cambian de forma.
 * - Imágenes (Nano Banana): APIMart usa su propia API asíncrona
 *   (POST /v1/images/generations → task_id, luego GET /v1/tasks/{id}). Este
 *   archivo la envuelve para que devuelva lo mismo que devolvía Gemini
 *   (`candidates[0].content.parts[0].inlineData`) y el resto de la app no
 *   tenga que cambiar su forma de leer la respuesta.
 *
 * La clave es la del usuario (Configuración API), nunca una clave escrita en
 * el código. Se envía como `Authorization: Bearer <clave>`.
 *
 * En el navegador se intenta primero llamar a APIMart directamente; si el
 * navegador lo bloquea (CORS / red), se usa el proxy propio /api/apimart.
 */

export const APIMART_BASE_URL = "https://api.apimart.ai";
/** Modelo de imagen por defecto (Nano Banana 2 = Gemini 3.1 Flash Image). */
export const APIMART_IMAGE_MODEL = "gemini-3.1-flash-image-preview";
/** Modelo de texto por defecto (formato nativo de Gemini en APIMart). */
export const APIMART_TEXT_MODEL = "gemini-2.5-flash";
/** Dónde crea el usuario su clave. */
export const APIMART_KEYS_URL = "https://apimart.ai/keys";

const SUPPORTED_RATIOS = ["1:1", "2:3", "3:2", "3:4", "4:3", "4:5", "5:4", "9:16", "16:9", "21:9", "1:4", "4:1", "1:8", "8:1"];
const POLL_INTERVAL_MS = 3000;
const POLL_TIMEOUT_MS = 4 * 60 * 1000;

const isBrowser = typeof window !== "undefined";
let browserNeedsProxy = false;

type Part = { text?: string; inlineData?: { mimeType?: string; data?: string } };

function sleep(ms: number) {
    return new Promise((r) => setTimeout(r, ms));
}

function jsonResponse(status: number, body: unknown): Response {
    return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function errorResponse(status: number, message: string): Response {
    // Misma forma de error que usaba Gemini: { error: { message } }
    return jsonResponse(status, { error: { code: status, message } });
}

/** Llama a un endpoint de APIMart (path empieza con /v1 o /v1beta). */
async function apimartRequest(apiKey: string, path: string, method: "GET" | "POST", body?: unknown): Promise<Response> {
    const init: RequestInit = {
        method,
        headers: {
            Authorization: `Bearer ${apiKey}`,
            ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
    };
    if (!isBrowser) return fetch(APIMART_BASE_URL + path, init);

    if (!browserNeedsProxy) {
        try {
            return await fetch(APIMART_BASE_URL + path, init);
        } catch (e) {
            if (!(e instanceof TypeError)) throw e;
            browserNeedsProxy = true; // CORS o red: a partir de ahora, vía proxy
        }
    }
    return fetch("/api/apimart", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-apimart-key": apiKey },
        body: JSON.stringify({ path, method, body }),
    });
}

function blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
    });
}

/** Descarga la imagen resultante y la devuelve en base64 (como hacía Gemini). */
async function downloadImage(url: string, apiKey: string): Promise<{ mimeType: string; data: string }> {
    if (url.startsWith("data:")) {
        const [header, data] = url.split(",");
        return { mimeType: header.match(/^data:(.*?);/)?.[1] || "image/png", data: data || "" };
    }
    if (!isBrowser) {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`No se pudo descargar la imagen de APIMart (${res.status})`);
        const buf = Buffer.from(await res.arrayBuffer());
        return { mimeType: res.headers.get("content-type")?.split(";")[0] || "image/png", data: buf.toString("base64") };
    }
    try {
        const res = await fetch(url);
        if (res.ok) {
            const blob = await res.blob();
            return { mimeType: blob.type || "image/png", data: await blobToBase64(blob) };
        }
    } catch {
        /* CORS: se intenta por el proxy */
    }
    const res = await fetch("/api/apimart", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-apimart-key": apiKey },
        body: JSON.stringify({ download: url }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.data) throw new Error(json?.error?.message || `No se pudo descargar la imagen de APIMart (${res.status})`);
    return { mimeType: json.mimeType || "image/png", data: json.data };
}

/** Busca una proporción (ej. "4:5") en la configuración o en el texto del prompt. */
function pickAspectRatio(explicit: string | undefined, prompt: string): string {
    if (explicit && SUPPORTED_RATIOS.includes(explicit)) return explicit;
    const re = /(\d{1,2})\s*:\s*(\d{1,2})/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(prompt))) {
        const ratio = `${m[1]}:${m[2]}`;
        if (SUPPORTED_RATIOS.includes(ratio)) return ratio;
    }
    if (/1080\s*x\s*1080|square|cuadrad/i.test(prompt)) return "1:1";
    if (/1080\s*x\s*1920|story|stories|reel/i.test(prompt)) return "9:16";
    return "auto";
}

function pickResolution(imageSize: string | undefined): string {
    const s = (imageSize || "").toUpperCase();
    return ["0.5K", "1K", "2K", "4K"].includes(s) ? s : "1K";
}

function isImageRequest(model: string, body: any): boolean {
    const modalities: string[] = body?.generationConfig?.responseModalities || body?.config?.responseModalities || [];
    return /image|banana/i.test(model) || modalities.map((m) => String(m).toUpperCase()).includes("IMAGE");
}

function collectParts(contents: any): Part[] {
    if (typeof contents === "string") return [{ text: contents }];
    const list = Array.isArray(contents) ? contents : [contents];
    const parts: Part[] = [];
    for (const c of list) {
        if (typeof c === "string") parts.push({ text: c });
        else if (c?.parts) parts.push(...c.parts);
        else if (c) parts.push(c);
    }
    return parts;
}

/** Genera una imagen con APIMart (envía, espera la tarea y descarga el resultado). */
export async function apimartGenerateImage(
    apiKey: string,
    opts: { prompt: string; images?: { mimeType?: string; data?: string }[]; model?: string; aspectRatio?: string; imageSize?: string }
): Promise<{ mimeType: string; data: string }> {
    let model = opts.model || APIMART_IMAGE_MODEL;
    if (!/image|banana/i.test(model)) model = APIMART_IMAGE_MODEL;

    const imageUrls = (opts.images || [])
        .filter((i) => i?.data)
        .slice(0, 14)
        .map((i) => (String(i.data).startsWith("data:") ? String(i.data) : `data:${i.mimeType || "image/jpeg"};base64,${i.data}`));

    const payload: Record<string, unknown> = {
        model,
        prompt: opts.prompt,
        size: pickAspectRatio(opts.aspectRatio, opts.prompt),
        resolution: pickResolution(opts.imageSize),
        n: 1,
    };
    if (imageUrls.length) payload.image_urls = imageUrls;

    const submit = await apimartRequest(apiKey, "/v1/images/generations", "POST", payload);
    const submitJson: any = await submit.json().catch(() => null);
    if (!submit.ok || submitJson?.error) {
        const err: any = new Error(submitJson?.error?.message || `Error de APIMart (${submit.status})`);
        err.status = submit.ok ? 500 : submit.status;
        throw err;
    }
    const taskId: string | undefined = submitJson?.data?.[0]?.task_id || submitJson?.data?.task_id;
    if (!taskId) throw new Error("APIMart no devolvió un task_id.");

    const started = Date.now();
    while (Date.now() - started < POLL_TIMEOUT_MS) {
        await sleep(POLL_INTERVAL_MS);
        const res = await apimartRequest(apiKey, `/v1/tasks/${encodeURIComponent(taskId)}?language=es`, "GET");
        const json: any = await res.json().catch(() => null);
        if (!res.ok) {
            if (res.status === 429 || res.status >= 500) continue; // reintenta en el siguiente ciclo
            const err: any = new Error(json?.error?.message || `Error de APIMart (${res.status})`);
            err.status = res.status;
            throw err;
        }
        const task = json?.data;
        const status = task?.status;
        if (status === "completed") {
            const img = task?.result?.images?.[0];
            const url = Array.isArray(img?.url) ? img.url[0] : img?.url;
            if (!url) throw new Error("APIMart no devolvió una imagen.");
            return downloadImage(url, apiKey);
        }
        if (status === "failed" || status === "cancelled") {
            const err: any = new Error(task?.error?.message || "APIMart no pudo generar la imagen.");
            err.status = 500;
            throw err;
        }
    }
    const err: any = new Error("APIMart tardó demasiado en generar la imagen. Intenta de nuevo.");
    err.status = 504;
    throw err;
}

/**
 * Sustituto de `fetch(urlDeGemini, { body })` para generateContent.
 * Recibe el mismo cuerpo que la API de Gemini y devuelve un Response con la
 * misma forma de respuesta (candidates / error), ahora servido por APIMart.
 */
export async function apimartFetch(apiKey: string, model: string, init: { body?: BodyInit | null; [k: string]: unknown }): Promise<Response> {
    if (!apiKey) return errorResponse(401, "Configura tu API Key de APIMart en Configuración API.");
    let body: any = {};
    try {
        body = typeof init.body === "string" ? JSON.parse(init.body) : {};
    } catch {
        return errorResponse(400, "Cuerpo de solicitud inválido.");
    }

    if (!isImageRequest(model, body)) {
        return apimartRequest(apiKey, `/v1beta/models/${encodeURIComponent(model)}:generateContent`, "POST", body);
    }

    try {
        const parts = collectParts(body.contents);
        const prompt = parts.map((p) => p.text).filter(Boolean).join("\n\n");
        const images = parts.filter((p) => p.inlineData?.data).map((p) => p.inlineData!);
        const imageConfig = body?.generationConfig?.imageConfig || {};
        const out = await apimartGenerateImage(apiKey, {
            prompt,
            images,
            model,
            aspectRatio: imageConfig.aspectRatio,
            imageSize: imageConfig.imageSize,
        });
        return jsonResponse(200, { candidates: [{ content: { role: "model", parts: [{ inlineData: out }] } }] });
    } catch (e: any) {
        return errorResponse(e?.status || 500, e?.message || "Error de APIMart");
    }
}

/**
 * Sustituto de `new GoogleGenAI({ apiKey })` para las rutas del servidor:
 * `ai.models.generateContent({ model, contents, config })` devuelve la misma
 * forma de respuesta que el SDK de Google (sin `.text` helper).
 */
export function apimartGenAI(apiKey: string) {
    return {
        models: {
            async generateContent(args: { model: string; contents: any; config?: any }): Promise<any> {
                const { responseModalities, imageConfig, ...generationConfig } = args.config || {};
                const body: any = { contents: Array.isArray(args.contents) && args.contents[0]?.parts ? args.contents : [{ role: "user", parts: collectParts(args.contents) }] };
                const gen = { ...generationConfig, ...(responseModalities ? { responseModalities } : {}), ...(imageConfig ? { imageConfig } : {}) };
                if (Object.keys(gen).length) body.generationConfig = gen;
                const res = await apimartFetch(apiKey, args.model, { body: JSON.stringify(body) });
                const json: any = await res.json().catch(() => null);
                if (!res.ok || json?.error) throw new Error(json?.error?.message || `Error de APIMart (${res.status})`);
                return json;
            },
        },
    };
}

/** Extrae el texto de una respuesta con forma de Gemini. */
export function apimartText(json: any): string {
    return (json?.candidates?.[0]?.content?.parts || []).map((p: Part) => p.text || "").join("");
}
