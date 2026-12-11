"use client";

import { useState, useEffect, useRef, Fragment } from "react";
import Link from "next/link";
import { Sparkles, Zap, Shield, Clock, Brain, AlertCircle, ShoppingCart, MessageSquare, Plus, Database, Download } from "lucide-react";

// ── Constants ─────────────────────────────────────────────────────────────
const MONTHLY_CHECKOUT_URL = "https://pay.hotmart.com/T106966232V?off=3xpo3bon";
const ANNUAL_CHECKOUT_URL = "https://pay.hotmart.com/T106966232V?off=3xpo3bon";
const WHATSAPP_URL = "https://wa.link/pyi5n8";

// ── Components ─────────────────────────────────────────────────────────────

function FaqItem({ q, a }: { q: string; a: string }) {
    const [open, setOpen] = useState(false);
    return (
        <div style={{ background: "#101216", border: `1px solid ${open ? "rgba(110, 56, 247,0.35)" : "rgba(255,255,255,0.07)"}`, borderRadius: 16, overflow: "hidden", transition: "border-color 0.2s" }}>
            <button onClick={() => setOpen(!open)} style={{ width: "100%", background: "none", border: "none", color: open ? "#A084FF" : "#fff", fontFamily: "Inter, sans-serif", fontSize: 16, fontWeight: 600, textAlign: "left", padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, cursor: "pointer" }}>
                {q}
                <Plus size={20} style={{ color: "#A084FF", transition: "transform 0.25s", transform: open ? "rotate(45deg)" : "rotate(0deg)" }} />
            </button>
            <div style={{ maxHeight: open ? 300 : 0, overflow: "hidden", transition: "max-height 0.35s ease, padding 0.25s ease", padding: open ? "0 24px 20px" : "0 24px" }}>
                <p style={{ fontSize: 15, color: "#A6A8B6", lineHeight: 1.75 }}>{a}</p>
            </div>
        </div>
    );
}

function BeforeAfterSlider({
    before, after, beforeLabel = "FOTO CELULAR", afterLabel = "CREATIVO IA",
}: { before: string; after: string; beforeLabel?: string; afterLabel?: string }) {
    const [pos, setPos] = useState(50);
    const containerRef = useRef<HTMLDivElement>(null);
    const dragging = useRef(false);

    const clamp = (v: number) => Math.min(Math.max(v, 2), 98);
    const updatePos = (clientX: number) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        setPos(clamp(((clientX - rect.left) / rect.width) * 100));
    };

    useEffect(() => {
        let frame: number;
        let t = 0;
        const animate = () => {
            t += 0.02;
            setPos(50 + Math.sin(t) * 20);
            if (t < Math.PI * 1) frame = requestAnimationFrame(animate);
            else setPos(50);
        };
        const timeout = setTimeout(() => { frame = requestAnimationFrame(animate); }, 800);
        return () => { clearTimeout(timeout); cancelAnimationFrame(frame); };
    }, []);

    return (
        <div
            ref={containerRef}
            style={{ position: "relative", userSelect: "none", cursor: "ew-resize", borderRadius: 24, overflow: "hidden", boxShadow: "0 0 60px rgba(110, 56, 247,0.2)", aspectRatio: "4/5" }}
            onMouseMove={e => dragging.current && updatePos(e.clientX)}
            onMouseDown={e => { dragging.current = true; updatePos(e.clientX); }}
            onMouseUp={() => (dragging.current = false)}
            onMouseLeave={() => (dragging.current = false)}
            onTouchMove={e => updatePos(e.touches[0].clientX)}
            onTouchStart={e => updatePos(e.touches[0].clientX)}
        >
            <div style={{ position: "relative", width: "100%", height: "100%" }}>
                <img src={after} alt="Después" draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                <div style={{ position: "absolute", top: 16, right: 16, fontSize: 11, fontWeight: 900, letterSpacing: "0.1em", background: "rgba(110, 56, 247,0.85)", backdropFilter: "blur(6px)", color: "#fff", padding: "5px 12px", borderRadius: 100, zIndex: 10 }}>{afterLabel}</div>
            </div>
            <div style={{
                position: "absolute", inset: 0,
                clipPath: `inset(0 ${100 - pos}% 0 0)`,
                zIndex: 2,
            }}>
                <img src={before} alt="Antes" draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", filter: "saturate(0.55) brightness(0.82)" }} />
                <div style={{ position: "absolute", top: 16, left: 16, fontSize: 11, fontWeight: 900, letterSpacing: "0.1em", background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)", color: "#A6A8B6", padding: "5px 12px", borderRadius: 100, zIndex: 10 }}>{beforeLabel}</div>
            </div>
            <div style={{
                position: "absolute", top: 0, bottom: 0, left: `${pos}%`, width: 3, background: "#fff", boxShadow: "0 0 12px rgba(255,255,255,0.8)", transform: "translateX(-50%)", pointerEvents: "none", zIndex: 20,
            }}>
                <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: 44, height: 44, borderRadius: "50%", background: "#fff", boxShadow: "0 2px 16px rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, color: "#111", fontWeight: 900 }}>&#8644;</div>
            </div>
        </div>
    );
}

