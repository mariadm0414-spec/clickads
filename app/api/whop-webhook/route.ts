import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import crypto from "crypto";
import { sendWelcomeEmail } from "@/app/lib/welcomeEmail";

export const dynamic = "force-dynamic";

// Webhook de Whop para ClickAds (mismo flujo que InfoBoost y que /api/hotmart-webhook):
// cuando alguien compra el producto ClickAds en Whop, se registra su correo en
// authorized_users con status 'active'.
//
// Variables de entorno (Vercel, proyecto clickads):
// - WHOP_WEBHOOK_SECRET: secreto que muestra Whop al crear el webhook. Si está, se verifica la firma.
// - WHOP_PRODUCT_ID (opcional): solo procesa compras de ese producto (prod_...).
// - RESEND_API_KEY / RESEND_FROM: correo de bienvenida (ver app/lib/welcomeEmail.ts).

const GRANT_EVENTS = ["payment.succeeded", "membership.activated", "membership.went_valid"];

function verifySignature(raw: string, headers: Headers, secret: string): boolean {
    const id = headers.get("webhook-id");
    const ts = headers.get("webhook-timestamp");
    const sigHeader = headers.get("webhook-signature");
    if (!id || !ts || !sigHeader) return false;
    // Rechaza eventos con más de 5 minutos de diferencia (anti-replay).
    if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
    const key = secret.startsWith("whsec_")
        ? Buffer.from(secret.slice(6), "base64")
        : Buffer.from(secret, "utf8");
    const expected = crypto.createHmac("sha256", key).update(`${id}.${ts}.${raw}`).digest("base64");
    return sigHeader.split(" ").some((part) => {
        const sig = part.split(",")[1] || "";
        return sig.length === expected.length &&
            crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
    });
}

export async function POST(req: Request) {
    const raw = await req.text();

    const secret = process.env.WHOP_WEBHOOK_SECRET;
    if (secret && !verifySignature(raw, req.headers, secret)) {
        console.warn("Whop webhook: firma inválida");
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    try {
        const body = JSON.parse(raw);
        const type: string = body.type || body.action || "";
        const data = body.data || {};

        if (!GRANT_EVENTS.includes(type)) {
            return NextResponse.json({ success: true, message: `Event ${type} ignored` });
        }

        const productId = data.product?.id || data.product_id || data.membership?.product?.id;
        const onlyProduct = process.env.WHOP_PRODUCT_ID;
        if (onlyProduct && productId && productId !== onlyProduct) {
            return NextResponse.json({ success: true, message: "Other product, skipped" });
        }

        const user = data.user || data.member?.user || data.membership?.user || {};
        const email: string | undefined = (user.email || data.email)?.toLowerCase().trim();
        const fullName: string | undefined = user.name || user.username;

        // Sin email no podemos registrar; respondemos 200 para que Whop no reintente.
        if (!email) {
            console.log(`Whop ${type}: sin email en el payload`);
            return NextResponse.json({ success: true, message: "Process skipped: no email" });
        }

        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        );

        const { error } = await supabase
            .from("authorized_users")
            .upsert({
                email,
                full_name: fullName || "Comprador Whop",
                status: "active",
            }, { onConflict: "email" });

        if (error) {
            console.error("Supabase Upsert Error:", error);
            throw error;
        }

        console.log(`Whop ${type}: acceso activo para ${email}`);

        // Correo de bienvenida una sola vez por compra (payment.succeeded), no en los eventos de membresía.
        if (type === "payment.succeeded") {
            await sendWelcomeEmail(email, fullName);
        }
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Whop Webhook Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
