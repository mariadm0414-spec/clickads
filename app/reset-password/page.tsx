"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, Lock, Loader2, ArrowLeft, CheckCircle2 } from "lucide-react";
import { supabase } from "@/app/lib/supabase";

export default function ResetPasswordPage() {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    // null = todavía verificando el enlace; true = enlace válido, listo para el form;
    // false = enlace inválido o vencido (hay que pedir uno nuevo).
    const [linkReady, setLinkReady] = useState<boolean | null>(null);
    const router = useRouter();

    useEffect(() => {
        // El enlace del correo de Supabase trae un error en el hash (#error=...)
        // cuando ya venció o ya se usó.
        const hash = window.location.hash;
        if (hash.includes("error=")) {
            setLinkReady(false);
            return;
        }

        // Si el link es válido, el cliente de Supabase detecta el token en la URL
        // (detectSessionInUrl, activado por defecto) y dispara este evento.
        const { data: listener } = supabase.auth.onAuthStateChange((event) => {
            if (event === "PASSWORD_RECOVERY") setLinkReady(true);
        });

        // Si para cuando montó este componente Supabase ya procesó el hash (puede
        // pasar en una recarga), hay sesión pero no vuelve a disparar el evento:
        // confirmamos directo con getSession.
        supabase.auth.getSession().then(({ data }) => {
            if (data.session) setLinkReady(true);
        });

        const timeout = setTimeout(() => setLinkReady((cur) => (cur === null ? false : cur)), 4000);

        return () => {
            listener.subscription.unsubscribe();
            clearTimeout(timeout);
        };
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (password.length < 6) {
            setError("La contraseña debe tener al menos 6 caracteres");
            return;
        }
        if (password !== confirmPassword) {
            setError("Las contraseñas no coinciden");
            return;
        }

        setIsLoading(true);
        try {
            const { error: updateError } = await supabase.auth.updateUser({ password });
            if (updateError) {
                setError(updateError.message || "No se pudo actualizar la contraseña");
                return;
            }
            setSuccess(true);
            await supabase.auth.signOut();
            setTimeout(() => router.push("/login"), 3000);
        } catch (err) {
            setError("Ocurrió un error inesperado. Intenta de nuevo.");
        } finally {
            setIsLoading(false);
        }
    };

    if (success) {
        return (
            <div style={{ background: "#030303", minHeight: "100vh", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
                <div style={{ maxWidth: 400, width: "100%", textAlign: "center" }}>
                    <div style={{ width: 80, height: 80, background: "rgba(16,185,129,0.1)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
                        <CheckCircle2 size={40} style={{ color: "#10B981" }} />
                    </div>
                    <h1 style={{ fontSize: 28, fontWeight: 900, marginBottom: 16 }}>¡Contraseña actualizada!</h1>
                    <p style={{ color: "#9CA3AF", lineHeight: 1.6, marginBottom: 32 }}>Te estamos redirigiendo al login...</p>
                    <Loader2 size={24} style={{ color: "#10B981", margin: "0 auto" }} className="animate-spin" />
                </div>
            </div>
        );
    }

    if (linkReady === false) {
        return (
            <div style={{ background: "#030303", minHeight: "100vh", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
                <div style={{ maxWidth: 400, width: "100%", textAlign: "center" }}>
                    <h1 style={{ fontSize: 28, fontWeight: 900, marginBottom: 16 }}>Este enlace ya no es válido</h1>
                    <p style={{ color: "#9CA3AF", lineHeight: 1.6, marginBottom: 32 }}>Puede que haya vencido o que ya lo hayas usado. Pide uno nuevo.</p>
                    <Link href="/forgot-password" style={{ color: "#EF4444", textDecoration: "none", fontWeight: 700 }}>Pedir un nuevo enlace</Link>
                </div>
            </div>
        );
    }

    return (
        <div style={{ background: "#030303", minHeight: "100vh", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
            <div style={{ maxWidth: 400, width: "100%" }}>
                <Link href="/login" style={{ display: "flex", alignItems: "center", gap: 8, color: "#9CA3AF", textDecoration: "none", marginBottom: 32, fontSize: 14 }}>
                    <ArrowLeft size={16} /> Volver al login
                </Link>

                <div style={{ textAlign: "center", marginBottom: 40 }}>
                    <div style={{ width: 64, height: 64, background: "rgba(239, 68, 68,0.1)", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                        <Sparkles size={32} style={{ color: "#EF4444" }} />
                    </div>
                    <h1 style={{ fontSize: 28, fontWeight: 900, marginBottom: 8 }}>Crea una contraseña nueva</h1>
                    <p style={{ color: "#9CA3AF" }}>Mínimo 6 caracteres.</p>
                </div>

                {linkReady === null ? (
                    <div style={{ textAlign: "center", padding: 40 }}>
                        <Loader2 size={28} className="animate-spin" style={{ color: "#EF4444" }} />
                        <p style={{ color: "#9CA3AF", marginTop: 16, fontSize: 13 }}>Verificando enlace...</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        {error && (
                            <div style={{ padding: "12px 16px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 12, color: "#F87171", fontSize: 14 }}>
                                {error}
                            </div>
                        )}

                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            <label style={{ fontSize: 14, fontWeight: 600, color: "#D1D5DB" }}>Contraseña nueva</label>
                            <div style={{ position: "relative" }}>
                                <Lock size={18} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "#6B7280" }} />
                                <input
                                    required
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    style={{ width: "100%", background: "#0D0D14", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "14px 14px 14px 48px", color: "#fff", outline: "none" }}
                                />
                            </div>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            <label style={{ fontSize: 14, fontWeight: 600, color: "#D1D5DB" }}>Confirmar contraseña</label>
                            <div style={{ position: "relative" }}>
                                <Lock size={18} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "#6B7280" }} />
                                <input
                                    required
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="••••••••"
                                    style={{ width: "100%", background: "#0D0D14", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "14px 14px 14px 48px", color: "#fff", outline: "none" }}
                                />
                            </div>
                        </div>

                        <button
                            disabled={isLoading}
                            type="submit"
                            style={{ background: "#EF4444", color: "#fff", border: "none", padding: 16, borderRadius: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 12 }}
                        >
                            {isLoading ? <Loader2 size={20} className="animate-spin" /> : "Guardar contraseña"}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