function NotificationToast() {
    const [visible, setVisible] = useState(false);
    const [current, setCurrent] = useState(0);
    const notifications = [
        { name: "Martha Caicedo", plan: "Plan PRO Mensual" },
        { name: "Juan Quintero", plan: "Plan PRO Mensual" },
        { name: "Patricia S.", plan: "Plan PRO Mensual" },
        { name: "Carlos Ruiz", plan: "Plan PRO Mensual" },
        { name: "Sofia Baena", plan: "Plan PRO Mensual" },
        { name: "Diego Lopez", plan: "Plan PRO Mensual" },
        { name: "Andrés G.", plan: "Plan PRO Mensual" },
        { name: "Laura M.", plan: "Plan PRO Mensual" }
    ];

    useEffect(() => {
        const showNext = () => {
            setCurrent(Math.floor(Math.random() * notifications.length));
            setVisible(true);
            setTimeout(() => setVisible(false), 5000);
        };
        const timer = setTimeout(showNext, 4000);
        const interval = setInterval(showNext, 18000);
        return () => { clearTimeout(timer); clearInterval(interval); };
    }, []);

    if (!visible) return null;

    return (
        <div style={{
            position: "fixed", bottom: 20, left: 20, zIndex: 10000,
            background: "rgba(13, 13, 20, 0.95)", backdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.1)", borderRadius: 16,
            padding: "12px 16px", display: "flex", alignItems: "center", gap: 12,
            boxShadow: "0 20px 40px rgba(0,0,0,0.5)", color: "#fff",
            maxWidth: 320, animation: "slideInLeft 0.5s ease-out"
        }}>
            <div style={{ width: 40, height: 40, background: "linear-gradient(135deg, #6E38F7, #4F46E5)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Zap size={20} color="#fff" />
            </div>
            <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
                    <span style={{ fontSize: 11, fontWeight: 800, color: "#A6A8B6" }}>Nuevo usuario</span>
                    <span style={{ fontSize: 9, color: "#6B6E7B" }}>Ahora</span>
                </div>
                <div style={{ fontSize: 13, color: "#D1D5DB", lineHeight: 1.3 }}>
                    <strong style={{ color: "#fff" }}>{notifications[current].name}</strong> acabo de comprar <strong style={{ color: "#A084FF" }}>"oferta pago unico"</strong>
                </div>
            </div>
            <style>{`
                @keyframes slideInLeft {
                    from { transform: translateX(-100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `}</style>
        </div>
    );
}

// ── Main Page ─────────────────────────────────────────────────────────────

export default function Home() {
    const [cupos, setCupos] = useState(6);
    useEffect(() => {
        if (cupos > 2) {
            const timer = setTimeout(() => {
                setCupos(c => c - 1);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [cupos]);

    return (
        <div style={{ background: "#0C0D11", minHeight: "100vh", color: "#fff", fontFamily: "'Inter', sans-serif", overflowX: "hidden", position: "relative" }}>
            <NotificationToast />
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
                * { box-sizing: border-box; margin: 0; padding: 0; }
                html { scroll-behavior: smooth; }
                .gradient-text { background: #A084FF; -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
                .btn-primary { background: #6E38F7; color: #fff; padding: 16px 32px; border-radius: 12px; font-weight: 700; text-decoration: none; display: inline-flex; transition: all 0.2s; align-items: center; gap: 8px; border: none; cursor: pointer; }
                .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 10px 30px rgba(110, 56, 247,0.4); }
                .btn-cta { font-size: 20px; padding: 24px 48px; border-radius: 20px; box-shadow: 0 0 40px rgba(110, 56, 247,0.3); }
                
                .pain-card { background: rgba(255, 68, 68, 0.03); border: 1px solid rgba(255, 68, 68, 0.1); border-radius: 24px; padding: 32px; transition: all 0.3s; }
                .pain-card:hover { border-color: rgba(255, 68, 68, 0.3); background: rgba(255, 68, 68, 0.06); }

                .feature-card { background: rgba(110, 56, 247,0.03); border: 1px solid rgba(110, 56, 247,0.1); border-radius: 24px; padding: 32px; transition: all 0.3s; }
                .feature-card:hover { border-color: rgba(110, 56, 247,0.3); background: rgba(110, 56, 247,0.06); }

                @media (max-width: 768px) {
                    .mobile-stack { 
                        display: flex !important; 
                        flex-direction: column !important; 
                        gap: 24px !important;
                    }
                    .mobile-grid-1 {
                        display: grid !important;
                        grid-template-columns: 1fr !important;
                        gap: 24px !important;
                    }
                    .mobile-hide { display: none !important; }
                    .mobile-text-center { text-align: center !important; }
                    .mobile-full { width: 100% !important; }
                    .mobile-full-padding { padding: 32px 20px !important; }
                    section { padding: 60px 20px !important; }
                    .hero-section { padding-top: 100px !important; }
                    .btn-cta { width: 100%; justify-content: center; padding: 20px !important; font-size: 18px !important; }
                    h1 { font-size: 32px !important; line-height: 1.2 !important; }
                    h2 { font-size: 26px !important; line-height: 1.2 !important; }
                    h3 { font-size: 22px !important; line-height: 1.2 !important; }
                    .scroll-card { width: 280px !important; height: 280px !important; }
                    .slider-container { width: 100% !important; max-width: 320px !important; margin: 0 auto !important; }
                    .hero-badge { white-space: normal !important; line-height: 1.4 !important; }
                }

                @keyframes scroll {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                @keyframes scroll-reverse {
                    0% { transform: translateX(-50%); }
                    100% { transform: translateX(0); }
                }
                .scroll-container {
                    display: flex;
                    width: max-content;
                    animation: scroll 40s linear infinite;
                }
                .scroll-container-reverse {
                    display: flex;
                    width: max-content;
                    animation: scroll-reverse 45s linear infinite;
                }
                .scroll-container:hover, .scroll-container-reverse:hover {
                    animation-play-state: paused;
                }
            `}</style>

            {/* Header */}
            <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000, background: "rgba(12, 13, 17,0.85)", backdropFilter: "blur(12px)", padding: "16px 24px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <img src="/logo.png" alt="AdsTools" style={{ height: 40, width: "auto" }} />
                        <span style={{ fontSize: 22, fontWeight: 900, letterSpacing: "-0.04em" }}>AdsTools</span>
                    </div>
                    <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                        <a href="#precio" className="btn-primary" style={{ padding: "10px 24px", fontSize: 14 }}>ACCEDER A LA APP</a>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="hero-section" style={{ padding: "120px 24px 40px", maxWidth: 1200, margin: "0 auto", textAlign: "center" }}>
                <div
                    className="hero-badge"
                    style={{ background: "rgba(110, 56, 247,0.1)", border: "1px solid rgba(110, 56, 247,0.2)", color: "#A084FF", fontSize: 12, fontWeight: 800, padding: "8px 20px", borderRadius: 100, display: "inline-block", marginBottom: 24, maxWidth: "100%" }}
                >
                    La APP #1 para Dropshipping & Ecommerce 🚀
                </div>
                <h1 style={{ fontSize: "clamp(40px, 8vw, 72px)", fontWeight: 900, lineHeight: 1.1, letterSpacing: "-0.05em", marginBottom: 32 }}>
                    Transforma tus fotos de celular en <br />
                    <span className="gradient-text">más de 100 creativos irresistibles</span><br />
                    que venden, ¡en solo 10 minutos!
                </h1>
                <p style={{ fontSize: 20, color: "#A6A8B6", maxWidth: 850, margin: "0 auto 48px", lineHeight: 1.6 }}>
                    Deja de pelear con Canva y diseñadores lentos. Genera imágenes listas para Meta Ads con los ángulos de venta que realmente convierten.<br /><br />
                    <strong style={{ color: "#fff" }}>Sin límites de creación. Úsala para todos tus productos.</strong>
                </p>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginBottom: 40, flexWrap: "wrap", position: "relative", zIndex: 10 }}>
                    <div style={{ display: "flex", alignItems: "center" }}>
                        {[
                            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
                            "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
                            "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop",
                            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop",
                            "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop"
                        ].map((img, i) => (
                            <img
                                key={i}
                                src={img}
                                alt="User"
                                style={{
                                    width: 36,
                                    height: 36,
                                    borderRadius: "50%",
                                    border: "2px solid #0C0D11",
                                    marginLeft: i === 0 ? 0 : -12,
                                    background: "#1F2937",
                                    objectFit: "cover"
                                }}
                            />
                        ))}
                    </div>
                    <div style={{ textAlign: "left" }}>
                        <div style={{ display: "flex", gap: 2, marginBottom: 2 }}>
                            {[1, 2, 3, 4, 5].map((i) => (
                                <span key={i} style={{ color: "#F59E0B", fontSize: 16 }}>★</span>
                            ))}
                        </div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: "#A6A8B6" }}>
                            <span style={{ color: "#A084FF" }}>+1,200</span> Dropshippers y dueños de Ecommerce ya escalan con <span style={{ color: "#fff" }}>AdsTools</span>
                        </div>
                    </div>
                </div>

                <div style={{ maxWidth: 800, margin: "0 auto 64px", borderRadius: 32, overflow: "hidden", boxShadow: "0 30px 60px rgba(110, 56, 247,0.15)", border: "1px solid rgba(110, 56, 247,0.2)" }}>
                    <div style={{ position: "relative", paddingBottom: "56.25%", height: 0 }}>
                        <iframe
                            src="https://www.youtube.com/embed/Iy-_RtiJW18"
                            style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: "none" }}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                        />
                    </div>
                </div>
                <div style={{ marginTop: 64, marginBottom: 64, textAlign: "center" }}>
                    <p style={{ fontSize: 12, fontWeight: 800, color: "#6B6E7B", letterSpacing: "0.2em", marginBottom: 32 }}>DESARROLLADO PARA</p>
                    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 48, flexWrap: "wrap", opacity: 0.8 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#A6A8B6" }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.04C6.5 2.04 2 6.53 2 12.06C2 17.06 5.66 21.21 10.44 21.96V14.96H7.9V12.06H10.44V9.85C10.44 7.34 11.93 5.96 14.22 5.96C15.31 5.96 16.45 6.15 16.45 6.15V8.62H15.19C13.95 8.62 13.56 9.39 13.56 10.18V12.06H16.34L15.89 14.96H13.56V21.96C18.34 21.21 22 17.06 22 12.06C22 6.53 17.5 2.04 12 2.04Z" /></svg>
                            <span style={{ fontSize: 15, fontWeight: 700 }}>Meta Ads</span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#A6A8B6" }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z" /></svg>
                            <span style={{ fontSize: 15, fontWeight: 700 }}>TikTok Ads</span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#A6A8B6" }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M21.58 7.19c-.23-.86-.91-1.54-1.77-1.77C18.25 5 12 5 12 5s-6.25 0-7.81.42c-.86.23-1.54.91-1.77 1.77C2 8.75 2 12 2 12s0 3.25.42 4.81c.23.86.91 1.54 1.77 1.77C5.75 19 12 19 12 19s6.25 0 7.81-.42c.86-.23 1.54-.91 1.77-1.77.42-1.56.42-4.81.42-4.81s0-3.25-.42-4.81zM10 15V9l5.2 3L10 15z" /></svg>
                            <span style={{ fontSize: 15, fontWeight: 700 }}>YouTube Ads</span>
                        </div>
                        <div style={{ background: "rgba(110, 56, 247,0.05)", border: "1px solid rgba(110, 56, 247,0.2)", padding: "10px 24px", borderRadius: 100, fontSize: 14, fontWeight: 700, color: "#A6A8B6" }}>
                            ⚡ <span style={{ color: "#A084FF" }}>+50,000</span> creativos generados
                        </div>
                    </div>
                    <p style={{ marginTop: 48, fontSize: 16, color: "#A6A8B6", maxWidth: 600, margin: "48px auto 0", lineHeight: 1.6 }}>
                        Esta es la única app del mercado que está entrenada bajo la <br />
                        <strong style={{ color: "#fff", borderBottom: "2px solid #6E38F7" }}>inteligencia artificial de Meta Andromeda</strong>
                    </p>
                </div>

                <div style={{ display: "flex", gap: 16, justifyContent: "center" }} className="mobile-stack">
                    <a href="#precio" className="btn-primary btn-cta">ACCEDER A LA APP</a>
                </div>

            </section>

            {/* Pain Points (Los Dolores) */}
            <section style={{ padding: "100px 24px", background: "#0C0D11" }}>
                <div style={{ maxWidth: 800, margin: "0 auto", textAlign: "center" }}>
                    <h2 style={{ fontSize: "clamp(32px, 5vw, 56px)", fontWeight: 900, marginBottom: 16 }}>¿Tienes un Ecommerce<br />o haces Dropshipping?</h2>
                    <p style={{ fontSize: 18, color: "#A6A8B6", marginBottom: 48, opacity: 0.8 }}>Entonces seguro te pasa esto...</p>

                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        {[
                            { icon: "🗓️", text: "Contratas un diseñador que se demora 8 dias para entregarte imagenes por lo cual no puedes testear todos los dias" },
                            { icon: "🎨", text: "Pasas todo el dia en canva" },
                            { icon: "📈", text: "Eres muy bueno haciendo ADS pero no creativos" },
                            { icon: "🤖", text: "Escribes un prompt en ChatGPT y te genera una imagen completamente diferente a lo que quieres" },
                            { icon: "❌", text: "ChatGPT y Gemini te dan imagenes básicas que no venden" },
                            { icon: "⏳", text: "Te enfocas mucho en crear imágenes y descuidas las otras áreas de tu negocio" },
                            { icon: "💰", text: "Debes pagarle 2 millones de pesos mensuales o más para pagarle a un diseñador. Dinero que puedes usar en Pauta" },
                        ].map((item, i) => (
                            <div
                                key={i}
                                style={{
                                    background: "#101216",
                                    border: "1px solid rgba(255,255,255,0.05)",
                                    borderRadius: 20,
                                    padding: "24px 32px",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 20,
                                    textAlign: "left"
                                }}
                            >
                                <span style={{ fontSize: 24 }}>{item.icon}</span>
                                <span style={{ fontSize: 18, fontWeight: 500, color: "#E5E7EB" }}>{item.text}</span>
                            </div>
                        ))}
                    </div>

                    <div style={{
                        marginTop: 64,
                        background: "rgba(255, 68, 68, 0.03)",
                        border: "1px solid rgba(255, 68, 68, 0.1)",
                        borderRadius: 32,
                        padding: "60px 40px"
                    }}>
                        <h3 style={{ fontSize: "clamp(24px, 4vw, 36px)", fontWeight: 800, lineHeight: 1.3 }}>
                            El problema no eres tú. <br />
                            <span style={{ color: "#FF4444", background: "rgba(255, 68, 68, 0.15)", padding: "0 10px", borderRadius: 8 }}>
                                El problema es que creativos mediocres no venden.
                            </span>
                        </h3>
                    </div>

                    {/* Secret Section */}
                    <div style={{ marginTop: 80, textAlign: "center" }}>
                        <div style={{ background: "rgba(110, 56, 247,0.1)", border: "1px solid rgba(110, 56, 247,0.2)", color: "#A084FF", fontSize: 10, fontWeight: 800, padding: "4px 12px", borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 24 }}>
                            <Zap size={10} /> LA CRUDA VERDAD
                        </div>
                        <h2 style={{ fontSize: "clamp(32px, 5vw, 56px)", fontWeight: 900, marginBottom: 16, lineHeight: 1.1 }}>El secreto de los Ecommerce y Dropshippers que más venden</h2>
                        <p style={{ fontSize: 20, color: "#A6A8B6", marginBottom: 48, opacity: 0.9 }}>
                            Los que más venden testean creativos nuevos <span style={{ color: "#A084FF", fontWeight: 800 }}>TODO EL TIEMPO.</span>
                        </p>

                        <div style={{ display: "flex", gap: 20, marginBottom: 48 }} className="mobile-stack">
                            {/* Reality Card */}
                            <div style={{
                                flex: 1,
                                background: "#101216",
                                border: "1px solid rgba(255,255,255,0.05)",
                                borderRadius: 24,
                                padding: 32,
                                textAlign: "left"
                            }}>
                                <span style={{ fontSize: 12, fontWeight: 800, color: "#A6A8B6", letterSpacing: "0.1em" }}>TU REALIDAD ACTUAL</span>
                                <p style={{ fontSize: 18, marginTop: 16, lineHeight: 1.5, color: "#E5E7EB" }}>
                                    Mientras tú tardas <span style={{ color: "#FF4444", fontWeight: 700 }}>3 horas</span> en un creativo...
                                </p>
                            </div>

                            {/* Competition Card */}
                            <div style={{
                                flex: 1,
                                background: "#101216",
                                border: "1px solid rgba(255,255,255,0.05)",
                                borderRadius: 24,
                                padding: 32,
                                textAlign: "left"
                            }}>
                                <span style={{ fontSize: 12, fontWeight: 800, color: "#A084FF", letterSpacing: "0.1em" }}>LA COMPETENCIA</span>
                                <p style={{ fontSize: 18, marginTop: 16, lineHeight: 1.5, color: "#E5E7EB" }}>
                                    Tu competencia ya lanzó <span style={{ color: "#3DD68C", fontWeight: 700 }}>20 creativos</span> nuevos al mercado.
                                </p>
                            </div>
                        </div>

                        <p style={{ fontSize: 18, color: "#A6A8B6", maxWidth: 750, margin: "0 auto", lineHeight: 1.6 }}>
                            Con <span style={{ color: "#fff", fontWeight: 700 }}>AdsTools</span>, vas a tener acceso al secreto mejor guardado de los que más facturan: <span style={{ color: "#A084FF", fontWeight: 800 }}>VOLUMEN de creativos + testeo constante.</span>
                        </p>
                    </div>

                    {/* Stats / Math Section */}
                    <div style={{ marginTop: 100 }}>
                        <div style={{
                            background: "linear-gradient(180deg, #101216 0%, #0C0D11 100%)",
                            border: "1px solid rgba(110, 56, 247,0.15)",
                            borderRadius: 40,
                            padding: "80px 40px",
                            textAlign: "center",
                            maxWidth: 900,
                            margin: "0 auto"
                        }}>
                            <h2 style={{ fontSize: "clamp(32px, 6vw, 52px)", fontWeight: 900, marginBottom: 24 }}>Necesitas 100 creativos.</h2>
                            <p style={{ fontSize: 20, color: "#A6A8B6", marginBottom: 40, fontWeight: 500 }}>
                                La matemática es simple: <span style={{ color: "#fff" }}>Solo 3 de cada 10 creativos la rompen.</span>
                            </p>

                            <div style={{
                                background: "rgba(12, 13, 17,0.5)",
                                border: "1px solid rgba(255,255,255,0.05)",
                                borderRadius: 24,
                                padding: "40px 20px",
                                marginBottom: 48
                            }}>
                                <p style={{ fontSize: 22, color: "#A6A8B6", marginBottom: 8, fontWeight: 600 }}>Si testeas 5, es lotería.</p>
                                <p style={{ fontSize: 28, fontWeight: 900, color: "#fff" }}>
                                    Si testeas 100, <span style={{ color: "#A084FF" }}>es estadística.</span>
                                </p>
                                <p style={{ fontSize: 20, color: "#A084FF", fontWeight: 700, marginTop: 4 }}>La rompes completamente.</p>
                            </div>

                            <a href="#precio" className="btn-primary" style={{ background: "#fff", color: "#0C0D11", padding: "18px 40px", borderRadius: 100, fontWeight: 900, fontSize: 18, border: "none", textDecoration: "none", display: "inline-flex" }}>
                                ACCEDER A LA APP
                            </a>
                        </div>
                    </div>

                    {/* Generic Tools Section */}
                    <div style={{ marginTop: 80, display: "flex", flexDirection: "column", gap: 24, maxWidth: 800, margin: "80px auto 0" }}>
                        <div style={{
                            background: "#101216",
                            border: "1px solid rgba(255, 68, 68, 0.1)",
                            borderRadius: 32,
                            padding: "60px 40px",
                            textAlign: "center"
                        }}>
                            <div style={{
                                width: 48,
                                height: 48,
                                borderRadius: "50%",
                                background: "rgba(255, 68, 68, 0.1)",
                                color: "#FF4444",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                margin: "0 auto 24px"
                            }}>
                                <AlertCircle size={24} />
                            </div>
                            <h3 style={{ fontSize: "clamp(24px, 4vw, 32px)", fontWeight: 800, marginBottom: 16 }}>
                                Herramientas Genéricas como ChatGPT = <span style={{ color: "#FF4444" }}>Creativos Genéricos</span>
                            </h3>
                            <p style={{ fontSize: 18, color: "#A6A8B6", lineHeight: 1.6, maxWidth: 600, margin: "0 auto" }}>
                                Canva, Midjourney, ChatGPT... todo lindo, pero nada vende. Porque no están diseñados para ads que conviertan.
                            </p>
                        </div>

                        <div style={{
                            background: "#101216",
                            border: "1px solid rgba(110, 56, 247,0.1)",
                            borderRadius: 32,
                            padding: "60px 40px",
                            textAlign: "center"
                        }}>
                            <blockquote style={{ fontSize: "clamp(20px, 3vw, 24px)", fontWeight: 700, fontStyle: "italic", marginBottom: 24, color: "#E5E7EB" }}>
                                "Mientras tú perfeccionas un diseño, <br className="mobile-hide" />
                                tu competencia ya testeó 50."
                            </blockquote>
                            <a href="#precio" style={{ color: "#A084FF", textDecoration: "none", fontWeight: 700, fontSize: 18, display: "inline-flex", alignItems: "center", gap: 8 }}>
                                Hay una forma mejor <span style={{ fontSize: 22 }}>→</span>
                            </a>
                        </div>
                    </div>
                </div>
            </section>





            {/* Deluxe Showcase Section */}
            <section style={{ padding: "80px 24px", background: "linear-gradient(180deg, #101216 0%, #0C0D11 100%)" }}>
                <div style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }} className="mobile-grid-1">
                    <div style={{ textAlign: "center" }}>
                        <div style={{ background: "rgba(110, 56, 247,0.1)", border: "1px solid rgba(110, 56, 247,0.2)", color: "#A084FF", fontSize: 10, fontWeight: 800, padding: "6px 16px", borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 24 }}>
                            <Sparkles size={12} /> GENERADOR DE IMÁGENES CON IA
                        </div>
                        <h2 style={{ fontSize: "clamp(32px, 5vw, 64px)", fontWeight: 900, lineHeight: 1.1, marginBottom: 32 }}>
                            Del celular <span className="gradient-text">al anuncio<br />de lujo</span> en segundos
                        </h2>
                        <p style={{ fontSize: 18, color: "#A6A8B6", lineHeight: 1.6, marginBottom: 40, margin: "0 auto 40px", maxWidth: 600 }}>
                            Sube la foto de tu producto, describe el estilo que quieres y nuestra IA genera **múltiples variaciones profesionales** listas para publicar en Meta Ads. Sin diseñador, sin Photoshop.
                        </p>

                        <div style={{ display: "flex", flexDirection: "column", gap: 20, marginBottom: 40, alignItems: "center" }}>
                            {[
                                { icon: "📸", text: "Foto de celular → Creativo de agencia" },
                                { icon: "🎨", text: "Fondos, estilos y ángulos automáticos" },
                                { icon: "⚡", text: "4 variaciones en menos de 30 segundos" },
                                { icon: "🔍", text: "Integrado con el módulo Espía" }
                            ].map((item, i) => (
                                <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 16, fontWeight: 600, color: "#E5E7EB" }}>
                                    <div style={{ color: "#A084FF" }}>✓</div> {item.text}
                                </div>
                            ))}
                        </div>

                        <div style={{ position: "relative", marginBottom: 40 }} className="slider-container">
                            <BeforeAfterSlider
                                before="/100ecom/antes-coffee.jpg"
                                after="/100ecom/coffee_final_ad.jpg"
                                beforeLabel="ANTES"
                                afterLabel="DESPUÉS IA"
                            />
                        </div>

                        <a href="#precio" className="btn-primary" style={{ padding: "18px 40px", borderRadius: 16, fontSize: 18, width: "100%", justifyContent: "center" }}>
                            ACCEDER A LA APP
                        </a>
                    </div>
                </div>
            </section>

            {/* UGC Video Showcase Section */}
            <section style={{ padding: "80px 24px", background: "linear-gradient(180deg, #0C0D11 0%, #101216 100%)" }}>
                <div style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }} className="mobile-grid-1">
                    
                    <div style={{ display: "flex", justifyContent: "center", order: 2 }} className="mobile-order-1">
                        <div style={{ width: "100%", maxWidth: 320, aspectRatio: "9/16", background: "#111", borderRadius: 32, border: "8px solid #1a1a1a", overflow: "hidden", position: "relative", boxShadow: "0 0 50px rgba(110, 56, 247, 0.2)" }}>
                            <img src="/100ecom/landing3.jpeg" alt="UGC Video Demo" style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.8 }} />
                            <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: 64, height: 64, background: "rgba(110, 56, 247, 0.9)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 0 30px rgba(110, 56, 247, 0.6)" }}>
                                <div style={{ width: 0, height: 0, borderTop: "12px solid transparent", borderBottom: "12px solid transparent", borderLeft: "20px solid #fff", marginLeft: 6 }}></div>
                            </div>
                        </div>
                    </div>

                    <div style={{ textAlign: "left", order: 1 }} className="mobile-order-2">
                        <div style={{ background: "rgba(110, 56, 247,0.1)", border: "1px solid rgba(110, 56, 247,0.2)", color: "#A084FF", fontSize: 10, fontWeight: 800, padding: "6px 16px", borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 24 }}>
                            <Zap size={12} /> GENERADOR DE VIDEOS UGC CON GROK
                        </div>
                        <h2 style={{ fontSize: "clamp(32px, 5vw, 64px)", fontWeight: 900, lineHeight: 1.1, marginBottom: 32 }}>
                            Guiones virales <span className="gradient-text">y videos UGC</span> al instante
                        </h2>
                        <p style={{ fontSize: 18, color: "#A6A8B6", lineHeight: 1.6, marginBottom: 40, margin: "0 auto 40px", maxWidth: 600 }}>
                            Integración exclusiva con Grok AI. Genera guiones persuasivos ultra-realistas y crea videos tipo UGC que conectan emocionalmente y detienen el scroll. Sin buscar actores.
                        </p>

                        <div style={{ display: "flex", flexDirection: "column", gap: 20, marginBottom: 40, alignItems: "flex-start" }}>
                            {[
                                { icon: "📝", text: "Guiones optimizados por Grok" },
                                { icon: "🤖", text: "Avatares IA ultra-realistas" },
                                { icon: "🎯", text: "Estructuras de venta comprobadas" },
                                { icon: "🚀", text: "Listos para escalar en TikTok" }
                            ].map((item, i) => (
                                <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 16, fontWeight: 600, color: "#E5E7EB" }}>
                                    <div style={{ color: "#A084FF" }}>✓</div> {item.text}
                                </div>
                            ))}
                        </div>

                        <a href="#precio" className="btn-primary" style={{ padding: "18px 40px", borderRadius: 16, fontSize: 18, width: "100%", justifyContent: "center" }}>
                            CREAR MIS VIDEOS UGC
                        </a>
                    </div>
                </div>
            </section>

            {/* The Solution */}
            <section style={{ padding: "100px 24px", textAlign: "center" }}>
                <h2 style={{ fontSize: "clamp(32px, 5vw, 64px)", fontWeight: 900, marginBottom: 16 }}>
                    La Solución: <span className="gradient-text">AdsTools</span>
                </h2>
                <p style={{ fontSize: 20, color: "#A6A8B6", marginBottom: 60, fontWeight: 500 }}>
                    Una APP de Volumen Extremo de Creativos para Productos Físicos
                </p>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24, maxWidth: 1200, margin: "0 auto 60px" }} className="mobile-grid-1">
                    {[
                        {
                            num: "01",
                            title: "1. Subes tu producto",
                            desc: "Carga la info básica, copy y branding. El sistema entiende tu oferta.",
                            icon: "📤"
                        },
                        {
                            num: "02",
                            title: "2. Elige estilos y ángulos",
                            desc: "Selecciona entre múltiples ángulos de venta probados psicológicamente.",
                            icon: "🎨"
                        },
                        {
                            num: "03",
                            title: "3. Descargas tu pack listo",
                            desc: "Obten +100 creativos optimizados para Meta Ads en minutos.",
                            icon: "📥"
                        }
                    ].map(step => (
                        <div key={step.num} style={{
                            background: "#101216",
                            border: "1px solid rgba(110, 56, 247,0.1)",
                            borderRadius: 32,
                            padding: 40,
                            textAlign: "center",
                            position: "relative",
                            overflow: "hidden"
                        }}>
                            <div style={{ position: "absolute", top: 10, right: 20, fontSize: 80, fontWeight: 900, color: "rgba(255,255,255,0.02)", lineHeight: 1 }}>{step.num}</div>
                            <div style={{ background: "rgba(110, 56, 247,0.15)", color: "#A084FF", width: 44, height: 44, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, marginBottom: 24, margin: "0 auto 24px" }}>{step.icon}</div>
                            <h4 style={{ fontSize: 22, fontWeight: 800, marginBottom: 16, color: "#fff" }}>{step.title}</h4>
                            <p style={{ fontSize: 16, color: "#A6A8B6", lineHeight: 1.6 }}>{step.desc}</p>
                        </div>
                    ))}
                </div>

                <div style={{
                    background: "rgba(110, 56, 247,0.05)",
                    border: "1px solid rgba(110, 56, 247,0.2)",
                    borderRadius: 32,
                    padding: "48px 24px",
                    maxWidth: 800,
                    margin: "0 auto"
                }}>
                    <p style={{ fontSize: "clamp(20px, 3vw, 28px)", fontWeight: 800 }}>
                        Genera <span style={{ color: "#fff" }}>100 creativos estáticos</span> en <span style={{ color: "#A084FF" }}>~10 minutos.</span><br />
                        Listos para testear en <span style={{ color: "#A084FF" }}>Meta Ads.</span>
                    </p>
                </div>

                <div style={{ display: "flex", gap: 16, maxWidth: 800, margin: "24px auto 0" }} className="mobile-stack">
                    {[
                        { val: "100+", label: "CREATIVOS" },
                        { val: "10 Min", label: "TIEMPO PROMEDIO" },
                        { val: "5+", label: "ÁNGULOS DE VENTA" }
                    ].map(stat => (
                        <div key={stat.label} style={{
                            flex: 1,
                            background: "rgba(13,13,20,0.5)",
                            border: "1px solid rgba(255,255,255,0.05)",
                            borderRadius: 20,
                            padding: "24px 16px",
                            textAlign: "center"
                        }}>
                            <div style={{ fontSize: 32, fontWeight: 900, color: "#fff", marginBottom: 4 }}>{stat.val}</div>
                            <div style={{ fontSize: 10, fontWeight: 800, color: "#6B6E7B", letterSpacing: "0.1em" }}>{stat.label}</div>
                        </div>
                    ))}
                </div>

                {/* Testimonials Section */}
                <div style={{ marginTop: 80, textAlign: "center" }}>
                    <h2 style={{ fontSize: "clamp(32px, 6vw, 56px)", fontWeight: 900, marginBottom: 16 }}>Resultados reales de <span className="gradient-text">personas reales</span></h2>
                    <p style={{ fontSize: 18, color: "#A6A8B6", marginBottom: 32, opacity: 0.7 }}>Mira cómo otros ya están escalando con AdsTools.</p>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 32, maxWidth: 1200, margin: "0 auto" }}>
                        {[
                            {
                                id: "Fcv-TIg_jjk",
                                name: "Julian",
                                role: "CEO de Plant PWR",
                                title: "Testimonio Julian"
                            },
                            {
                                id: "gN3GnIJfPmI",
                                name: "Sofia Baena",
                                role: "CEO de varios Ecommerce",
                                title: "Testimonio Sofia Baena"
                            }
                        ].map((video, idx) => (
                            <div key={idx} style={{ background: "#101216", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 32, padding: 24, textAlign: "left" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                                    <div>
                                        <h4 style={{ fontSize: 18, fontWeight: 800, color: "#fff" }}>{video.title}</h4>
                                        <p style={{ fontSize: 12, color: "#A084FF", fontWeight: 700 }}>{video.name} - {video.role}</p>
                                    </div>
                                    <MessageSquare size={20} color="rgba(255,255,255,0.3)" />
                                </div>
                                <div style={{ position: "relative", borderRadius: 20, overflow: "hidden", aspectRatio: "9/16", background: "#000" }}>
                                    <iframe
                                        width="100%"
                                        height="100%"
                                        src={`https://www.youtube.com/embed/${video.id}`}
                                        title={video.title}
                                        frameBorder="0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                        allowFullScreen
                                        style={{ border: "none" }}
                                    ></iframe>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div style={{ marginTop: 120 }}>
                    <h2 style={{ fontSize: "clamp(32px, 5vw, 56px)", fontWeight: 900, marginBottom: 16 }}>
                        Ok, pero... ¿qué hace a esto distinto?
                    </h2>
                    <p style={{ fontSize: 18, color: "#A6A8B6", marginBottom: 60, opacity: 0.8 }}>
                        La diferencia no es "usar IA". La diferencia es el <span style={{ color: "#fff", fontWeight: 700 }}>mecanismo:</span>
                    </p>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24, maxWidth: 1200, margin: "0 auto" }} className="mobile-grid-1">
                        {[
                            {
                                icon: "🏭",
                                title: "1) Volumen industrial",
                                desc: "100 creativos en minutos (no en días). Tu semana de testing aparece de golpe. Olvídate del cuello de botella creativo."
                            },
                            {
                                icon: "📐",
                                title: "2) Multi-ángulo real",
                                desc: "No te tira variaciones cosméticas. Te genera ángulos distintos: dolor, deseo, objeción, transformación, urgencia."
                            },
                            {
                                icon: "📦",
                                title: "3) Diseñado para productos fisicos",
                                desc: "Para Ecommerce o Dropshipping. Productos fisicos que se venden con claridad + promesa + prueba + emoción. No son diseños simples que no convierten."
                            }
                        ].map((item, i) => (
                            <div key={i} style={{
                                background: "#101216",
                                border: "1px solid rgba(255,255,255,0.05)",
                                borderRadius: 32,
                                padding: 40,
                                textAlign: "center"
                            }}>
                                <div style={{ background: "rgba(110, 56, 247,0.1)", color: "#A084FF", width: 44, height: 44, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, marginBottom: 24, margin: "0 auto 24px" }}>{item.icon}</div>
                                <h4 style={{ fontSize: 22, fontWeight: 800, marginBottom: 16, color: "#fff" }}>{item.title}</h4>
                                <p style={{ fontSize: 15, color: "#A6A8B6", lineHeight: 1.6 }}>{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* WhatsApp Testimonials Section */}
                <div style={{ marginTop: 80, marginBottom: 40, textAlign: "center" }}>
                    <div style={{ background: "rgba(16, 185, 129, 0.1)", border: "1px solid rgba(16, 185, 129, 0.2)", color: "#3DD68C", fontSize: 10, fontWeight: 800, padding: "6px 16px", borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 24 }}>
                        🙌 Resultados Reales
                    </div>
                    <h2 style={{ fontSize: "clamp(32px, 6vw, 56px)", fontWeight: 900, marginBottom: 40 }}>Lo que dicen los grupos de WhatsApp</h2>

                    <div style={{ maxWidth: "100%", overflow: "hidden", position: "relative" }}>
                        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 150, background: "linear-gradient(to right, #0C0D11, transparent)", zIndex: 2, pointerEvents: "none" }}></div>
                        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 150, background: "linear-gradient(to left, #0C0D11, transparent)", zIndex: 2, pointerEvents: "none" }}></div>

                        <div className="scroll-container" style={{ gap: 24, padding: "20px 0" }}>
                            {[
                                "IMG_8120.jpg", "IMG_8121.jpg", "IMG_8146.jpg", "IMG_8151.jpg", "IMG_8153.jpg",
                                "IMG_8120.jpg", "IMG_8121.jpg", "IMG_8146.jpg", "IMG_8151.jpg", "IMG_8153.jpg" // Duplicated for seamless loop
                            ].map((img, i) => (
                                <div key={i} className="scroll-card" style={{
                                    width: 450,
                                    height: 450,
                                    flexShrink: 0,
                                    borderRadius: 32,
                                    overflow: "hidden",
                                    border: "1px solid rgba(255,255,255,0.1)",
                                    background: "#101216",
                                    boxShadow: "0 20px 40px rgba(0,0,0,0.3)"
                                }}>
                                    <img src={`/testimonials/${img}`} alt="WhatsApp Testimonial" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Everything Included Section */}
                <div style={{ marginTop: 140, textAlign: "center" }}>
                    <h2 style={{ fontSize: "clamp(32px, 6vw, 56px)", fontWeight: 900, marginBottom: 16 }}>Todo Lo Que Incluye Tu Acceso</h2>
                    <p style={{ fontSize: 18, color: "#A6A8B6", marginBottom: 64, opacity: 0.7 }}>El sistema completo para escalar tu operación creativa.</p>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, maxWidth: 1100, margin: "0 auto" }} className="mobile-grid-1">
                        {[
                            {
                                num: "1",
                                title: "Generador de Volumen Industrial",
                                desc: "Acceso instantáneo a la herramienta que crea 100 creativos en un click. Olvídate de esperar días por diseños o depender de la 'inspiración'. Tu semana de testing aparece de golpe, lista para subir a Meta Ads.",
                                icon: <Zap size={20} />
                            },
                            {
                                num: "2",
                                title: "El Angle-Splitter Automático",
                                desc: "No solo cambia colores. El sistema genera variantes basadas en psicología de ventas: dolor, deseo, objeción, transformación, urgencia, autoridad.",
                                icon: <Plus size={20} />
                            },
                            {
                                num: "3",
                                title: "Base de Conocimiento Integrada",
                                desc: "Sube tu copy, tu branding, tu tono de voz. El sistema aprende tu marca y genera creativos que suenan como tú, manteniendo la coherencia visual y verbal.",
                                icon: <Database size={20} />
                            },
                            {
                                num: "4",
                                title: "Exportación Directa a Meta Ads",
                                desc: "Descarga todos los creativos en formato optimizado para Meta Ads (4:5 y 9:16). Sin retoques, sin conversiones, sin pasos extra. De la herramienta a la campaña.",
                                icon: <Download size={20} />
                            }
                        ].map((item, i) => (
                            <div key={i} style={{
                                background: "#101216",
                                border: "1px solid rgba(255,255,255,0.05)",
                                borderRadius: 32,
                                padding: "40px 32px",
                                textAlign: "center"
                            }}>
                                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, marginBottom: 20 }}>
                                    <div style={{ background: "rgba(110, 56, 247,0.1)", color: "#A084FF", width: 44, height: 44, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                        {item.icon}
                                    </div>
                                    <div>
                                        <div style={{ fontSize: 10, fontWeight: 800, color: "#A084FF", letterSpacing: "0.1em", textTransform: "uppercase" }}>Componente #{item.num}</div>
                                        <h4 style={{ fontSize: 20, fontWeight: 800, color: "#fff" }}>{item.title}</h4>
                                    </div>
                                </div>
                                <p style={{ fontSize: 15, color: "#A6A8B6", lineHeight: 1.6 }}>{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Gallery Section */}
            <section style={{ padding: "100px 24px" }}>

                {/* Gallery Section */}
                <div style={{ marginTop: 80, textAlign: "center" }}>
                    <h2 style={{ fontSize: "clamp(32px, 6vw, 56px)", fontWeight: 900, marginBottom: 16 }}>
                        Estos son algunos de los 100 creativos que puedes lograr en 10 minutos
                    </h2>
                    <p style={{ fontSize: 18, color: "#A6A8B6", marginBottom: 40, opacity: 0.7 }}>
                        Ejemplos reales de usuarios de la plataforma: Imágenes de alto impacto creadas en tiempo récord, listas para Meta Ads
                    </p>

                    <div style={{ maxWidth: 1400, margin: "0 auto", overflow: "hidden", position: "relative" }}>
                        {/* Gradient Fades for Smooth Scroll Appearance */}
                        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 200, background: "linear-gradient(to right, #0C0D11, transparent)", zIndex: 2, pointerEvents: "none" }}></div>
                        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 200, background: "linear-gradient(to left, #0C0D11, transparent)", zIndex: 2, pointerEvents: "none" }}></div>

                        {/* Row 1 - Direct */}
                        <div className="scroll-container" style={{ gap: 20, marginBottom: 20 }}>
                            {[
                                "melatonina_1774495323718 2.jpg", "pesitas_1774498387335.jpg", "muimia_1774418282240.jpg", "100Ecom_Creativo_1.png",
                                "pet_1774458298307.jpg", "instax_1774496370890.jpg", "melatonina_1774495537782.jpg", "petpwr_1774305718054.jpg",
                                "melatonina_1774495894959.jpg", "pet_1774416065704.jpg", "melatonina_1774495323718.jpg", "muimia_1774418952190.jpg",
                                "pesitas_1774498457160.jpg", "melatonina_1774495894959 2.jpg", "melatonina_1774495537782 2.jpg",
                                // Duplicate for infinite effect
                                "melatonina_1774495323718 2.jpg", "pesitas_1774498387335.jpg", "muimia_1774418282240.jpg", "100Ecom_Creativo_1.png",
                                "pet_1774458298307.jpg", "instax_1774496370890.jpg", "melatonina_1774495537782.jpg", "petpwr_1774305718054.jpg",
                                "melatonina_1774495894959.jpg", "pet_1774416065704.jpg", "melatonina_1774495323718.jpg", "muimia_1774418952190.jpg",
                                "pesitas_1774498457160.jpg", "melatonina_1774495894959 2.jpg", "melatonina_1774495537782 2.jpg"
                            ].map((img, i) => (
                                <div key={`r1-${i}`} className="scroll-card" style={{ borderRadius: 24, overflow: "hidden", height: 320, width: "auto", flexShrink: 0, background: "#101216", border: "1px solid rgba(255,255,255,0.05)" }}>
                                    <img src={`/imagenes-creadas/${img}`} alt="Creativo" style={{ width: "auto", height: "100%", objectFit: "contain" }} />
                                </div>
                            ))}
                        </div>

                        {/* Row 2 - Reverse */}
                        <div className="scroll-container-reverse" style={{ gap: 20 }}>
                            {[
                                "100Ecom_Creativo_4.png", "termo_1774497836306.jpg", "vit_1774496939536.jpg", "termo_1774497274088.jpg",
                                "100Ecom_Creativo_2.png", "vit_1774497060412.jpg", "termo_1774497943422.jpg", "100Ecom_Creativo_5.png",
                                "termo_1774498053258.jpg", "vit_1774496724268.jpg", "termo_1774497427714.jpg", "100Ecom_Creativo_3.png",
                                "termo_1774497246871.jpg", "vit_1774496841694.jpg", "termo_1774498156869.jpg", "termo_1774497774142.jpg",
                                // Duplicate for infinite effect
                                "100Ecom_Creativo_4.png", "termo_1774497836306.jpg", "vit_1774496939536.jpg", "termo_1774497274088.jpg",
                                "100Ecom_Creativo_2.png", "vit_1774497060412.jpg", "termo_1774497943422.jpg", "100Ecom_Creativo_5.png",
                                "termo_1774498053258.jpg", "vit_1774496724268.jpg", "termo_1774497427714.jpg", "100Ecom_Creativo_3.png",
                                "termo_1774497246871.jpg", "vit_1774496841694.jpg", "termo_1774498156869.jpg", "termo_1774497774142.jpg"
                            ].map((img, i) => (
                                <div key={`r2-${i}`} className="scroll-card" style={{ borderRadius: 24, overflow: "hidden", height: 320, width: "auto", flexShrink: 0, background: "#101216", border: "1px solid rgba(255,255,255,0.05)" }}>
                                    <img src={`/imagenes-creadas/${img}`} alt="Creativo" style={{ width: "auto", height: "100%", objectFit: "contain" }} />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bonus Section */}
                <div style={{ marginTop: 140, textAlign: "center" }}>
                    <h2 style={{ fontSize: "clamp(32px, 6vw, 56px)", fontWeight: 900, marginBottom: 16 }}>Pero eso no es todo...</h2>
                    <p style={{ fontSize: 18, color: "#A6A8B6", marginBottom: 64, opacity: 0.7 }}>También recibes estos <span style={{ color: "#A084FF", fontWeight: 800 }}>BONUS GRATIS</span> al unirte hoy.</p>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, maxWidth: 1100, margin: "0 auto" }} className="mobile-grid-1">
                        {[
                            {
                                num: "1",
                                title: "Plantillas de Copy para Ads",
                                desc: "+50 plantillas de copy probadas para productos digitales. Solo copiar, pegar y adaptar.",
                                val: "$37",
                                icon: <MessageSquare size={20} />
                            },
                            {
                                num: "2",
                                title: "Guía de Ángulos de Venta",
                                desc: "El framework completo para encontrar los ángulos que más venden en tu nicho.",
                                val: "$17",
                                icon: <Zap size={20} />
                            },
                            {
                                num: "3",
                                title: "Acceso a Comunidad Privada",
                                desc: "Grupo exclusivo de dueños de ECommerce y Dropshipping compartiendo resultados y estrategias.",
                                val: "$12",
                                icon: <ShoppingCart size={20} />
                            },
                            {
                                num: "4",
                                title: "Updates de por Vida",
                                desc: "Cada nueva función, template y mejora que agreguemos. Sin costo extra. Para siempre.",
                                val: "Incalculable",
                                icon: <Sparkles size={20} />
                            }
                        ].map((item, i) => (
                            <div key={i} style={{
                                background: "#101216",
                                border: "1px solid rgba(110, 56, 247,0.1)",
                                borderRadius: 32,
                                padding: "40px 32px",
                                textAlign: "center"
                            }}>
                                <div style={{ display: "flex", justifyContent: "center", gap: 24, marginBottom: 20 }}>
                                    <div style={{ background: "rgba(110, 56, 247,0.1)", color: "#A084FF", width: 44, height: 44, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                        {item.icon}
                                    </div>
                                    <div style={{ fontSize: 10, fontWeight: 800, color: "#A084FF", letterSpacing: "0.1em" }}>BONUS #{item.num}</div>
                                </div>
                                <h4 style={{ fontSize: 20, fontWeight: 800, color: "#fff", marginBottom: 12 }}>{item.title}</h4>
                                <p style={{ fontSize: 15, color: "#A6A8B6", lineHeight: 1.6, marginBottom: 20 }}>{item.desc}</p>
                                <div style={{ fontSize: 14, color: "#6B6E7B" }}>Valor: <span style={{ color: "#fff", fontWeight: 700 }}>{item.val}</span></div>
                            </div>
                        ))}
                    </div>

                    {/* SUPER BONUS EXTRA */}
                    <div style={{
                        marginTop: 40,
                        background: "linear-gradient(135deg, rgba(110, 56, 247,0.15) 0%, rgba(110, 56, 247,0.05) 100%)",
                        border: "1px solid #6E38F7",
                        borderRadius: 32,
                        padding: "48px 32px",
                        maxWidth: 1100,
                        margin: "40px auto 0",
                        textAlign: "center",
                        position: "relative",
                        overflow: "hidden"
                    }}>
                        <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: "100%", height: "100%", background: "radial-gradient(ellipse 60% 60% at 50% 0%, rgba(110, 56, 247,0.2) 0%, transparent 70%)", pointerEvents: "none" }}></div>
                        <div style={{ position: "relative", zIndex: 2 }}>
                            <div style={{ background: "#6E38F7", color: "#fff", fontSize: 12, fontWeight: 900, padding: "6px 16px", borderRadius: 100, display: "inline-block", marginBottom: 20, boxShadow: "0 0 20px rgba(110, 56, 247,0.5)" }}>SUPER BONUS EXTRA (VALORADO EN $199 USD)</div>
                            <h3 style={{ fontSize: "clamp(24px, 4vw, 36px)", fontWeight: 900, color: "#fff", marginBottom: 16 }}>
                                Análisis e Investigación de Mercado <span className="gradient-text">Nivel Dios</span>
                            </h3>
                            <p style={{ fontSize: "clamp(16px, 2vw, 19px)", color: "#D1D5DB", lineHeight: 1.6, maxWidth: 850, margin: "0 auto", fontWeight: 500 }}>
                                Olvídate de adivinar cómo vender. Solo dinos qué producto tienes y nuestra Inteligencia Artificial creará un <strong>reporte colosal de 30 capítulos en 30 segundos</strong> listos para descargar en PDF.
                            </p>
                            <p style={{ fontSize: "clamp(14px, 1.5vw, 16px)", color: "#A084FF", lineHeight: 1.6, maxWidth: 700, margin: "20px auto 0", fontWeight: 700 }}>
                                Descubre los mayores dolores, sueños ocultos, objeciones y ángulos exactos para hacer <span style={{ color: "#fff", textDecoration: "underline" }}>que tu cliente sienta que le lees la mente.</span>
                            </p>
                        </div>
                    </div>
                </div>
            </section>







            {/* Pricing Section */}
            <section style={{ padding: "120px 24px", background: "linear-gradient(to bottom, #0C0D11, #0A0A0F)", scrollMarginTop: "100px" }} id="precio">
                <div style={{ maxWidth: 1100, margin: "0 auto", textAlign: "center" }}>
                    <h2 style={{ fontSize: "clamp(32px, 5vw, 48px)", fontWeight: 900, marginBottom: 16 }}>Empieza a escalar tu Ecommerce hoy</h2>
                    <p style={{ fontSize: 18, color: "#A6A8B6", marginBottom: 64 }}>Acceso inmediato a todas las herramientas. Sin contratos.</p>

                    {/* Inclusion Breakdown List */}
                    <div style={{
                        background: "rgba(110, 56, 247,0.03)",
                        border: "1px solid rgba(110, 56, 247,0.1)",
                        borderRadius: 32,
                        padding: "48px",
                        marginBottom: 64,
                        position: "relative",
                        zIndex: 1,
                        maxWidth: 700,
                        margin: "0 auto 64px",
                        textAlign: "left"
                    }}>
                        <div style={{ fontSize: 12, fontWeight: 900, color: "#A084FF", letterSpacing: "0.2em", marginBottom: 32, textAlign: "center" }}>TODO LO QUE INCLUYE:</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                            {[
                                { t: "Generador de Volumen Industrial", v: "$359.069" },
                                { t: "Angle-Splitter Automático", v: "$173.982" },
                                { t: "Base de Conocimiento", v: "$99.947" },
                                { t: "Exportación a Meta Ads", v: "$62.930" },
                                { t: "BONUS: Plantillas de Copy", v: "$99.947" },
                                { t: "BONUS: Guía de Ángulos", v: "$62.930" },
                                { t: "BONUS: Comunidad Privada", v: "$44.421" },
                                { t: "BONUS: Clases de Ecommerce y Creativos", v: "$149.000" },
                                { t: "SUPER BONUS: Investigación de Producto IA", v: "$199.000" },
                                { t: "BONUS: Updates de por Vida", v: "Incalculable" }
                            ].map((item, idx) => (
                                <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 15, borderBottom: idx !== 9 ? "1px solid rgba(255,255,255,0.03)" : "none", paddingBottom: idx !== 9 ? 16 : 0 }}>
                                    <div style={{ color: "#fff", display: "flex", alignItems: "center", gap: 12 }}>
                                        <div style={{ color: "#3DD68C", fontWeight: 900 }}>✓</div> {item.t}
                                    </div>
                                    <div style={{ color: "#A084FF", fontWeight: 700 }}>{item.v}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Main Pricing Card */}
                    <div style={{
                        background: "#101216",
                        border: "2px solid #6E38F7",
                        borderRadius: 40,
                        padding: "80px 40px",
                        position: "relative",
                        maxWidth: 700,
                        margin: "0 auto",
                        textAlign: "center",
                        boxShadow: "0 40px 100px rgba(110, 56, 247,0.15)",
                        overflow: "hidden"
                    }} className="mobile-full-padding">
                        {/* Launch Badge */}
                        <div style={{
                            position: "absolute",
                            top: 0,
                            left: "50%",
                            transform: "translateX(-50%)",
                            background: "#6E38F7",
                            color: "#fff",
                            fontSize: 12,
                            fontWeight: 900,
                            padding: "10px 32px",
                            borderBottomLeftRadius: 20,
                            borderBottomRightRadius: 20,
                            letterSpacing: "0.1em"
                        }}>OFERTA DE LANZAMIENTO</div>

                        <div style={{ marginTop: 40, marginBottom: 48 }}>
                            <div style={{
                                background: "rgba(16, 185, 129, 0.1)",
                                border: "1px solid rgba(16, 185, 129, 0.2)",
                                color: "#3DD68C",
                                fontSize: 13,
                                fontWeight: 800,
                                padding: "6px 20px",
                                borderRadius: 100,
                                display: "inline-flex",
                                marginBottom: 24
                            }}>Ahorras más del 60% hoy 🔥</div>

                            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 8 }}>
                                <span style={{ fontSize: "clamp(60px, 12vw, 96px)", fontWeight: 900, color: "#fff", letterSpacing: "-0.04em" }}>$37</span>
                                <span style={{ fontSize: 24, color: "#6B6E7B", fontWeight: 700 }}>USD</span>
                            </div>
                            <div style={{ marginTop: 24, marginBottom: 12 }}>
                                <span style={{ fontSize: 22, color: "#fff", fontWeight: 900, background: "rgba(110,0,255,0.2)", border: "1px solid rgba(110,0,255,0.4)", padding: "12px 32px", borderRadius: 100, display: "inline-block", letterSpacing: "0.02em" }}>
                                    Pago Único · Acceso de Por Vida
                                </span>
                            </div>
                            <div style={{ marginTop: 16, background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.2)", color: "#FF6B70", fontSize: 14, fontWeight: 800, padding: "8px 24px", borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 8 }}>
                                ⚠️ ATENCIÓN: Quedan {cupos} de los 100 cupos para esta oferta
                            </div>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 20, textAlign: "left", maxWidth: 450, margin: "0 auto 64px" }}>
                            {[
                                "Acceso inmediato a la plataforma",
                                "Todos los bonus incluidos",
                                "Acceso de por vida (Pago único)",
                                "Soporte y actualizaciones"
                            ].map(feat => (
                                <div key={feat} style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 18, color: "#D1D5DB", fontWeight: 600 }}>
                                    <div style={{ color: "#A084FF", fontSize: 20 }}>✓</div> {feat}
                                </div>
                            ))}
                        </div>

                        <a href={MONTHLY_CHECKOUT_URL} className="btn-primary" style={{ width: "100%", justifyContent: "center", padding: "24px 40px", borderRadius: 20, fontSize: 24, fontWeight: 900, boxShadow: "0 20px 40px rgba(110, 56, 247,0.3)" }}>
                            ACCEDER A LA APP &rarr;
                        </a>

                        <div style={{ marginTop: 40, display: "flex", flexDirection: "column", gap: 24, alignItems: "center" }}>
                            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" style={{ color: "#3DD68C", textDecoration: "none", fontSize: 16, fontWeight: 700, display: "flex", alignItems: "center", gap: 10 }}>
                                <MessageSquare size={20} /> ¿Dudas? Escríbenos por WhatsApp
                            </a>

                            <div style={{ display: "flex", gap: 32, flexWrap: "wrap", justifyContent: "center" }}>
                                <div style={{ fontSize: 11, color: "#6B6E7B", display: "flex", alignItems: "center", gap: 6, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                                    <Shield size={14} /> Pago Seguro
                                </div>
                                <div style={{ fontSize: 11, color: "#6B6E7B", display: "flex", alignItems: "center", gap: 6, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                                    <Zap size={14} /> Acceso Inmediato
                                </div>
                                <div style={{ fontSize: 11, color: "#6B6E7B", display: "flex", alignItems: "center", gap: 6, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                                    <Clock size={14} /> Un solo pago
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Guarantee Section */}
            <section style={{ padding: "80px 24px", background: "#0C0D11" }}>
                <div style={{
                    maxWidth: 850,
                    margin: "0 auto",
                    background: "rgba(13, 13, 20, 0.5)",
                    border: "1px solid rgba(255,255,255,0.05)",
                    borderRadius: 40,
                    padding: "80px 40px",
                    textAlign: "center"
                }}>
                    <div style={{ color: "#A084FF", fontSize: 12, fontWeight: 900, letterSpacing: "0.2em", marginBottom: 24, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                        <Shield size={16} /> CERO RIESGO PARA TI
                    </div>
                    <h2 style={{ fontSize: "clamp(32px, 5vw, 48px)", fontWeight: 900, marginBottom: 32 }}>Garantía de Funcionamiento 72hs</h2>
                    <p style={{ fontSize: 14, fontStyle: "italic", color: "#6B6E7B", marginBottom: 48 }}>
                        AdsTools no es para curiosos. Es para dueños de productos físicos que quieren escalar con volumen real.
                    </p>
                    <div style={{ display: "flex", gap: 32, justifyContent: "center", flexWrap: "wrap", borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: 40 }}>
                        <div style={{ fontSize: 11, color: "#8B8E9C", display: "flex", alignItems: "center", gap: 8, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                            <Shield size={14} /> REEMBOLSO GARANTIZADO
                        </div>
                        <div style={{ fontSize: 11, color: "#8B8E9C", display: "flex", alignItems: "center", gap: 8, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                            <MessageSquare size={14} /> SOPORTE POR EMAIL
                        </div>
                        <div style={{ fontSize: 11, color: "#8B8E9C", display: "flex", alignItems: "center", gap: 8, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                            <Clock size={14} /> PROCESO EN 24HS
                        </div>
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section style={{ padding: "100px 24px" }} id="faq">
                <div style={{ maxWidth: 800, margin: "0 auto" }}>
                    <h2 style={{ fontSize: 32, fontWeight: 900, textAlign: "center", marginBottom: 48 }}>Preguntas Frecuentes</h2>
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        {[
                            {
                                q: "¿Necesito ser diseñador o copywriter?",
                                a: "No. Necesitas criterio para testear y medir. AdsTools te entrega volumen y estructura profesional para que tus anuncios conviertan."
                            },
                            {
                                q: "¿Esto me garantiza ventas?",
                                a: "No vendemos magia. Te damos lo que hoy te falta: volumen + ángulos + velocidad. Lo que hagas con eso (testear en serio) define el resultado de tu Ecommerce o Dropshipping."
                            },
                            {
                                q: "¿Puedo crear videos con esta herramienta?",
                                a: "Por ahora genera imágenes estáticas de alto impacto para Meta Ads. Es lo que más impacto tiene en testing de volumen industrial."
                            },
                            {
                                q: "¿Sirve para más de un producto digital?",
                                a: "Sí, no tiene límites. Puedes usarla para todos tus productos físicos, dropshipping o incluso ofertas digitales."
                            },
                            {
                                q: "¿Es un pago único?",
                                a: "Sí, es un pago único de solo $37 USD para acceso de por vida a la herramienta. Sin cuotas mensuales ni cobros adicionales."
                            },
                            {
                                q: "¿Ya probé Canva/ChatGPT... por qué esto sería distinto?",
                                a: "Porque esas herramientas te ponen en modo 'artesano'. AdsTools te pone en modo testing: 100 piezas, ahora, para encontrar ganadores rápido."
                            },
                            {
                                q: "¿Tiene algún límite de creación?",
                                a: "No. Como conectas tu propia API de Google AI Studio (que es gratuita en su capa estándar), no tienes límites arbitrarios de la plataforma."
                            },
                            {
                                q: "¿Hay algún plan gratuito para probar?",
                                a: "No ofrecemos plan free. Ofrecemos algo mejor: Garantía de Funcionamiento. Si la app presenta errores técnicos que impidan su uso, te devolvemos el 100% de tu dinero."
                            }
                        ].map(f => <FaqItem key={f.q} q={f.q} a={f.a} />)}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer style={{ padding: "80px 24px 40px", borderTop: "1px solid rgba(255,255,255,0.05)", textAlign: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, justifyContent: "center", marginBottom: 24 }}>
                    <img src="/logo.png" alt="AdsTools" style={{ height: 50, width: "auto" }} />
                    <span style={{ fontSize: 24, fontWeight: 900 }}>AdsTools</span>
                </div>
                <p style={{ color: "#6B6E7B", fontSize: 14, marginBottom: 32, maxWidth: 600, margin: "0 auto 32px" }}>
                    Revolucionando el testeo de creativos con Inteligencia Artificial Industrial.
                </p>
                <div style={{ display: "flex", justifyContent: "center", gap: 32, fontSize: 14, color: "#A6A8B6" }}>
                    <a href={WHATSAPP_URL} style={{ textDecoration: "none", color: "inherit" }}>Soporte WhatsApp</a>
                    <a href="#" style={{ textDecoration: "none", color: "inherit" }}>Términos</a>
                    <a href="#" style={{ textDecoration: "none", color: "inherit" }}>Privacidad</a>
                </div>
                <p style={{ color: "#222", fontSize: 12, marginTop: 40 }}>© 2025 AdsTools. Todos los derechos reservados.</p>
            </footer>
        </div>
    );
}
