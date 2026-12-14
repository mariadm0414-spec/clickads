import crypto from "crypto";
import { META_PIXEL_ID, CLICKADS_PRICE, CLICKADS_CURRENCY, purchaseEventId } from "@/app/lib/metaPixel";

// API de Conversiones (CAPI) de Meta: manda el Purchase desde el servidor cuando Whop confirma el pago.
// Variables de entorno (Vercel, proyecto clickads):
// - META_CAPI_TOKEN (obligatoria): token de acceso de la API de Conversiones del píxel. Sin ella no se envía nada.
// - META_PIXEL_ID (opcional): si no está, se usa el mismo ID del píxel del navegador.
// - META_TEST_EVENT_CODE (opcional): código de "Probar eventos" de Meta, solo mientras se prueba.

const GRAPH_VERSION = "v25.0";
const SITE_URL = "https://clickads.tech";

const sha256 = (v: string) => crypto.createHash("sha256").update(v.trim().toLowerCase()).digest("hex");

type Dict = Record<string, unknown>;

// Whop puede mandar el monto como número, como texto ("27.00") o como objeto { amount: "27.00" }.
// Si viene en centavos (campo *_cents o un entero muy grande, p. ej. 2700) se divide entre 100.
export function whopAmount(data: Dict): number {
    const read = (v: unknown): number | null => {
        if (v && typeof v === "object" && "amount" in (v as Dict)) return read((v as Dict).amount);
        const n = typeof v === "string" ? parseFloat(v) : typeof v === "number" ? v : NaN;
        return Number.isFinite(n) && n > 0 ? n : null;
    };
    for (const key of ["final_amount_cents", "total_cents", "amount_cents", "amount_in_cents"]) {
        const n = read(data[key]);
        if (n !== null) return Math.round(n) / 100;
    }
    for (const key of ["usd_total", "total", "final_amount", "amount_charged", "subtotal", "amount"]) {
        const n = read(data[key]);
        if (n !== null) return Number.isInteger(n) && n >= 1000 ? n / 100 : n;
    }
    return CLICKADS_PRICE;
}

export type PurchaseInput = {
    paymentId: string;
    email?: string;
    fullName?: string;
    userId?: string;
    value: number;
    currency?: string;
    eventTime?: number; // segundos unix
};

// Arma el cuerpo que se manda a Meta (separado para poder probarlo sin enviar nada).
export function buildPurchasePayload(p: PurchaseInput, testEventCode?: string) {
    const userData: Dict = {};
    if (p.email) userData.em = [sha256(p.email)];
    if (p.fullName) {
        const parts = p.fullName.trim().split(/\s+/);
        if (parts[0]) userData.fn = [sha256(parts[0])];
        if (parts.length > 1) userData.ln = [sha256(parts[parts.length - 1])];
    }
    if (p.userId) userData.external_id = [sha256(p.userId)];

    const now = Math.floor(Date.now() / 1000);
    // Meta rechaza eventos de hace más de 7 días o del futuro: en ese caso usamos "ahora".
    const t = p.eventTime && p.eventTime <= now && now - p.eventTime < 6 * 86400 ? p.eventTime : now;

    const body: Dict = {
        data: [{
            event_name: "Purchase",
            event_time: t,
            event_id: purchaseEventId(p.paymentId),
            action_source: "website",
            event_source_url: `${SITE_URL}/gracias`,
            user_data: userData,
            custom_data: {
                value: Math.round(p.value * 100) / 100,
                currency: (p.currency || CLICKADS_CURRENCY).toUpperCase(),
                content_name: "ClickAds",
                content_ids: ["prod_HZ3q85u24J4Gd"],
                content_type: "product",
                num_items: 1,
                order_id: p.paymentId,
            },
        }],
    };
    if (testEventCode) body.test_event_code = testEventCode;
    return body;
}

// Envía el Purchase a Meta. Nunca lanza error: si algo falla lo deja en el log y sigue,
// para no romper el registro del comprador ni el correo de bienvenida.
export async function sendPurchaseToMeta(p: PurchaseInput): Promise<{ sent: boolean; detail: string }> {
    const token = process.env.META_CAPI_TOKEN;
    const pixelId = process.env.META_PIXEL_ID || META_PIXEL_ID;
    if (!token) {
        console.warn("Meta CAPI: falta META_CAPI_TOKEN, no se envió Purchase");
        return { sent: false, detail: "missing token" };
    }
    try {
        const res = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${pixelId}/events?access_token=${encodeURIComponent(token)}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(buildPurchasePayload(p, process.env.META_TEST_EVENT_CODE || undefined)),
            signal: AbortSignal.timeout(8000),
        });
        const text = await res.text();
        if (!res.ok) {
            console.error(`Meta CAPI: error ${res.status} ${text}`);
            return { sent: false, detail: `meta ${res.status}` };
        }
        console.log(`Meta CAPI: Purchase ${purchaseEventId(p.paymentId)} enviado ${text}`);
        return { sent: true, detail: text };
    } catch (err) {
        console.error("Meta CAPI: fallo al enviar", err);
        return { sent: false, detail: "fetch failed" };
    }
}
