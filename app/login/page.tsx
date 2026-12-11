"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, Loader2, ArrowLeft } from "lucide-react";
import { supabase } from "@/app/lib/supabase";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();

    // Precarga el bundle del dashboard mientras la persona todavía está llenando
    // el formulario, para que al loguearse la entrada sea instantánea (sin esperar
    // a que Next.js recién ahí empiece a descargar/compilar la página).
    useEffect(() => {
        router.prefetch("/dashboard");
    }, [router]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (res.ok) {
                localStorage.setItem("clickads_user", JSON.stringify(data.user));
                // Guarda la sesión de Supabase para sincronizar los proyectos en la nube.
                if (data.session?.access_token && data.session?.refresh_token) {
                    try { await supabase.auth.setSession(data.session); } catch (e) { console.warn("No se pudo guardar la sesión de Supabase", e); }
                }
                // replace (no push): entra directo al dashboard sin dejar el login
                // en el historial, y ya venía precargado por el prefetch de arriba.
                router.replace("/dashboard");
            } else {
                setError(data.error || "Error al iniciar sesión");
                setIsLoading(false);
            }
        } catch (err) {
            setError("Ocurrió un error inesperado");
            setIsLoading(false);
        }
    };

    return (
        <div style={{ background: "#0C0D11", minHeight: "100vh", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
            <div style={{ maxWidth: 400, width: "100%" }}>
                <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, color: "#A6A8B6", textDecoration: "none", marginBottom: 32, fontSize: 14 }}>
                    <ArrowLeft size={16} /> Volver al Inicio
                </Link>

                <div style={{ textAlign: "center", marginBottom: 40 }}>
                    <img src="/brand/isotipo.svg" alt="ClickAds" style={{ width: 64, height: 64, margin: "0 auto 24px", display: "block" }} />
                    <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 8 }}>Únete a ClickAds</h1>
                    <p style={{ color: "#A6A8B6" }}>Ingresa a tu panel de ClickAds</p>
                </div>

                <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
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

                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        <label style={{ fontSize: 14, fontWeight: 600, color: "#D1D5DB" }}>Contraseña</label>
                        <div style={{ position: "relative" }}>
                            <Lock size={18} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "#8B8E9C" }} />
                            <input
                                required
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                style={{ width: "100%", background: "#101216", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "14px 14px 14px 48px", color: "#fff", outline: "none" }}
                            />
                        </div>
                        <Link href="/forgot-password" style={{ alignSelf: "flex-end", color: "#A6A8B6", textDecoration: "none", fontSize: 13, marginTop: 4 }}>
                            ¿Olvidaste tu contraseña?
                        </Link>
                    </div>

                    <button
                        disabled={isLoading}
                        type="submit"
                        style={{ background: "#6E38F7", color: "#fff", border: "none", padding: 16, borderRadius: 12, fontWeight: 600, boxShadow: "0 12px 32px rgba(110, 56, 247, 0.28)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 12 }}
                    >
                        {isLoading ? <Loader2 size={20} className="animate-spin" /> : "Iniciar Sesión"}
                    </button>

                    <p style={{ textAlign: "center", color: "#A6A8B6", fontSize: 14, marginTop: 8 }}>
                        ¿Aún no tienes cuenta? <Link href="/signup" style={{ color: "#A084FF", textDecoration: "none", fontWeight: 600 }}>Crea una hoy</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
