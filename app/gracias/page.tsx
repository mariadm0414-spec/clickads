"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";
import MetaPixel from "@/app/components/MetaPixel";
import { CLICKADS_PRICE, CLICKADS_CURRENCY, purchaseEventId } from "@/app/lib/metaPixel";

// Página a la que Whop manda al comprador después de pagar.
// Whop agrega ?payment=pay_...&status=succeeded a la URL (también aceptamos payment_id o receipt_id).
// Si hay id de pago y el estado no es fallido/cancelado, dispara Purchase en el píxel con
// event_id "whop_<id>": el mismo que manda el servidor por CAPI desde /api/whop-webhook,
// así Meta cuenta una sola compra. Sin id de pago no se dispara Purchase.
// Después lleva al comprador a crear su cuenta en /signup.

type Estado = "cargando" | "ok" | "sin-pago" | "fallido";

const SIGNUP_DELAY_MS = 6000;

export default function GraciasPage() {
    const [estado, setEstado] = useState<Estado>("cargando");
    const [pixelEvents, setPixelEvents] = useState("");

    useEffect(() => {
        const q = new URLSearchParams(window.location.search);
        const status = (q.get("status") || "").toLowerCase();
        const rawId = q.get("payment") || q.get("payment_id") || q.get("receipt_id") || "";
        // Solo letras, números, guion y guion bajo: el id va dentro del script del píxel.
        const paymentId = /^[A-Za-z0-9_-]{4,100}$/.test(rawId) ? rawId : "";

        if (status === "failed" || status === "canceled" || status === "cancelled") {
            setEstado("fallido");
            return;
        }
        if (!paymentId) {
            setEstado("sin-pago");
            return;
        }
        const eventId = purchaseEventId(paymentId);
        setPixelEvents(
            `fbq('track','Purchase',{value:${CLICKADS_PRICE},currency:'${CLICKADS_CURRENCY}',content_name:'ClickAds',content_ids:['prod_HZ3q85u24J4Gd'],content_type:'product',num_items:1},{eventID:'${eventId}'});`
        );
        setEstado("ok");
    }, []);

    // Lleva a crear la cuenta unos segundos después (da tiempo a que el píxel envíe el evento).
    useEffect(() => {
        if (estado !== "ok" && estado !== "sin-pago") return;
        const t = setTimeout(() => { window.location.href = "/signup"; }, SIGNUP_DELAY_MS);
        return () => clearTimeout(t);
    }, [estado]);

    const fallido = estado === "fallido";

    return (
        <div style={{ background: "#0C0D11", minHeight: "100vh", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
            {/* El píxel se carga solo cuando ya sabemos si hay pago, para incluir el Purchase. */}
            {estado !== "cargando" && <MetaPixel onLoadEvents={pixelEvents} />}
            <div style={{ maxWidth: 440, width: "100%", textAlign: "center" }}>
                <div style={{ width: 80, height: 80, background: fallido ? "rgba(239,68,68,0.1)" : "rgba(16,185,129,0.1)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
                    {fallido
                        ? <AlertCircle size={40} style={{ color: "#F87171" }} />
                        : <CheckCircle2 size={40} style={{ color: "#3DD68C" }} />}
                </div>
                <h1 style={{ fontFamily: "var(--font-outfit)", fontSize: 32, fontWeight: 800, marginBottom: 16 }}>
                    {fallido ? "El pago no se completó" : "¡Gracias por tu compra!"}
                </h1>
                <p style={{ color: "#A6A8B6", lineHeight: 1.6, marginBottom: 32 }}>
                    {fallido
                        ? "No se hizo ningún cobro. Puedes intentarlo de nuevo cuando quieras."
                        : "Tu acceso a ClickAds ya está listo. Ahora crea tu cuenta con el mismo correo que usaste al pagar. Te llevamos en unos segundos…"}
                </p>
                <Link href={fallido ? "/#precio" : "/signup"} className="btn-primary"
                    style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#6E38F7", color: "#fff", padding: "16px 28px", borderRadius: 14, fontWeight: 700, textDecoration: "none" }}>
                    {fallido ? "Volver a intentar" : "Crear mi cuenta"} <ArrowRight size={18} />
                </Link>
            </div>
        </div>
    );
}
