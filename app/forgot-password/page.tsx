"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Loader2, ArrowLeft, CheckCircle2 } from "lucide-react";
import { supabase } from "@/app/lib/supabase";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const redirectTo = `${window.location.origin}/reset-password`;
            await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo });
            // Siempre mostramos el mismo mensaje de éxito, exista o no esa cuenta,
            // para no revelar qué correos están registrados en ClickAds.
            setSent(true);
        } catch (err) {
            setError("Ocurrió un error inesperado. Intenta de nuevo en un momento.");
        } finally {
            setIsLoading(false);
        }
    };

    if (sent) {
        return (
            <div style={{ background: "#0C0D11", minHeight: "100vh", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
                <div style={{ maxWidth: 400, width: "100%", textAlign: "center" }}>
                    <div style={{ width: 80, height: 80, background: "rgba(16,185,129,0.1)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
                        <CheckCircle2 size={40} style={{ color: "#3DD68C" }} />
                    </div>
                    <h1 style={{ fontSize: 28, fontWeight: 900, marginBottom: 16 }}>Revisa tu correo</h1>
                    <p style={{ color: "#A6A8B6", lineHeight: 1.6, marginBottom: 32 }}>
                        Si <b style={{ color: "#D1D5DB" }}>{email}</b> está registrado en ClickAds, te acabamos de enviar un enlace para crear una contraseña nueva. Revisa también la carpeta de spam.
                    </p>
                    <Link href="/login" style={{ color: "#A084FF", textDecoration: "none", fontWeight: 600, fontSize: 14 }}>Volver al login</Link>
                </div>
            </div>
        );
    }

    return (
        <div style={{ background: "#0C0D11", minHeight: "100vh", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
            <div style={{ maxWidth: 400, width: "100%" }}>
                <Link href="/login" style={{ display: "flex", alignItems: "center", gap: 8, color: "#A6A8B6", textDecoration: "none", marginBottom: 32, fontSize: 14 }}>
                    <ArrowLeft size={16} /> Volver al login
                </Link>

                <div style={{ textAlign: "center", marginBottom: 40 }}>
                    <img src="/brand/isotipo.svg" alt="ClickAds" style={{ width: 64, height: 64, margin: "0 auto 24px", display: "block" }} />
                    <h1 style={{ fontSize: 28, fontWeight: 900, marginBottom: 8 }}>¿Olvidaste tu contraseña?</h1>
                    <p style={{ color: "#A6A8B6" }}>Escribe tu correo y te enviamos un enlace para crear una nueva.</p>
                </div>

                <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                    {error && (
                        <div style={{ padding: "12px 16px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 12, color: "#FF6B70", fontSize: 14 }}>
                            {error}
                        </div>
                    )}

                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        <label style={{ fontSize: 14, fontWeight: 600, color: "#D1D5DB" }}>Correo Electrónico</label>
                        <div style={{ position: "relative" }}>
                            <Mail size={18} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "#8B8E9C" }} />
                            <input
                                required
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="tu@email.com"
                                style={{ width: "100%", background: "#101216", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "14px 14px 14px 48px", color: "#fff", outline: "none" }}
                            />
                        </div>
                    </div>

                    <button
                        disabled={isLoading}
                        type="submit"
                        style={{ background: "#6E38F7", color: "#fff", border: "none", padding: 16, borderRadius: 12, fontWeight: 600, boxShadow: "0 12px 32px rgba(110, 56, 247, 0.28)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 12 }}
                    >
                        {isLoading ? <Loader2 size={20} className="animate-spin" /> : "Enviar enlace de recuperación"}
                    </button>
                </form>
            </div>
        </div>
    );
}
