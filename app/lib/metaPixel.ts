// Píxel de Meta de ClickAds (el mismo que tiene el producto ClickADS en Whop).
// El ID del píxel es público (se ve en el navegador); el token de CAPI NO va aquí,
// solo en las variables de entorno del servidor (META_CAPI_TOKEN en Vercel).
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "798070112984895";

// Precio del producto ClickAds en Whop (plan_ycgSfKGL5ZsIb).
export const CLICKADS_PRICE = 27;
export const CLICKADS_CURRENCY = "USD";

type Fbq = (...args: unknown[]) => void;

export function fbq(...args: unknown[]) {
    if (typeof window === "undefined") return;
    const f = (window as unknown as { fbq?: Fbq }).fbq;
    if (f) f(...args);
}

// El mismo event_id se usa en el navegador (/gracias) y en el servidor (webhook de Whop),
// así Meta junta los dos Purchase en uno solo.
export function purchaseEventId(paymentId: string) {
    return `whop_${paymentId}`;
}
