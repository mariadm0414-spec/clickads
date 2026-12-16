"use client";

import { useState, useEffect, useRef, Fragment } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";

const GalaxyCanvas = dynamic(() => import("@/app/components/GalaxyCanvas"), { ssr: false });
const NotificationToast = dynamic(() => import("@/app/components/NotificationToast"), { ssr: false });
const BeforeAfterSlider = dynamic(() => import("@/app/components/BeforeAfterSlider"), { ssr: false });

import Link from "next/link";
import MetaPixel from "@/app/components/MetaPixel";
import { fbq, CLICKADS_PRICE, CLICKADS_CURRENCY } from "@/app/lib/metaPixel";
import { Sparkles, Zap, Shield, Clock, Brain, AlertCircle, ShoppingCart, MessageSquare, Plus, Database, Download, Wifi, Battery, ChevronLeft, ChevronRight, Video, ShieldAlert, Layout, Play, Pause } from "lucide-react";
import { ANGULOS_2027 } from "./dashboard/angulos2027";

// ── Constants ─────────────────────────────────────────────────────────────
const MONTHLY_CHECKOUT_URL = "https://whop.com/checkout/plan_ycgSfKGL5ZsIb";
const ANNUAL_CHECKOUT_URL = "https://whop.com/checkout/plan_ycgSfKGL5ZsIb";
const WHATSAPP_URL = "https://wa.link/pyi5n8";

// ── Components ─────────────────────────────────────────────────────────────

function FaqItem({ q, a }: { q: string; a: string }) {
    const [open, setOpen] = useState(false);
    return (
        <div style={{ background: "#101216", border: `1px solid ${open ? "rgba(110, 56, 247,0.35)" : "rgba(255,255,255,0.07)"}`, borderRadius: 16, overflow: "hidden", transition: "border-color 0.2s", position: "relative", zIndex: 10 }}>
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





// ── Galaxy Canvas Component ───────────────────────────────────────────────


// ── Main Page ─────────────────────────────────────────────────────────────

export default function Home() {
    const showcaseLandings = [
        { url: "#precio", name: "Jungle Quest", image: "/100ecom/landing2.jpeg" },
        { url: "#precio", name: "Dewalt Combo", image: "/100ecom/hola.jpeg" },
        { url: "#precio", name: "Molacha Shampoos", image: "/100ecom/landing3.jpeg" },
    ];

    const [isMobile, setIsMobile] = useState(false);
    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    const numCards = showcaseLandings.length;
    const anglePerCard = 360 / numCards;
    const cardWidth = isMobile ? 150 : 200;
    const cardHeight = isMobile ? 285 : 380;
    const stageHeight = isMobile ? 380 : 480;
    const radius = isMobile ? 140 : 220;

    const [rotationY, setRotationY] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [hasTransition, setHasTransition] = useState(false);
    const animRef = useRef<number | null>(null);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    const isPausedRef = useRef(isPaused);
    useEffect(() => {
        isPausedRef.current = isPaused;
    }, [isPaused]);

    useEffect(() => {
        const animate = () => {
            if (!isPausedRef.current) {
                setRotationY((r) => r - 0.3);
            }
            animRef.current = requestAnimationFrame(animate);
        };
        animRef.current = requestAnimationFrame(animate);
        return () => {
            if (animRef.current) cancelAnimationFrame(animRef.current);
        };
    }, []);

    const rotateCarousel = (directionAngle: number) => {
        setHasTransition(true);
        setRotationY((r) => r + directionAngle);
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            setHasTransition(false);
        }, 500);
    };

    // ── UGC Generator State ───────────────────────────────────────────────
    const [ugcWho, setUgcWho] = useState("Mujer");
    const [ugcAge, setUgcAge] = useState("25-34");
    const [ugcScenario, setUgcScenario] = useState("Baño");
    const [ugcPhotoType, setUgcPhotoType] = useState("Selfie");
    const [ugcStyle, setUgcStyle] = useState("iPhone");
    const [ugcExpression, setUgcExpression] = useState("Feliz");
    const [ugcGenerating, setUgcGenerating] = useState(false);
    const [ugcProduct, setUgcProduct] = useState("Suero Capilar");
    const [activeUgcExample, setActiveUgcExample] = useState(0);

    const ugcExamples = [
        {
            title: "Ejemplo 1: Suero de Cabello",
            product: "Suero Capilar",
            who: "Mujer",
            age: "25-34",
            scenario: "Baño",
            photoType: "Selfie",
            style: "iPhone",
            expression: "Feliz",
            desc: "Una mujer de 28 años frente al espejo del baño sosteniendo el producto y sonriendo. Cabello largo y brillante. Luz natural. Estilo selfie de iPhone.",
            resultDesc: "Parece que una influencer realmente tomó esa foto.",
            image: "/ugc/ugc_woman_1.png"
        },
        {
            title: "Ejemplo 2: Protector Solar",
            product: "Protector Solar",
            who: "Mujer",
            age: "18-24",
            scenario: "Playa",
            photoType: "Foto espontánea",
            style: "Instagram",
            expression: "Relajado",
            desc: "Una chica en la playa aplicándose el protector solar. Lleva gafas de sol, toalla sobre la arena, cielo azul y foto espontánea.",
            resultDesc: "Una foto veraniega orgánica lista para pauta.",
            image: "/ugc/ugc_woman_2.png"
        },
        {
            title: "Ejemplo 3: Proteína Fit",
            product: "Proteína Shaker",
            who: "Hombre",
            age: "25-34",
            scenario: "Gimnasio",
            photoType: "Lifestyle",
            style: "TikTok",
            expression: "Emocionado",
            desc: "Un hombre saliendo del gimnasio, sudado, con el shaker en una mano y la proteína en la otra bajo luz de atardecer golden hour.",
            resultDesc: "Contenido aspiracional y deportivo de alta credibilidad.",
            image: "/ugc/ugc_man_1.png"
        },
        {
            title: "Ejemplo 4: Perfume Lujo",
            product: "Perfume Premium",
            who: "Mujer",
            age: "25-34",
            scenario: "Casa",
            photoType: "Espejo",
            style: "Pinterest",
            expression: "Relajado",
            desc: "Una mujer arreglándose frente a un espejo antes de salir, aplicándose el perfume en una habitación moderna y elegante.",
            resultDesc: "Estética de lujo premium súper aspiracional.",
            image: "/ugc/ugc_woman_1.png"
        },
        {
            title: "Ejemplo 5: Crema Facial",
            product: "Crema Facial",
            who: "Mujer",
            age: "35-44",
            scenario: "Baño",
            photoType: "Review",
            style: "Profesional",
            expression: "Relajado",
            desc: "Rutina nocturna de crema facial. Mujer con bata blanca, cabello recogido aplicando la crema en un ambiente minimalista.",
            resultDesc: "Genera confianza inmediata en nicho de cosmética.",
            image: "/ugc/ugc_woman_2.png"
        }
    ];

    const selectUgcExample = (index: number) => {
        setUgcGenerating(true);
        setActiveUgcExample(index);
        const ex = ugcExamples[index];
        setTimeout(() => {
            setUgcWho(ex.who);
            setUgcAge(ex.age);
            setUgcScenario(ex.scenario);
            setUgcPhotoType(ex.photoType);
            setUgcStyle(ex.style);
            setUgcExpression(ex.expression);
            setUgcProduct(ex.product);
            setUgcGenerating(false);
        }, 500);
    };

    const ugcTemplates = [
        { name: "Influencer recomendando el producto", who: "Influencer", age: "25-34", scenario: "Casa", photoType: "Selfie", style: "TikTok", expression: "Feliz", product: "Suero Capilar", imageIndex: 0 },
        { name: "Rutina de mañana", who: "Mujer", age: "25-34", scenario: "Baño", photoType: "Lifestyle", style: "Instagram", expression: "Relajado", product: "Crema Facial", imageIndex: 4 },
        { name: "Rutina de noche", who: "Mujer", age: "35-44", scenario: "Baño", photoType: "Review", style: "Pinterest", expression: "Relajado", product: "Crema Facial", imageIndex: 4 },
        { name: "Mi compra favorita de Amazon", who: "Influencer", age: "18-24", scenario: "Casa", photoType: "Unboxing", style: "TikTok", expression: "Emocionado", product: "Suero Capilar", imageIndex: 1 },
        { name: "Producto viral de TikTok", who: "Influencer", age: "18-24", scenario: "Cafetería", photoType: "Foto espontánea", style: "TikTok", expression: "Emocionado", product: "Protector Solar", imageIndex: 1 },
        { name: "Lo que llevo en mi bolso", who: "Mujer", age: "25-34", scenario: "Cafetería", photoType: "Lifestyle", style: "Instagram", expression: "Feliz", product: "Perfume Premium", imageIndex: 3 },
        { name: "Get Ready With Me (GRWM)", who: "Mujer", age: "25-34", scenario: "Casa", photoType: "Espejo", style: "TikTok", expression: "Feliz", product: "Perfume Premium", imageIndex: 3 },
        { name: "Favoritos del mes", who: "Influencer", age: "25-34", scenario: "Cocina", photoType: "Review", style: "Instagram", expression: "Relajado", product: "Protector Solar", imageIndex: 1 },
        { name: "Unboxing en casa", who: "Mamá", age: "35-44", scenario: "Casa", photoType: "Unboxing", style: "Facebook", expression: "Feliz", product: "Crema Facial", imageIndex: 4 },
        { name: "Después del gimnasio", who: "Deportista", age: "25-34", scenario: "Gimnasio", photoType: "Lifestyle", style: "Instagram", expression: "Emocionado", product: "Proteína Shaker", imageIndex: 2 }
    ];

    const applyUgcTemplate = (template: typeof ugcTemplates[0]) => {
        setUgcGenerating(true);
        setTimeout(() => {
            setUgcWho(template.who);
            setUgcAge(template.age);
            setUgcScenario(template.scenario);
            setUgcPhotoType(template.photoType);
            setUgcStyle(template.style);
            setUgcExpression(template.expression);
            setUgcProduct(template.product);
            setActiveUgcExample(template.imageIndex);
            setUgcGenerating(false);
        }, 500);
    };

    const [cupos, setCupos] = useState(6);
    useEffect(() => {
        if (cupos > 2) {
            const timer = setTimeout(() => {
                setCupos(c => c - 1);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [cupos]);

    const [landingIndex, setLandingIndex] = useState(0);

    const [creativeCount, setCreativeCount] = useState(10);
    useEffect(() => {
        let count = 10;
        const interval = setInterval(() => {
            count += Math.floor(Math.random() * 3) + 2;
            if (count >= 100) {
                setCreativeCount(100);
                clearInterval(interval);
            } else {
                setCreativeCount(count);
            }
        }, 60);
        return () => clearInterval(interval);
    }, []);
    const landingImages = ["/100ecom/hola.jpeg", "/100ecom/landing2.jpeg", "/100ecom/landing3.jpeg"];

    const nextLanding = () => setLandingIndex((prev) => (prev + 1) % landingImages.length);
    const prevLanding = () => setLandingIndex((prev) => (prev - 1 + landingImages.length) % landingImages.length);

    return (
        <div style={{ background: "#0C0D11", minHeight: "100vh", color: "#fff", fontFamily: "'Inter', sans-serif", overflowX: "hidden", position: "relative" }}>
            <MetaPixel onLoadEvents={`fbq('track','ViewContent',{content_name:'ClickAds',content_ids:['prod_HZ3q85u24J4Gd'],content_type:'product',value:${CLICKADS_PRICE},currency:'${CLICKADS_CURRENCY}'});`} />
            <GalaxyCanvas />
            <NotificationToast />
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,600&display=swap');
                * { box-sizing: border-box; margin: 0; padding: 0; }
                html { scroll-behavior: smooth; }
                .gradient-text { background: #A084FF; -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
                .btn-primary { background: #6E38F7; color: #fff; padding: 16px 32px; border-radius: 12px; font-weight: 700; text-decoration: none; display: inline-flex; transition: all 0.25s; align-items: center; gap: 8px; border: none; cursor: pointer; }
                .btn-primary:hover { transform: translateY(-3px); box-shadow: 0 16px 40px rgba(110, 56, 247,0.5); filter: brightness(1.1); }
                .btn-cta { font-size: 20px; padding: 24px 48px; border-radius: 20px; box-shadow: 0 0 50px rgba(110, 56, 247,0.4); }

                .pain-card { background: #120A0A; border: 1px solid rgba(110, 56, 247, 0.2); border-radius: 24px; padding: 32px; transition: all 0.3s; position: relative; z-index: 5; }
                .pain-card:hover { border-color: rgba(110, 56, 247, 0.4); background: #1A0D0D; }

                .feature-card { background: #0A0A12; border: 1px solid rgba(110, 56, 247,0.2); border-radius: 24px; padding: 32px; transition: all 0.3s; position: relative; z-index: 5; }
                .feature-card:hover { border-color: rgba(110, 56, 247,0.4); background: #0E0E18; }

                /* Galaxy starfield canvas */
                #galaxy-canvas { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 0; opacity: 0.6; }

                /* Shooting star effect */
                @keyframes shootingStar {
                    0% { transform: translateX(0) translateY(0); opacity: 1; }
                    100% { transform: translateX(200px) translateY(200px); opacity: 0; }
                }

                .comparison-table-wrapper {
                    position: relative;
                }
                .comparison-table-wrapper::after {
                    content: "↔️ Desliza horizontalmente para ver más";
                    display: none;
                    position: absolute;
                    bottom: -15px;
                    left: 50%;
                    transform: translateX(-50%);
                    color: #A084FF;
                    font-size: 11px;
                    font-weight: 700;
                    background: rgba(110, 56, 247, 0.15);
                    border: 1px solid rgba(110, 56, 247, 0.3);
                    padding: 6px 14px;
                    border-radius: 20px;
                    pointer-events: none;
                    white-space: nowrap;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.5);
                }

                @media (min-width: 769px) {
                    .desktop-hide { display: none !important; }
                }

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
                    .mobile-pill { border-radius: 24px !important; }
                    .mobile-col-center { flex-wrap: wrap !important; }
                    .mobile-col-center { flex-wrap: wrap !important; }
                    .mobile-gallery-grid {
                        display: grid !important;
                        grid-template-columns: repeat(3, 1fr) !important;
                        gap: 8px !important;
                        padding: 0 16px;
                    }
                    .mobile-gallery-item {
                        border-radius: 8px !important;
                        overflow: hidden;
                        aspect-ratio: 1;
                        position: relative;
                        background: #111;
                    }
                    .mobile-hide { display: none !important; }
                    .mobile-text-center { text-align: center !important; }
                    .mobile-center-flex { align-items: center !important; justify-content: center !important; text-align: center !important; }
                    .mobile-full { width: 100% !important; }
                    .mobile-full-padding { padding: 32px 20px !important; }
                    section { padding: 60px 20px !important; }
                    .hero-section { padding-top: 120px !important; }
                    .btn-cta { width: 100%; justify-content: center; padding: 20px !important; font-size: 18px !important; }
                    h1 { font-size: 32px !important; line-height: 1.2 !important; }
                    h2 { font-size: 26px !important; line-height: 1.2 !important; }
                    h3 { font-size: 22px !important; line-height: 1.2 !important; }
                    .scroll-card { height: 160px !important; border-radius: 12px !important; }
                    .scroll-card > div { width: 128px !important; }
                    .slider-container { width: 100% !important; max-width: 320px !important; margin: 0 auto !important; }
                    .hero-badge { white-space: normal !important; line-height: 1.4 !important; }
                    section { padding: 32px 20px !important; }
                    .hero-section { padding-top: 60px !important; padding-bottom: 40px !important; min-height: auto !important; }
                    .btn-cta { width: 100%; justify-content: center; padding: 20px !important; font-size: 18px !important; }
                    h1 { font-size: 32px !important; line-height: 1.2 !important; }
                    h2 { font-size: 26px !important; line-height: 1.2 !important; }
                    h3 { font-size: 22px !important; line-height: 1.2 !important; }

                    .comparison-table-wrapper::after {
                        display: block !important;
                    }
                    .comparison-table-container {
                        padding: 16px 8px !important;
                        border-radius: 16px !important;
                    }
                    .comparison-table th, .comparison-table td {
                        padding: 14px 10px !important;
                        font-size: 12px !important;
                    }
                    .comparison-table th {
                        font-size: 13px !important;
                    }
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
                    will-change: transform;
                }
                .scroll-container-reverse {
                    display: flex;
                    width: max-content;
                    animation: scroll-reverse 45s linear infinite;
                    will-change: transform;
                }
                .scroll-container:hover, .scroll-container-reverse:hover {
                    animation-play-state: paused;
                }
                @keyframes pulse-glow {
                    0%, 100% { box-shadow: 0 0 40px rgba(139, 92, 246,0.4), 0 0 80px rgba(139, 92, 246,0.15); }
                    50% { box-shadow: 0 0 60px rgba(139, 92, 246,0.6), 0 0 120px rgba(139, 92, 246,0.25); }
                }
                .pulse-btn { animation: pulse-glow 3s ease-in-out infinite; }
                .no-scroll-bar::-webkit-scrollbar { display: none !important; }
                .no-scroll-bar { -ms-overflow-style: none !important; scrollbar-width: none !important; }
            `}</style>

            {/* Top Banner */}
            <div style={{ background: "#000", padding: "12px 24px", display: "flex", justifyContent: "center", alignItems: "center", gap: 12, borderBottom: "1px solid rgba(255,255,255,0.05)", zIndex: 1001, position: "relative", flexWrap: "wrap" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#A6A8B6", fontWeight: 500 }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#FF6B70" }}></span>
                    Lanzamiento 2.0 · <strong style={{ color: "#fff" }}>Nano Banana 2 ya disponible</strong>
                </span>
                <a href="#precio" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 100, padding: "4px 12px", fontSize: 12, color: "#fff", textDecoration: "none", fontWeight: 600, transition: "background 0.2s" }} className="hover:bg-white/10">
                    Aprovechar
                </a>
            </div>

            {/* Header */}
            <nav style={{ position: "sticky", top: 0, left: 0, right: 0, zIndex: 1000, background: "rgba(12, 13, 17,0.8)", backdropFilter: "blur(20px)", padding: "16px 24px", borderBottom: "1px solid rgba(255, 255, 255,0.05)" }}>
                <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <img src="/brand/isotipo.svg" alt="" style={{ height: 32, width: 32 }} />
                        <img src="/brand/logotipo-negativo.png" alt="ClickAds" style={{ height: 25, width: "auto" }} />
                    </div>
                    


                    <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                        <a href="#precio" className="btn-primary" style={{ padding: "10px 24px", fontSize: 14, borderRadius: 100, background: "#6E38F7", boxShadow: "0 4px 20px rgba(110, 56, 247, 0.28)", whiteSpace: "nowrap" }}>
                            Quiero mis creativos
                        </a>
                    </div>
                </div>
            </nav>

            {/* Hero: misma estructura que infoboost.digital (eyebrow, titular, bajada, CTA, demo, checks, mini FAQ) */}
            <section className="hero-section" style={{ padding: isMobile ? "56px 20px 32px" : "72px 24px 40px", position: "relative", overflow: "hidden", background: "radial-gradient(ellipse 70% 50% at 50% 30%, rgba(110, 56, 247, 0.22), transparent 70%)" }}>
                <div style={{ maxWidth: 1000, margin: "0 auto", textAlign: "center", position: "relative", zIndex: 2 }}>
                    <div style={{ color: "#A084FF", fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 24 }}>
                        La fábrica de creativos con más usuarios en LATAM
                    </div>

                    <h1 style={{ fontSize: "clamp(40px, 7vw, 76px)", fontWeight: 800, lineHeight: 1.05, letterSpacing: "-0.03em", margin: "0 auto 28px", color: "#fff", maxWidth: 940 }}>
                        Crea +100 anuncios que venden <span style={{ color: "#A084FF" }}>en menos de 5 minutos</span>.
                        <span style={{ display: "block", marginTop: isMobile ? 12 : 16, fontSize: "clamp(22px, 3.6vw, 40px)", fontWeight: 700, lineHeight: 1.15, letterSpacing: "-0.02em", color: "#A084FF", textWrap: "balance" }}>
                            (Mientras ChatGPT te hace uno solo)
                        </span>
                    </h1>

                    <p style={{ fontSize: isMobile ? 17 : 19, color: "#fff", maxWidth: 640, margin: "0 auto 10px", lineHeight: 1.5, fontWeight: 600 }}>
                        No gana el que hace el anuncio perfecto. <span style={{ color: "#A084FF" }}>Gana el que prueba 100 y se queda con el que vende.</span>
                    </p>
                    <p style={{ fontSize: isMobile ? 16 : 17, color: "#A6A8B6", maxWidth: 640, margin: "0 auto 36px", lineHeight: 1.6 }}>
                        Deja de quemar presupuesto en el mismo anuncio cansado. Cargas tu producto una vez y descargas tus anuncios con ángulos de venta distintos, con tu marca y listos para Meta.
                    </p>

                    <a href="#precio" className="btn-primary btn-cta" style={{ background: "#6E38F7", borderRadius: 100, padding: "16px 40px", display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 2, textDecoration: "none", border: "none", boxShadow: "0 12px 32px rgba(110, 56, 247, 0.28)" }}>
                        <span style={{ fontSize: 17, fontWeight: 600, color: "#fff" }}>Acceso de por vida a $27 →</span>
                        <span style={{ fontSize: 12, fontWeight: 500, color: "rgba(255,255,255,0.8)" }}>Pago único</span>
                    </a>

                    {/* Demo de la app en marco de navegador */}
                    <div style={{ maxWidth: 980, margin: "48px auto 0", borderRadius: 28, overflow: "hidden", border: "1px solid rgba(110, 56, 247, 0.45)", background: "#101216", boxShadow: "0 30px 80px rgba(110, 56, 247, 0.22)" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", borderBottom: "1px solid #2A2B35" }}>
                            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#2A2B35" }} />
                            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#2A2B35" }} />
                            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#2A2B35" }} />
                            <span style={{ flex: 1, textAlign: "center", fontSize: 12, color: "#8B8E9C" }}>clickads.tech · Así funciona ClickAds</span>
                        </div>
                        <div style={{ position: "relative", paddingBottom: "56.25%", height: 0 }}>
                            <iframe
                                src="https://www.loom.com/embed/ed1a8c2042b94607aaa17c909f3fdb9b"
                                title="Así funciona ClickAds"
                                frameBorder="0"
                                allowFullScreen
                                style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }}
                            ></iframe>
                        </div>
                    </div>

                    {/* Checks */}
                    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: isMobile ? "10px 18px" : "10px 28px", margin: "32px auto 32px", fontSize: 15, color: "#A6A8B6" }}>
                        {["+5.000 usuarios en LATAM", "Listo en menos de 5 minutos", "Pago único de 27 USD", "Acceso inmediato"].map(t => (
                            <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                                <span style={{ color: "#3DD68C", fontWeight: 700 }}>✓</span> {t}
                            </span>
                        ))}
                    </div>

                    {/* Mini FAQ */}
                    <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(4, 1fr)", gap: 16, textAlign: "left" }}>
                        {[
                            { q: "¿Por qué no con ChatGPT o Canva?", a: "Te dejan en modo artesano: una pieza a la vez. ClickAds te da 100 creativos con ángulos distintos para encontrar ganadores rápido." },
                            { q: "¿Sirve para cualquier producto?", a: "Sí. Productos físicos, dropshipping u ofertas digitales, todos los que quieras." },
                            { q: "¿Debo pagar mensual?", a: "No. Un solo pago y acceso de por vida, sin mensualidades." },
                            { q: "¿Necesito ser diseñador?", a: "No. Subes la foto de tu producto, eliges el ángulo y ClickAds arma los anuncios." },
                        ].map(item => (
                            <div key={item.q} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid #2A2B35", borderRadius: 20, padding: 20 }}>
                                <div style={{ fontFamily: "var(--font-display)", fontSize: 17, fontWeight: 700, color: "#fff", marginBottom: 6 }}>{item.q}</div>
                                <div style={{ fontSize: 14, lineHeight: 1.5, color: "#A6A8B6" }}>{item.a}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Testimonios: justo después del video del hero */}
            <section style={{ padding: isMobile ? "8px 20px 72px" : "16px 24px 100px", background: "transparent", position: "relative", zIndex: 3 }}>
                <div style={{ textAlign: "center" }}>
                    <h2 style={{ fontSize: "clamp(32px, 6vw, 56px)", fontWeight: 900, marginBottom: 16 }}>Resultados reales de <span className="gradient-text">personas reales</span></h2>
                    <p style={{ fontSize: 18, color: "#A6A8B6", marginBottom: 32, opacity: 0.7 }}>Mira cómo otros ya están escalando con ClickADS.</p>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 32, maxWidth: 1000, margin: "0 auto" }}>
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
            </section>

            {/* Dolores: justo después del hero (problema → agitación → salida) */}
            <section id="dolores" style={{ padding: isMobile ? "64px 20px" : "80px 24px", background: "#101216", position: "relative", zIndex: 3, borderTop: "1px solid rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <div style={{ maxWidth: 800, margin: "0 auto", textAlign: "center" }}>
                    <div style={{ color: "#FF6B70", fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 16 }}>
                        Si vendes con Meta Ads, esto te suena
                    </div>
                    <h2 style={{ fontSize: "clamp(28px, 5vw, 48px)", fontWeight: 900, marginBottom: 16, lineHeight: 1.15 }}>
                        Le estás pagando a Meta por anuncios <span style={{ color: "#FF6B70" }}>que ya nadie mira</span>.
                    </h2>
                    <p style={{ fontSize: isMobile ? 16 : 18, color: "#A6A8B6", maxWidth: 620, margin: "0 auto 40px", lineHeight: 1.6 }}>
                        Y cada día que lo dejas corriendo, es plata que sale de tu bolsillo y no vuelve.
                    </p>

                    <div style={{ display: "flex", flexDirection: "column", gap: 16, textAlign: "left", marginBottom: 56 }}>
                        {[
                            "Le metes presupuesto a un anuncio, pasan 3 días y no entra ni una venta. Y no sabes si el problema es el producto, el público o la imagen.",
                            "Tu anuncio ganador se quemó en una semana y no tienes nada listo para reemplazarlo. Las ventas caen mientras tú vuelves a abrir Canva.",
                            "Te quedas hasta la madrugada diseñando 3 imágenes, las subes con ilusión y al otro día no tienen ni un clic.",
                            "Le pagas a un diseñador, tarda una semana y te entrega 4 piezas bonitas que no venden.",
                            "Abres la Biblioteca de anuncios y tu competencia tiene 40 anuncios activos. Tú sigues con los mismos 3 de hace un mes.",
                            "Ya empiezas a pensar que el problema eres tú, o que «Meta ya no sirve»."
                        ].map((q, idx) => (
                            <div key={idx} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255, 107, 112, 0.18)", borderRadius: 16, padding: isMobile ? "18px 20px" : "22px 28px", display: "flex", alignItems: "flex-start", gap: 16 }}>
                                <AlertCircle size={24} color="#FF6B70" style={{ flexShrink: 0, marginTop: 2 }} />
                                <span style={{ fontSize: isMobile ? 16 : 18, color: "#E5E7EB", fontWeight: 600, lineHeight: 1.45 }}>{q}</span>
                            </div>
                        ))}
                    </div>

                    <div style={{ background: "linear-gradient(135deg, rgba(110, 56, 247, 0.1), rgba(124, 58, 237, 0.05))", border: "1px solid rgba(110, 56, 247, 0.4)", borderRadius: 24, padding: isMobile ? "28px 22px" : "40px", position: "relative", overflow: "hidden", textAlign: "left" }}>
                        <div style={{ position: "absolute", top: "-50%", left: "-50%", width: "200%", height: "200%", background: "radial-gradient(circle at center, rgba(110, 56, 247,0.15) 0%, transparent 60%)", pointerEvents: "none" }}></div>
                        <h3 style={{ fontSize: isMobile ? 22 : 26, fontWeight: 800, color: "#fff", marginBottom: 16, position: "relative", zIndex: 2, lineHeight: 1.25 }}>
                            El problema no es tu producto. <span style={{ color: "#A084FF" }}>Es que estás probando muy poco.</span>
                        </h3>
                        <p style={{ fontSize: isMobile ? 16 : 18, color: "#D1D5DB", lineHeight: 1.7, position: "relative", zIndex: 2, marginBottom: 16 }}>
                            En Meta la mayoría de los creativos no funciona. El ganador aparece después de probar muchos ángulos. Si pruebas 3 anuncios al mes, estás apostando tu presupuesto a tener suerte.
                        </p>
                        <p style={{ fontSize: isMobile ? 16 : 18, color: "#D1D5DB", lineHeight: 1.7, position: "relative", zIndex: 2, marginBottom: 24 }}>
                            La salida no es pasar más noches en Canva. Es probar más, más rápido, sin que te cueste la vida.
                        </p>
                        <p style={{ fontSize: isMobile ? 18 : 20, color: "#fff", fontWeight: 700, position: "relative", zIndex: 2 }}>
                            Eso es <span style={{ color: "#A084FF", fontWeight: 900 }}>ClickAds</span>: 100 anuncios con ángulos distintos en minutos, para que encuentres el ganador antes de que se te acabe el presupuesto.
                        </p>
                    </div>
                    <div style={{ marginTop: 40, display: "flex", justifyContent: "center" }}>
                        <a href="#precio" className="btn-primary btn-cta pulse-btn" style={{ background: "#6E38F7", borderRadius: 12, padding: "16px 32px", fontSize: 18, fontWeight: 700, boxShadow: "0 0 50px rgba(110, 56, 247,0.5), inset 0 1px 0 rgba(255,255,255,0.2)", display: "inline-flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
                            Quiero dejar de quemar presupuesto →
                        </a>
                    </div>
                </div>
            </section>

            {/* No somos ChatGPT: un anuncio a la vez vs 100 de golpe */}
            <section id="no-somos-chatgpt" style={{ padding: isMobile ? "8px 20px 72px" : "16px 24px 100px", position: "relative", zIndex: 3 }}>
                <div style={{ maxWidth: 1000, margin: "0 auto", textAlign: "center" }}>
                    <div style={{ color: "#A084FF", fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 16 }}>
                        La diferencia
                    </div>
                    <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(32px, 5.5vw, 56px)", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.02em", color: "#fff", margin: "0 auto 16px", maxWidth: 820 }}>
                        No somos ChatGPT.
                    </h2>
                    <p style={{ fontSize: isMobile ? 17 : 20, color: "#A6A8B6", maxWidth: 680, margin: "0 auto 44px", lineHeight: 1.5 }}>
                        ChatGPT te crea <strong style={{ color: "#fff", fontWeight: 600 }}>un anuncio a la vez</strong>. Nosotros te damos <strong style={{ color: "#A084FF", fontWeight: 700 }}>100 de golpe</strong>.
                    </p>

                    <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: isMobile ? 16 : 24, textAlign: "left" }}>
                        {/* ChatGPT */}
                        <div style={{ background: "#101216", border: "1px solid #2A2B35", borderRadius: 24, padding: isMobile ? 24 : 32, display: "flex", flexDirection: "column" }}>
                            <div style={{ fontSize: 13, fontWeight: 600, color: "#8B8E9C", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}>ChatGPT</div>
                            <div style={{ fontFamily: "var(--font-display)", fontSize: isMobile ? 26 : 30, fontWeight: 800, color: "#fff", marginBottom: 20 }}>1 anuncio a la vez</div>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: isMobile ? 150 : 190, borderRadius: 16, background: "rgba(255,255,255,0.02)", border: "1px dashed #2A2B35", marginBottom: 20 }}>
                                <div style={{ width: 56, height: 56, borderRadius: 10, background: "#2A2B35" }} />
                            </div>
                            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10, fontSize: 15, color: "#A6A8B6" }}>
                                {["Una tarde entera de prompts para sacar 3 anuncios", "Cada uno sale con otros colores: tu marca se ve improvisada", "Pruebas 2 ideas, no venden y concluyes que «Meta no sirve»"].map(t => (
                                    <li key={t} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                                        <span style={{ color: "#FF6B70", fontWeight: 700, lineHeight: 1.4 }}>✕</span><span style={{ lineHeight: 1.4 }}>{t}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* ClickAds */}
                        <div style={{ background: "#101216", border: "1px solid rgba(110, 56, 247, 0.6)", borderRadius: 24, padding: isMobile ? 24 : 32, display: "flex", flexDirection: "column", boxShadow: "0 20px 60px rgba(110, 56, 247, 0.18)" }}>
                            <div style={{ fontSize: 13, fontWeight: 600, color: "#A084FF", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}>ClickAds</div>
                            <div style={{ fontFamily: "var(--font-display)", fontSize: isMobile ? 26 : 30, fontWeight: 800, color: "#fff", marginBottom: 20 }}>100 anuncios de golpe</div>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: isMobile ? 150 : 190, borderRadius: 16, background: "rgba(110, 56, 247, 0.06)", border: "1px solid rgba(110, 56, 247, 0.25)", marginBottom: 20 }}>
                                <div aria-label="100 anuncios" style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: isMobile ? 4 : 5, width: isMobile ? 130 : 165 }}>
                                    {Array.from({ length: 100 }).map((_, i) => (
                                        <span key={i} style={{ aspectRatio: "1", borderRadius: 3, background: i % 7 === 0 ? "#A084FF" : "#6E38F7" }} />
                                    ))}
                                </div>
                            </div>
                            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10, fontSize: 15, color: "#E5E7EB" }}>
                                {["Cargas tu producto una vez y salen 100 anuncios", "Todos con tus colores, tu logo y tu tipografía", "Ángulos de venta distintos para encontrar el ganador"].map(t => (
                                    <li key={t} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                                        <span style={{ color: "#3DD68C", fontWeight: 700, lineHeight: 1.4 }}>✓</span><span style={{ lineHeight: 1.4 }}>{t}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            {/* Siempre subimos los ángulos que más se están vendiendo (ejemplo: Formatos 2027) */}
            <section id="angulos-que-venden" style={{ padding: isMobile ? "8px 20px 72px" : "16px 24px 100px", position: "relative", zIndex: 3 }}>
                <div style={{ maxWidth: 1100, margin: "0 auto", textAlign: "center" }}>
                    <div style={{ color: "#A084FF", fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 16 }}>
                        Y aparte de todo
                    </div>
                    <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(30px, 5vw, 52px)", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.02em", color: "#fff", margin: "0 auto 16px", maxWidth: 860 }}>
                        Siempre subimos los ángulos que <span style={{ color: "#A084FF" }}>más se están vendiendo</span>.
                    </h2>
                    <p style={{ fontSize: isMobile ? 17 : 20, color: "#A6A8B6", maxWidth: 720, margin: "0 auto 40px", lineHeight: 1.5 }}>
                        Cuando un formato empieza a vender en Meta, lo agregamos a ClickAds para que lo uses con tu producto en un clic. Sin pagar de nuevo. El último ejemplo: los <strong style={{ color: "#fff", fontWeight: 700 }}>{ANGULOS_2027.length} Formatos de Venta 2027</strong>, que ya están dentro de la app.
                    </p>

                    <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2, 1fr)" : "repeat(4, 1fr)", gap: isMobile ? 12 : 20, textAlign: "left" }}>
                        {ANGULOS_2027.filter(a => [1, 2, 5, 7, 10, 15, 20, 21].includes(a.numero)).map(a => (
                            <div key={a.id} style={{ background: "#101216", border: "1px solid #2A2B35", borderRadius: 18, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                                <div style={{ aspectRatio: "4 / 5", background: "#0C0D11", overflow: "hidden" }}>
                                    <img src={a.referencia} alt={`Ejemplo del formato ${a.titulo}`} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", display: "block" }} />
                                </div>
                                <div style={{ padding: isMobile ? "10px 12px 14px" : "14px 16px 18px" }}>
                                    <div style={{ fontSize: 11, fontWeight: 700, color: "#A084FF", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 4 }}>Formato 2027 · #{a.numero}</div>
                                    <div style={{ fontFamily: "var(--font-display)", fontSize: isMobile ? 15 : 17, fontWeight: 700, color: "#fff", lineHeight: 1.25 }}>{a.titulo}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8, margin: "28px auto 0", maxWidth: 900 }}>
                        {ANGULOS_2027.filter(a => ![1, 2, 5, 7, 10, 15, 20, 21].includes(a.numero)).map(a => (
                            <span key={a.id} style={{ padding: "6px 14px", borderRadius: 100, background: "rgba(110, 56, 247, 0.08)", border: "1px solid rgba(110, 56, 247, 0.25)", color: "#C9CBD6", fontSize: 13, fontWeight: 500 }}>
                                {a.titulo}
                            </span>
                        ))}
                    </div>

                    <p style={{ fontSize: 15, color: "#8B8E9C", maxWidth: 640, margin: "28px auto 0", lineHeight: 1.5 }}>
                        Pagas una vez y cada ángulo nuevo que subamos te llega sin costo extra, para siempre.
                    </p>
                </div>
            </section>

            {/* Cifras y etiquetas */}
            <section style={{ padding: "0 24px 100px", background: "transparent", position: "relative", zIndex: 3 }}>
                <div style={{ textAlign: "center" }}>
                    {/* Stats Grid */}
                    <div style={{
                        maxWidth: 800,
                        margin: "0 auto 40px",
                        display: "grid",
                        gridTemplateColumns: "repeat(3, 1fr)",
                        borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
                        padding: "32px 0",
                        textAlign: "center"
                    }} className="mobile-grid-1">
                        <div style={{ borderRight: isMobile ? "none" : "1px solid rgba(255, 255, 255, 0.08)", borderBottom: isMobile ? "1px solid rgba(255, 255, 255, 0.08)" : "none", paddingBottom: isMobile ? 20 : 0, paddingTop: isMobile ? 0 : 0 }}>
                            <div style={{ fontSize: "clamp(32px, 5vw, 44px)", fontWeight: 800, color: "#fff", letterSpacing: "-0.02em" }}>+5.000</div>
                            <div style={{ fontSize: 13, color: "#8B8E9C", marginTop: 4, textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.05em" }}>usuarios</div>
                        </div>
                        <div style={{ borderRight: isMobile ? "none" : "1px solid rgba(255, 255, 255, 0.08)", borderBottom: isMobile ? "1px solid rgba(255, 255, 255, 0.08)" : "none", paddingBottom: isMobile ? 20 : 0, paddingTop: isMobile ? 20 : 0 }}>
                            <div style={{ fontSize: "clamp(32px, 5vw, 44px)", fontWeight: 800, color: "#fff", letterSpacing: "-0.02em" }}>+50.000</div>
                            <div style={{ fontSize: 13, color: "#8B8E9C", marginTop: 4, textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.05em" }}>creativos generados</div>
                        </div>
                        <div style={{ paddingTop: isMobile ? 20 : 0 }}>
                            <div style={{ fontSize: "clamp(32px, 5vw, 44px)", fontWeight: 800, color: "#fff", letterSpacing: "-0.02em" }}>4</div>
                            <div style={{ fontSize: 13, color: "#8B8E9C", marginTop: 4, textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.05em" }}>plataformas · Meta, TikTok, Reels</div>
                        </div>
                    </div>

                    {/* Tags / Pills Horizontal list */}
                    <div style={{
                        maxWidth: 800,
                        margin: "0 auto",
                        overflowX: "auto",
                        whiteSpace: "nowrap",
                        padding: "10px 0",
                        display: "flex",
                        gap: 10,
                        justifyContent: isMobile ? "flex-start" : "center",
                    }} className="no-scroll-bar">
                        {[
                            "Tu cara, tu marca",
                            "Multi-formato",
                            "Export a Meta",
                            "Replicar ganadores",
                            "Multi-idioma",
                            "Ángulo: Dolor",
                            "Ángulo: Deseo",
                        ].map((tag, i) => (
                            <span key={i} style={{
                                display: "inline-block",
                                padding: "6px 14px",
                                borderRadius: 100,
                                background: "rgba(255,255,255,0.03)",
                                border: "1px solid rgba(255,255,255,0.06)",
                                color: "#A6A8B6",
                                fontSize: 13,
                                fontWeight: 500,
                                flexShrink: 0
                            }}>
                                • &nbsp; {tag}
                            </span>
                        ))}
                    </div>
                </div>
            </section>

            


            





            

            











            

            





            

            



            

{/* Gallery Section - Moved below Testimonials */}
            <section style={{ padding: "0 24px 100px", background: "transparent", position: "relative", zIndex: 3, overflow: "hidden" }}>
                <div style={{ textAlign: "center" }}>
                    <h2 style={{ fontSize: "clamp(32px, 6vw, 56px)", fontWeight: 900, marginBottom: 16 }}>
                        <span className="mobile-hide">Estos son algunos de los <span className="gradient-text">100 creativos</span> que puedes lograr en 10 minutos</span>
                        <span className="desktop-hide" style={{ fontSize: "28px" }}>+100 creativos generados con ClickADS</span>
                    </h2>
                    <p style={{ fontSize: 18, color: "#A6A8B6", marginBottom: 40, opacity: 0.7 }}>
                        <span className="mobile-hide">Ejemplos reales de usuarios de la plataforma: Imágenes de alto impacto creadas en tiempo récord, listas para Meta Ads</span>
                        <span className="desktop-hide">Ejemplos reales de usuarios de la plataforma</span>
                    </p>

                    <div style={{ maxWidth: 1400, margin: "0 auto", overflow: "hidden", position: "relative" }}>


                        {/* Gradient Fades for Smooth Scroll Appearance */}
                        <div className="mobile-hide" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 200, background: "linear-gradient(to right, #0C0D11, transparent)", zIndex: 2, pointerEvents: "none" }}></div>
                        <div className="mobile-hide" style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 200, background: "linear-gradient(to left, #0C0D11, transparent)", zIndex: 2, pointerEvents: "none" }}></div>

                        {/* Row 1 - Direct */}
                        <div className="scroll-container" style={{ gap: 20, marginBottom: 20 }}>
                            {[
                                "cepillo_secador_1779245619141.jpg", "colageno_1779245588214.jpg", "fem_1779245633013.jpg",
                                "gomitas_de_vinagre_de_manzana_1779245608634.jpg", "nad_boost_1779245622880.jpg", "shampoo_control_grasa_1779245599622.jpg",
                                "colageno_1779245589606.jpg", "cepillo_secador_1779245619952.jpg", "fem_1779245634093.jpg",
                                // Duplicate for infinite effect
                                "cepillo_secador_1779245619141.jpg", "colageno_1779245588214.jpg", "fem_1779245633013.jpg",
                                "gomitas_de_vinagre_de_manzana_1779245608634.jpg", "nad_boost_1779245622880.jpg", "shampoo_control_grasa_1779245599622.jpg",
                                "colageno_1779245589606.jpg", "cepillo_secador_1779245619952.jpg", "fem_1779245634093.jpg"
                            ].map((img, i) => (
                                <div key={`r1-${i}`} className="scroll-card" style={{ borderRadius: 24, overflow: "hidden", height: 280, width: "auto", flexShrink: 0, background: "#101216", border: "1px solid rgba(255,255,255,0.05)" }}>
                                    <div style={{ position: "relative", width: 224, height: "100%" }}>
                                        <Image src={`/imagenes-creadas/${img}`} alt="Creativo" fill style={{ objectFit: "contain" }} sizes="224px" />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Row 2 - Reverse */}
                        <div className="scroll-container-reverse" style={{ gap: 20 }}>
                            {[
                                "gomitas_de_vinagre_de_manzana_1779245610502.jpg", "nad_boost_1779245624449.jpg", "shampoo_control_grasa_1779245600494.jpg",
                                "colageno_1779245591997.jpg", "cepillo_secador_1779245621148.jpg", "fem_1779245636928.jpg",
                                "gomitas_de_vinagre_de_manzana_1779245612073.jpg", "nad_boost_1779245625403.jpg", "shampoo_control_grasa_1779245602211.jpg",
                                // Duplicate for infinite effect
                                "gomitas_de_vinagre_de_manzana_1779245610502.jpg", "nad_boost_1779245624449.jpg", "shampoo_control_grasa_1779245600494.jpg",
                                "colageno_1779245591997.jpg", "cepillo_secador_1779245621148.jpg", "fem_1779245636928.jpg",
                                "gomitas_de_vinagre_de_manzana_1779245612073.jpg", "nad_boost_1779245625403.jpg", "shampoo_control_grasa_1779245602211.jpg"
                            ].map((img, i) => (
                                <div key={`r2-${i}`} className="scroll-card" style={{ borderRadius: 24, overflow: "hidden", height: 280, width: "auto", flexShrink: 0, background: "#101216", border: "1px solid rgba(255,255,255,0.05)" }}>
                                    <div style={{ position: "relative", width: 224, height: "100%" }}>
                                        <Image src={`/imagenes-creadas/${img}`} alt="Creativo" fill style={{ objectFit: "contain" }} sizes="224px" />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Row 3 - Direct */}
                        <div className="scroll-container" style={{ gap: 20, marginTop: 20, marginBottom: 20 }}>
                            {[
                                "colageno_1779245593562.jpg", "fem_1779245639622.jpg", "nad_boost_1779245626383.jpg",
                                "shampoo_control_grasa_1779245603144.jpg", "colageno_1779245594470.jpg", "fem_1779245641651.jpg",
                                "nad_boost_1779245628099.jpg", "shampoo_control_grasa_1779245604108.jpg", "colageno_1779245595830.jpg",
                                // Duplicate for infinite effect
                                "colageno_1779245593562.jpg", "fem_1779245639622.jpg", "nad_boost_1779245626383.jpg",
                                "shampoo_control_grasa_1779245603144.jpg", "colageno_1779245594470.jpg", "fem_1779245641651.jpg",
                                "nad_boost_1779245628099.jpg", "shampoo_control_grasa_1779245604108.jpg", "colageno_1779245595830.jpg"
                            ].map((img, i) => (
                                <div key={`r3-${i}`} className="scroll-card" style={{ borderRadius: 24, overflow: "hidden", height: 280, width: "auto", flexShrink: 0, background: "#101216", border: "1px solid rgba(255,255,255,0.05)" }}>
                                    <div style={{ position: "relative", width: 224, height: "100%" }}>
                                        <Image src={`/imagenes-creadas/${img}`} alt="Creativo" fill style={{ objectFit: "contain" }} sizes="224px" />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Row 4 - Reverse */}
                        <div className="scroll-container-reverse" style={{ gap: 20 }}>
                            {[
                                "gomitas_de_vinagre_de_manzana_1779245615044.jpg", "nad_boost_1779245629501.jpg", "shampoo_control_grasa_1779245605285.jpg",
                                "colageno_1779245597431.jpg", "fem_1779245643022.jpg", "shampoo_control_grasa_1779245607056.jpg",
                                "colageno_1779245598515.jpg", "shampoo_control_grasa_1779245607697.jpg",
                                // Duplicate for infinite effect
                                "gomitas_de_vinagre_de_manzana_1779245615044.jpg", "nad_boost_1779245629501.jpg", "shampoo_control_grasa_1779245605285.jpg",
                                "colageno_1779245597431.jpg", "fem_1779245643022.jpg", "shampoo_control_grasa_1779245607056.jpg",
                                "colageno_1779245598515.jpg", "shampoo_control_grasa_1779245607697.jpg"
                            ].map((img, i) => (
                                <div key={`r4-${i}`} className="scroll-card" style={{ borderRadius: 24, overflow: "hidden", height: 280, width: "auto", flexShrink: 0, background: "#101216", border: "1px solid rgba(255,255,255,0.05)" }}>
                                    <div style={{ position: "relative", width: 224, height: "100%" }}>
                                        <Image src={`/imagenes-creadas/${img}`} alt="Creativo" fill style={{ objectFit: "contain" }} sizes="224px" />
                                    </div>
                                </div>
                            ))}
                        </div>

                    </div>
                    <div style={{ marginTop: 40, display: "flex", justifyContent: "center" }}>
                        <a href="#precio" className="btn-primary btn-cta pulse-btn" style={{ background: "#6E38F7", borderRadius: 12, padding: "16px 32px", fontSize: 18, fontWeight: 700, boxShadow: "0 0 50px rgba(110, 56, 247,0.5), inset 0 1px 0 rgba(255,255,255,0.2)", display: "inline-flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
                            Generar mis primeros 100 creativos →
                        </a>
                    </div>
                </div>
            </section>


            {/* WHATSAPP REVIEWS AI SECTION */}
<section style={{ padding: "20px 24px 100px", background: "transparent", position: "relative", zIndex: 3, borderTop: "1px solid rgba(110, 56, 247, 0.1)" }}>
                <div style={{ maxWidth: 1100, margin: "0 auto" }}>
                    
                    {/* Header */}
                    <div style={{ textAlign: "center", marginBottom: 60 }}>
                        <div style={{ border: "1px solid rgba(16, 185, 129, 0.3)", color: "#3DD68C", fontSize: 11, fontWeight: 700, padding: "8px 24px", borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 20, letterSpacing: "0.1em", textTransform: "uppercase", background: "rgba(16, 185, 129, 0.05)" }}>
                            <span>💬</span> NUEVA HERRAMIENTA DISPONIBLE
                        </div>
                        <h2 style={{ fontSize: "clamp(32px, 5vw, 56px)", fontWeight: 900, marginBottom: 24, lineHeight: 1.15 }}>
                            WhatsApp <span style={{ background: "linear-gradient(135deg, #3DD68C, #3DD68C)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Reviews AI</span>
                        </h2>
                        <p style={{ fontSize: 19, color: "#A6A8B6", maxWidth: 750, margin: "0 auto", lineHeight: 1.6 }}>
                            Genera capturas de pantalla hiperrealistas de conversaciones de WhatsApp de clientes felices con fotos de tu producto. Úsalas en tus landing pages y redes sociales para disparar la confianza de tus clientes.
                        </p>
                    </div>

                    {/* Features and Simulated GIF Grid */}
                    <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 48, alignItems: "center" }} className="mobile-grid-1">
                        
                        {/* Left: Product Advantages */}
                        <div style={{ textAlign: "left" }}>
                            <h3 style={{ fontSize: 24, fontWeight: 900, color: "#fff", marginBottom: 24 }}>
                                Genera pruebas sociales que cierran ventas solos
                            </h3>
                            <p style={{ fontSize: 15, color: "#A6A8B6", lineHeight: 1.7, marginBottom: 32 }}>
                                El 92% de los compradores en internet lee reseñas antes de comprar. Las capturas de WhatsApp de clientes reales enviando una foto de su pedido y agradeciendo son la prueba social con mayor conversión en el mercado.
                            </p>

                            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                                {[
                                    { icon: "💬", title: "Textos Persuasivos con IA", desc: "La IA redacta comentarios ultra-naturales, con jergas latinas, emojis y errores ortográficos comunes para simular la realidad." },
                                    { icon: "📸", title: "Integración de Producto Real", desc: "Sube la foto de tu producto y la IA la incrusta de forma nativa en la conversación como si el cliente la hubiera tomado." },
                                    { icon: "🎨", title: "Simulador de Interfaz de Alta Fidelidad", desc: "Elige nombres, fotos de perfil, nivel de batería, señal de Wi-Fi y hora exacta para crear la captura de pantalla perfecta." }
                                ].map((feat, idx) => (
                                    <div key={idx} style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                                        <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(16, 185, 129, 0.1)", border: "1px solid rgba(16, 185, 129, 0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>
                                            {feat.icon}
                                        </div>
                                        <div>
                                            <h4 style={{ fontSize: 16, fontWeight: 800, color: "#fff", marginBottom: 4 }}>{feat.title}</h4>
                                            <p style={{ fontSize: 13, color: "#A6A8B6", lineHeight: 1.5 }}>{feat.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Right: Preview of the tool */}
                        <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                            <div style={{ 
                                position: "relative",
                                width: "100%",
                                background: "rgba(255, 255, 255, 0.02)",
                                border: "1px solid rgba(255, 255, 255, 0.08)",
                                borderRadius: 24,
                                padding: 12,
                                boxShadow: "0 30px 60px rgba(0,0,0,0.6), 0 0 50px rgba(16, 185, 129, 0.15)"
                            }}>
                                <img 
                                    src="/ugc/wa_reviews_tool.jpg" 
                                    alt="WhatsApp Reviews AI Interface" 
                                    style={{ 
                                        width: "100%", 
                                        height: "auto", 
                                        borderRadius: 16,
                                        display: "block"
                                    }} 
                                />
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* COMPARATIVE SECTION */}
            <section style={{ padding: "80px 24px 100px", background: "transparent", position: "relative", zIndex: 3, borderTop: "1px solid rgba(110, 56, 247, 0.1)" }}>
                <div style={{ maxWidth: 1100, margin: "0 auto" }}>
                    
                    {/* Header */}
                    <div style={{ textAlign: "center", marginBottom: 50 }}>
                        <div style={{ border: "1px solid rgba(110, 56, 247, 0.3)", color: "#A084FF", fontSize: 11, fontWeight: 700, padding: "8px 24px", borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 20, letterSpacing: "0.1em", textTransform: "uppercase", background: "rgba(110, 56, 247, 0.05)" }}>
                            📊 TABLA COMPARATIVA
                        </div>
                        <h2 style={{ fontSize: "clamp(32px, 5vw, 48px)", fontWeight: 900, marginBottom: 16, lineHeight: 1.15 }}>
                            ClickADS frente a <span className="gradient-text">otras alternativas</span>
                        </h2>
                        <p style={{ fontSize: 16, color: "#A6A8B6", maxWidth: 600, margin: "0 auto", lineHeight: 1.6 }}>
                            Mira por qué ClickADS es la solución definitiva y más rentable para crear creativos y landings que sí venden en tu ecommerce.
                        </p>
                    </div>

                    {/* Table Container */}
                    <div className="comparison-table-wrapper" style={{ position: "relative", paddingBottom: "20px" }}>
                        <div className="comparison-table-container" style={{ 
                            background: "rgba(13, 13, 20, 0.4)", 
                            border: "1px solid rgba(255, 255, 255, 0.05)", 
                            borderRadius: 24, 
                            padding: "24px",
                            overflowX: "auto",
                            boxShadow: "0 20px 50px rgba(0,0,0,0.3)"
                        }}>
                            <table className="comparison-table" style={{ width: "100%", borderCollapse: "collapse", minWidth: 800, textAlign: "left" }}>
                            <thead>
                                <tr style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.08)" }}>
                                    <th style={{ padding: "16px 20px", color: "#A6A8B6", fontWeight: 700, fontSize: 14 }}>Característica</th>
                                    <th style={{ 
                                        padding: "16px 20px", 
                                        color: "#A084FF", 
                                        fontWeight: 900, 
                                        fontSize: 16,
                                        background: "rgba(110, 56, 247, 0.08)",
                                        borderRadius: "12px 12px 0 0",
                                        textAlign: "center"
                                    }}>ClickADS ✨</th>
                                    <th style={{ padding: "16px 20px", color: "#E5E7EB", fontWeight: 700, fontSize: 14, textAlign: "center" }}>ChatGPT</th>
                                    <th style={{ padding: "16px 20px", color: "#E5E7EB", fontWeight: 700, fontSize: 14, textAlign: "center" }}>Canva</th>
                                    <th style={{ padding: "16px 20px", color: "#E5E7EB", fontWeight: 700, fontSize: 14, textAlign: "center" }}>Diseñador Freelance</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[
                                    { feat: "+100 creativos en minutos", c: "✅", g: "❌", cv: "❌", df: "❌" },
                                    { feat: "Ángulos de venta automáticos", c: "✅", g: "⚠️ Manual", cv: "❌", df: "⚠️ Depende" },
                                    { feat: "Diseñado para Meta Ads", c: "✅", g: "❌", cv: "❌", df: "⚠️" },
                                    { feat: "Investigación de mercado", c: "✅", g: "❌", cv: "❌", df: "❌" },
                                    { feat: "Landing Page IA", c: "✅", g: "❌", cv: "❌", df: "❌" },
                                    { feat: "Generador de UGC", c: "✅", g: "❌", cv: "❌", df: "❌" },
                                    { feat: "Exportar listo para Shopify", c: "✅", g: "❌", cv: "❌", df: "❌" },
                                    { feat: "Pago único", c: "✅", g: "❌ Suscripción", cv: "❌ Suscripción", df: "❌ Pago por proyecto" },
                                    { feat: "Pensado para ecommerce", c: "✅", g: "⚠️ General", cv: "⚠️ General", df: "⚠️" }
                                ].map((row, idx) => (
                                    <tr key={idx} style={{ 
                                        borderBottom: idx === 8 ? "none" : "1px solid rgba(255, 255, 255, 0.04)",
                                        background: idx % 2 === 0 ? "rgba(255, 255, 255, 0.01)" : "transparent"
                                    }}>
                                        <td style={{ padding: "18px 20px", color: "#E5E7EB", fontWeight: 600, fontSize: 14 }}>
                                            {row.feat}
                                        </td>
                                        <td style={{ 
                                            padding: "18px 20px", 
                                            fontWeight: 800, 
                                            fontSize: 15,
                                            background: "rgba(110, 56, 247, 0.04)",
                                            textAlign: "center",
                                            color: "#3DD68C"
                                        }}>
                                            <span>
                                                {row.c}
                                            </span>
                                        </td>
                                        <td style={{ padding: "18px 20px", color: row.g.includes("⚠️") ? "#FBBF24" : "#FF6B70", fontSize: 13, textAlign: "center", fontWeight: 500 }}>
                                            {row.g}
                                        </td>
                                        <td style={{ padding: "18px 20px", color: row.cv.includes("⚠️") ? "#FBBF24" : "#FF6B70", fontSize: 13, textAlign: "center", fontWeight: 500 }}>
                                            {row.cv}
                                        </td>
                                        <td style={{ padding: "18px 20px", color: row.df.includes("⚠️") ? "#FBBF24" : "#FF6B70", fontSize: 13, textAlign: "center", fontWeight: 500 }}>
                                            {row.df}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    </div>
                </div>
            </section>





            



{/* Landing Page Showcase Section */}
            <section style={{ padding: "120px 24px", background: "transparent", position: "relative", zIndex: 10 }}>
                <div style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1.1fr", gap: 80, alignItems: "center" }} className="mobile-stack">
                    <div className="mobile-text-center">
                        <div style={{ background: "rgba(110, 56, 247,0.1)", border: "1px solid rgba(110, 56, 247,0.2)", color: "#A084FF", fontSize: 13, fontWeight: 800, padding: "8px 20px", borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 32 }} className="mobile-center-flex">
                            <Zap size={14} /> GENERADOR DE LANDINGS CON IA
                        </div>
                        <h2 style={{ fontSize: "clamp(32px, 5vw, 64px)", fontWeight: 900, lineHeight: 1.1, marginBottom: 32 }}>
                            Crea Landings de <br />
                            <span style={{ background: "rgba(110, 56, 247,0.15)", padding: "0 12px", borderRadius: 8 }}>Venta Profesionales</span> <br />
                            en <span className="gradient-text">Menos de 10 Minutos</span>
                        </h2>
                        <p style={{ fontSize: 19, color: "#A6A8B6", lineHeight: 1.7, marginBottom: 48, maxWidth: 540 }} className="mobile-center-flex">
                            Nuestra IA genera secciones de landing pages optimizadas para vender, utilizando estructuras probadas de marketing de respuesta directa.
                            Convierte visitantes en compradores sin tener que contratar diseñadores ni copywriters.
                        </p>
                        <div style={{ display: "flex", gap: 16 }} className="mobile-center-flex">
                            <a href="#precio" className="btn-primary" style={{ padding: "18px 40px", borderRadius: 16, fontSize: 18, fontWeight: 900 }}>✦ Acceder a la APP Con Descuento</a>
                        </div>
                    </div>

                    <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
                        {/* Phone Mockup Frame */}
                        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                            {/* Arrow Left */}
                            <button
                                onClick={prevLanding}
                                style={{
                                    background: "rgba(255,255,255,0.05)",
                                    border: "1px solid rgba(255,255,255,0.1)",
                                    color: "#fff",
                                    width: 48,
                                    height: 48,
                                    borderRadius: "50%",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    cursor: "pointer",
                                    transition: "0.2s"
                                }}
                                className="hover-scale"
                            >
                                <ChevronLeft size={24} />
                            </button>

                            <div style={{
                                width: 320,
                                height: 650,
                                background: "#0C0D11",
                                borderRadius: 54,
                                padding: "16px",
                                border: "10px solid #1a1a1a",
                                boxShadow: "0 60px 120px -20px rgba(0,0,0,0.9), 0 0 50px rgba(110, 56, 247,0.25)",
                                position: "relative",
                                overflow: "hidden"
                            }}>
                                {/* Scrollable Content inside Phone */}
                                <div className="custom-scrollbar" style={{
                                    width: "100%",
                                    height: "100%",
                                    borderRadius: 36,
                                    background: "#fff",
                                    overflowY: "auto",
                                    position: "relative",
                                    WebkitOverflowScrolling: "touch",
                                    paddingTop: 44
                                }} key={landingIndex}>
                                    <Image src={landingImages[landingIndex]} alt="Landing Demo Example" width={320} height={1200} style={{ width: "100%", height: "auto", display: "block" }} />
                                </div>
                                {/* Status Bar for realism */}
                                <div style={{ position: "absolute", top: 12, left: 0, right: 0, padding: "0 28px", display: "flex", justifyContent: "space-between", alignItems: "center", zIndex: 110, fontSize: 13, fontWeight: 700, color: "#000", fontFamily: "sans-serif", pointerEvents: "none" }}>
                                    <span>11:42 p.m.</span>
                                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                        <div style={{ display: "flex", gap: 1.5, alignItems: "flex-end", height: 10 }}>
                                            {[1, 2, 3, 4].map(i => <div key={i} style={{ width: 3, height: i * 2.5, background: "#000", borderRadius: 1 }}></div>)}
                                        </div>
                                        <Wifi size={14} />
                                        <Battery size={16} />
                                    </div>
                                </div>
                                {/* Device elements */}
                                <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 140, height: 32, background: "#1a1a1a", borderBottomLeftRadius: 18, borderBottomRightRadius: 18, zIndex: 100 }}></div>
                            </div>

                            {/* Arrow Right */}
                            <button
                                onClick={nextLanding}
                                style={{
                                    background: "rgba(255,255,255,0.05)",
                                    border: "1px solid rgba(255,255,255,0.1)",
                                    color: "#fff",
                                    width: 48,
                                    height: 48,
                                    borderRadius: "50%",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    cursor: "pointer",
                                    transition: "0.2s"
                                }}
                                className="hover-scale"
                            >
                                <ChevronRight size={24} />
                            </button>
                        </div>
                        {/* Instruction Text */}
                        <div style={{ position: "absolute", bottom: -50, fontSize: 11, color: "#8B8E9C", fontWeight: 800, letterSpacing: 2, background: "rgba(110, 56, 247,0.05)", padding: "4px 12px", borderRadius: 100 }}>↓ HAZ SCROLL PARA VER LA LANDING</div>
                    </div>
                </div>
            </section>












            {/* Landing Pages Showcase */}
            <section style={{ padding: "80px 24px", background: "transparent", textAlign: "center", position: "relative", zIndex: 10, overflow: "hidden" }}>
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none", opacity: 0.4, background: "radial-gradient(ellipse at center, rgba(110, 56, 247, 0.18) 0%, transparent 70%)" }} />
                <div style={{ maxWidth: 1100, margin: "0 auto", position: "relative" }}>
                    <h2 style={{ fontSize: "clamp(26px, 5vw, 48px)", fontWeight: 900, marginBottom: 12 }}>
                        Estas landings ya venden. <span style={{ color: "#A084FF" }}>Las tuyas pueden ser las próximas.</span>
                    </h2>
                    <p style={{ fontSize: 18, color: "#8B8E9C", marginBottom: 48 }}>Landings que convierten para cada nicho</p>

                    {/* 3D stage container */}
                    <div style={{ perspective: "1400px", height: stageHeight, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", width: "100%", maxWidth: 900, margin: "0 auto" }}>
                        {/* 3D rotating carousel track */}
                        <div style={{
                            position: "relative",
                            width: cardWidth,
                            height: cardHeight,
                            transformStyle: "preserve-3d",
                            transform: `rotateY(${rotationY}deg)`,
                            transition: hasTransition ? "transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)" : "none",
                        }}>
                            {showcaseLandings.map((item, idx) => {
                                const cardAngle = idx * anglePerCard;
                                return (
                                    <a
                                        key={idx}
                                        href={item.url}
                                        className="absolute group block"
                                        style={{
                                            width: cardWidth,
                                            height: cardHeight,
                                            left: 0,
                                            top: 0,
                                            transform: `rotateY(${cardAngle}deg) translateZ(${radius}px)`,
                                            backfaceVisibility: "visible",
                                        }}
                                        onMouseEnter={() => setIsPaused(true)}
                                        onMouseLeave={() => setIsPaused(false)}
                                    >
                                        <div style={{
                                            position: "absolute",
                                            inset: 0,
                                            borderRadius: isMobile ? 24 : 32,
                                            padding: 1,
                                            background: "linear-gradient(135deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.04) 100%)",
                                            backdropFilter: "blur(12px)",
                                            border: "1px solid rgba(255,255,255,0.1)",
                                            boxShadow: "0 24px 48px -12px rgba(0,0,0,0.65)",
                                            overflow: "hidden",
                                            transition: "all 0.3s ease",
                                        }}
                                        className="group-hover:border-purple-500/50 group-hover:shadow-[0_0_30px_rgba(110, 56, 247,0.3)]">
                                            <div style={{
                                                width: "100%",
                                                height: "100%",
                                                borderRadius: isMobile ? 18 : 24,
                                                overflow: "hidden",
                                                background: "#0C0D11",
                                                border: `${isMobile ? 6 : 8}px solid #1a1a1a`,
                                                position: "relative"
                                            }}>
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    style={{
                                                        width: "100%",
                                                        height: "100%",
                                                        objectFit: "cover",
                                                        objectPosition: "top",
                                                        display: "block"
                                                    }}
                                                />
                                                <div style={{
                                                    position: "absolute",
                                                    bottom: 0,
                                                    left: 0,
                                                    right: 0,
                                                    height: 60,
                                                    background: "linear-gradient(transparent, rgba(0,0,0,0.8))"
                                                }} />
                                            </div>
                                        </div>
                                    </a>
                                );
                            })}
                        </div>
                    </div>

                    {/* Carousel navigation controls */}
                    <div style={{ display: "flex", gap: 16, justifyContent: "center", alignItems: "center", marginTop: 40, position: "relative", zIndex: 20 }}>
                        <button
                            type="button"
                            onClick={() => rotateCarousel(anglePerCard)}
                            style={{
                                padding: 12,
                                borderRadius: "50%",
                                background: "rgba(255,255,255,0.05)",
                                border: "1px solid rgba(255,255,255,0.1)",
                                color: "#fff",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                transition: "all 0.2s"
                            }}
                            className="hover-scale"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsPaused(!isPaused)}
                            style={{
                                padding: "10px 20px",
                                borderRadius: 100,
                                background: "rgba(255,255,255,0.05)",
                                border: "1px solid rgba(255,255,255,0.1)",
                                color: "#fff",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                                fontSize: 14,
                                fontWeight: 500,
                                transition: "all 0.2s"
                            }}
                            className="hover-scale"
                        >
                            {isPaused ? <Play size={14} fill="#fff" /> : <Pause size={14} fill="#fff" />}
                            {isPaused ? "Reanudar" : "Pausar"}
                        </button>
                        <button
                            type="button"
                            onClick={() => rotateCarousel(-anglePerCard)}
                            style={{
                                padding: 12,
                                borderRadius: "50%",
                                background: "rgba(255,255,255,0.05)",
                                border: "1px solid rgba(255,255,255,0.1)",
                                color: "#fff",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                transition: "all 0.2s"
                            }}
                            className="hover-scale"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>

                    <div style={{ marginTop: 48 }}>
                        <a href="#precio" className="btn-primary" style={{ padding: "18px 48px", borderRadius: 100, fontSize: 17, fontWeight: 700, background: "#6E38F7", boxShadow: "0 0 40px rgba(110, 56, 247,0.4)", textDecoration: "none", display: "inline-block" }}>
                            ✦ Quiero mis Landings →
                        </a>
                    </div>
                </div>
            </section>

            {/* The Solution */}
            <section style={{ padding: "100px 24px", textAlign: "center" }}>
                <h2 style={{ fontSize: "clamp(32px, 5vw, 64px)", fontWeight: 900, marginBottom: 16 }}>
                    La Solución: <span className="gradient-text">ClickADS</span>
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
                            background: "#0A0A10",
                            border: "1px solid rgba(255,255,255,0.05)",
                            borderRadius: 20,
                            padding: "24px 16px",
                            textAlign: "center",
                            position: "relative",
                            zIndex: 10
                        }}>
                            <div style={{ fontSize: 32, fontWeight: 900, color: "#fff", marginBottom: 4 }}>{stat.val}</div>
                            <div style={{ fontSize: 10, fontWeight: 800, color: "#6B6E7B", letterSpacing: "0.1em" }}>{stat.label}</div>
                        </div>
                    ))}
                </div>

                {/* Testimonials moved up */}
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
                                textAlign: "center",
                                position: "relative",
                                zIndex: 10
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

                    <div style={{ maxWidth: "100%", position: "relative" }}>
                        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 60, background: "linear-gradient(to right, #0C0D11, transparent)", zIndex: 2, pointerEvents: "none" }}></div>
                        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 60, background: "linear-gradient(to left, #0C0D11, transparent)", zIndex: 2, pointerEvents: "none" }}></div>

                        <div className="custom-scrollbar" style={{
                            display: "flex",
                            gap: 20,
                            padding: "20px 5vw",
                            overflowX: "auto",
                            scrollSnapType: "x mandatory",
                            scrollBehavior: "smooth",
                            WebkitOverflowScrolling: "touch",
                            scrollbarWidth: "none",
                            msOverflowStyle: "none"
                        }}>
                            {[
                                "IMG_8120.jpg", "IMG_8121.jpg", "IMG_8146.jpg", "IMG_8151.jpg", "IMG_8153.jpg",
                                "WhatsApp Image 2026-05-26 at 8.35.37 PM (1).jpeg",
                                "WhatsApp Image 2026-05-26 at 8.35.37 PM (2).jpeg",
                                "WhatsApp Image 2026-05-26 at 8.35.37 PM (3).jpeg",
                                "WhatsApp Image 2026-05-26 at 8.35.37 PM (4).jpeg",
                                "WhatsApp Image 2026-05-26 at 8.35.37 PM.jpeg",
                                "WhatsApp Image 2026-05-26 at 8.35.38 PM.jpeg"
                            ].map((img, i) => (
                                <div key={i} style={{
                                    width: 300,
                                    height: 600,
                                    flexShrink: 0,
                                    borderRadius: 24,
                                    overflow: "hidden",
                                    border: "1px solid rgba(255,255,255,0.1)",
                                    background: "#101216",
                                    boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
                                    scrollSnapAlign: "center",
                                    position: "relative"
                                }}>
                                    <Image src={`/testimonials/${img}`} alt="WhatsApp Testimonial" fill style={{ objectFit: "contain", objectPosition: "center" }} sizes="(max-width: 768px) 100vw, 33vw" />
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
                                title: "Generador de Landing Pages",
                                desc: "Crea landing pages de alta conversión listas para exportar e integrar directamente en Shopify y WooCommerce. Sin código, sin diseñador.",
                                icon: <Layout size={20} />
                            }
                        ].map((item, i) => (
                            <div key={i} style={{
                                background: "#101216",
                                border: "1px solid rgba(255,255,255,0.05)",
                                borderRadius: 32,
                                padding: "40px 32px",
                                textAlign: "center",
                                position: "relative",
                                zIndex: 10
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

            {/* Gallery Section Removed - Now Just Bonus Section */}
            <section style={{ padding: "24px 24px" }}>


                {/* Bonus Section */}
                <div style={{ marginTop: 24, textAlign: "center" }}>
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
                            },
                            {
                                num: "5",
                                title: "Plantilla de Campaña de Testeo 100 → 3 → 1",
                                desc: "Cómo subir tus 100 anuncios a Meta, cuánto presupuesto ponerle, cuándo pausar, cómo quedarte con los 3 mejores y escalar tu ganador con «Replicar ganadores».",
                                val: "$47",
                                icon: <Zap size={20} />
                            },
                            {
                                num: "6",
                                title: "Arranque en 15 Minutos por WhatsApp",
                                desc: "Te acompañamos por WhatsApp a conectar tu clave de APIMart y a sacar tu primer lote de anuncios. No te quedas trabado en la configuración.",
                                val: "$37",
                                icon: <MessageSquare size={20} />
                            }
                        ].map((item, i) => (
                            <div key={i} style={{
                                background: "#101216",
                                border: "1px solid rgba(110, 56, 247,0.1)",
                                borderRadius: 32,
                                padding: "40px 32px",
                                textAlign: "center",
                                position: "relative",
                                zIndex: 10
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

                    {/* SUPER BONUS EXTRA: RESEARCH */}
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
                            <div style={{ background: "#6E38F7", color: "#fff", fontSize: 11, fontWeight: 900, padding: "6px 16px", borderRadius: 100, display: "inline-block", marginBottom: 24 }}>SISTEMA DE INVESTIGACIÓN (VALORADO EN $199 USD)</div>
                            <h3 style={{ fontSize: "clamp(24px, 4vw, 36px)", fontWeight: 900, color: "#fff", marginBottom: 16 }}>
                                Análisis e Investigación de Mercado <span className="gradient-text">Nivel Dios</span>
                            </h3>
                            <p style={{ fontSize: "clamp(16px, 2vw, 19px)", color: "#D1D5DB", lineHeight: 1.6, maxWidth: 850, margin: "0 auto", fontWeight: 500 }}>
                                Olvídate de adivinar cómo vender. Solo dinos qué producto tienes y nuestra Inteligencia Artificial creará un <strong>reporte colosal de 30 capítulos en 30 segundos</strong> listos para descargar en PDF.
                            </p>
                        </div>
                    </div>


                </div>
            </section>







            {/* Pricing Section */}
            <section style={{ padding: "120px 24px", background: "transparent", scrollMarginTop: "100px" }} id="precio" >
                <div style={{ maxWidth: 1100, margin: "0 auto", textAlign: "center" }}>
                    <h2 style={{ fontSize: "clamp(32px, 5vw, 48px)", fontWeight: 900, marginBottom: 16 }}>Un solo anuncio quemado te cuesta más que $27</h2>
                    <p style={{ fontSize: 18, color: "#A6A8B6", marginBottom: 40 }}>Acceso inmediato a todas las herramientas. Pago único, sin mensualidades.</p>

                    {/* Nota personal: por qué es pago único */}
                    <div style={{ maxWidth: 700, margin: "0 auto 48px", textAlign: "left", background: "rgba(110, 56, 247, 0.08)", border: "1px solid rgba(110, 56, 247, 0.28)", borderRadius: 20, padding: isMobile ? 24 : 32 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#A084FF", marginBottom: 12 }}>Por qué es pago único</div>
                        <p style={{ fontFamily: "var(--font-display)", fontSize: isMobile ? 22 : 26, fontWeight: 700, lineHeight: 1.25, color: "#fff", margin: "0 0 12px" }}>
                            Estoy cansada de las suscripciones. Por eso ClickAds es <span style={{ color: "#A084FF" }}>pago único</span>.
                        </p>
                        <p style={{ fontSize: 16, lineHeight: 1.6, color: "#A6A8B6", margin: "0 0 16px" }}>
                            Como tú, pago mes a mes por herramientas que a veces ni uso. No quería hacerte lo mismo: pagas una vez y ClickAds es tuyo para siempre, sin mensualidades. Una oferta así no la vas a volver a ver.
                        </p>
                        <div style={{ fontSize: 14, fontWeight: 600, color: "#fff" }}>— María, creadora de ClickAds</div>
                    </div>

                    {/* Inclusion Breakdown List */}
                    <div style={{
                        background: "#0C0D11",
                        border: "1px solid rgba(110, 56, 247,0.2)",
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
                                { t: "Generador de Volumen Industrial", v: "$359" },
                                { t: "Angle-Splitter Automático", v: "$174" },
                                { t: "Generador de Landing Pages", v: "$199" },
                                { t: "Guiones Premium UGC", v: "$149" },
                                { t: "Aniquilador de Objeciones", v: "$129" },
                                { t: "Whatsapp Closer & Simulator", v: "$249" },
                                { t: "SUPER BONUS: Investigación IA", v: "$199" },
                                { t: "BONUS: Updates de por Vida", v: "Incalculable" },
                                { t: "BONUS: Plantilla de Campaña de Testeo 100 → 3 → 1", v: "$47" },
                                { t: "BONUS: Arranque en 15 Minutos por WhatsApp", v: "$37" },
                                { t: "Garantía de 7 días: 100 anuncios o te devolvemos tu dinero", v: "Cero riesgo" }
                            ].map((item, idx) => (
                                <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 15, borderBottom: idx !== 9 ? "1px solid rgba(255,255,255,0.03)" : "none", paddingBottom: idx !== 9 ? 16 : 0 }}>
                                    <div style={{ color: "#fff", display: "flex", alignItems: "center", gap: 12 }}>
                                        <div style={{ color: "#3DD68C", fontWeight: 900 }}>✓</div> {item.t}
                                    </div>
                                    <div style={{ color: "#B9A3FF", fontWeight: 700 }}>{item.v}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Main Pricing Card */}
                    <div style={{
                        background: "#0C0D11",
                        border: "2px solid #6E38F7",
                        borderRadius: 40,
                        padding: "80px 40px",
                        position: "relative",
                        zIndex: 5,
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
                                <span style={{ fontSize: "clamp(60px, 12vw, 96px)", fontWeight: 900, color: "#fff", letterSpacing: "-0.04em" }}>$27</span>
                                <span style={{ fontSize: 24, color: "#6B6E7B", fontWeight: 700 }}>USD</span>
                            </div>
                            <div style={{ marginTop: 24, marginBottom: 12 }}>
                                <span style={{ fontSize: 22, color: "#fff", fontWeight: 900, background: "rgba(110, 56, 247,0.2)", border: "1px solid rgba(110, 56, 247,0.4)", padding: "12px 32px", borderRadius: 100, display: "inline-block", letterSpacing: "0.02em" }}>
                                    Pago Único · Acceso de Por Vida
                                </span>
                            </div>
                            <div style={{ marginTop: 16, background: "rgba(110, 56, 247, 0.1)", border: "1px solid rgba(110, 56, 247, 0.2)", color: "#A084FF", fontSize: 14, fontWeight: 800, padding: "8px 24px", borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 8 }}>
                                ⚠️ ATENCIÓN: Quedan {cupos} de los 100 cupos para esta oferta
                            </div>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 20, textAlign: "left", maxWidth: 450, margin: "0 auto 64px" }}>
                            {[
                                "Acceso inmediato a la plataforma",
                                "Todos los bonus incluidos",
                                "Garantía de 7 días sin preguntas",
                                "Acceso de por vida (Pago único)",
                                "Soporte y actualizaciones"
                            ].map(feat => (
                                <div key={feat} style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 18, color: "#D1D5DB", fontWeight: 600 }}>
                                    <div style={{ color: "#A084FF", fontSize: 20 }}>✓</div> {feat}
                                </div>
                            ))}
                        </div>

                        <a href={MONTHLY_CHECKOUT_URL} onClick={() => fbq("track", "InitiateCheckout", { content_name: "ClickAds", content_ids: ["prod_HZ3q85u24J4Gd"], content_type: "product", num_items: 1, value: CLICKADS_PRICE, currency: CLICKADS_CURRENCY })} className="btn-primary" style={{ width: "100%", justifyContent: "center", padding: "24px 40px", borderRadius: 20, fontSize: 24, fontWeight: 900, boxShadow: "0 20px 40px rgba(110, 56, 247,0.3)" }}>
                            Acceder a la APP Con Descuento &rarr;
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
            <section style={{ padding: "80px 24px", background: "transparent" }}>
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
                    <div style={{ background: "rgba(110, 56, 247, 0.08)", border: "1px solid rgba(110, 56, 247, 0.35)", borderRadius: 24, padding: "28px 24px", margin: "0 auto 40px", maxWidth: 640 }}>
                        <div style={{ fontSize: 12, fontWeight: 800, color: "#A084FF", letterSpacing: "0.12em", marginBottom: 10 }}>+ SEGUNDA GARANTÍA</div>
                        <h3 style={{ fontSize: "clamp(22px, 3.5vw, 30px)", fontWeight: 800, color: "#fff", marginBottom: 12, lineHeight: 1.2 }}>100 anuncios en 7 días o te devolvemos tu dinero</h3>
                        <p style={{ fontSize: 16, color: "#A6A8B6", lineHeight: 1.6 }}>
                            Si en 7 días no tienes tus primeros 100 anuncios con tu marca, o simplemente no te gustó, nos escribes y te devolvemos los $27. Sin preguntas.
                        </p>
                    </div>
                    <p style={{ fontSize: 14, fontStyle: "italic", color: "#6B6E7B", marginBottom: 48 }}>
                        ClickADS no es para curiosos. Es para dueños de productos físicos que quieren escalar con volumen real.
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
            <section style={{ padding: "100px 24px" }} id="faq" >
                <div style={{ maxWidth: 800, margin: "0 auto" }}>
                    <h2 style={{ fontSize: 32, fontWeight: 900, textAlign: "center", marginBottom: 48 }}>Preguntas Frecuentes</h2>
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        {[
                            {
                                q: "¿Necesito ser diseñador o copywriter?",
                                a: "No. Necesitas criterio para testear y medir. ClickADS te entrega volumen y estructura profesional para que tus anuncios conviertan."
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
                                a: "Sí, es un pago único de solo $27 USD para acceso de por vida a la herramienta. Sin cuotas mensuales ni cobros adicionales."
                            },
                            {
                                q: "¿Ya probé Canva/ChatGPT... por qué esto sería distinto?",
                                a: "Porque esas herramientas te ponen en modo 'artesano'. ClickADS te pone en modo testing: 100 piezas, ahora, para encontrar ganadores rápido."
                            },
                            {
                                q: "¿Tiene algún límite de creación?",
                                a: "No. Conectas tu propia clave de APIMart y pagas la IA directamente, a precio de costo: unos centavos por imagen, sin créditos ni mensualidades de nuestra parte. En la app tienes un tutorial para conectarla en minutos."
                            },
                            {
                                q: "¿Hay algún plan gratuito para probar?",
                                a: "No ofrecemos plan free. Ofrecemos algo mejor: dos garantías. La de Funcionamiento: si la app presenta errores técnicos que impidan su uso, te devolvemos el 100% de tu dinero. Y la de 7 días: si en 7 días no tienes tus primeros 100 anuncios o no te gustó, te devolvemos los $27 sin preguntas."
                            }
                        ].map(f => <FaqItem key={f.q} q={f.q} a={f.a} />)}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer style={{ padding: "80px 24px 40px", borderTop: "1px solid rgba(255,255,255,0.05)", textAlign: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", marginBottom: 24 }}>
                    <img src="/brand/isotipo.svg" alt="" style={{ height: 40, width: 40 }} />
                        <img src="/brand/logotipo-negativo.png" alt="ClickAds" style={{ height: 31, width: "auto" }} />
                </div>
                <p style={{ color: "#6B6E7B", fontSize: 14, marginBottom: 32, maxWidth: 600, margin: "0 auto 32px" }}>
                    Revolucionando el testeo de creativos con Inteligencia Artificial Industrial.
                </p>
                <div style={{ display: "flex", justifyContent: "center", gap: 32, fontSize: 14, color: "#A6A8B6" }}>
                    <a href={WHATSAPP_URL} style={{ textDecoration: "none", color: "inherit" }}>Soporte WhatsApp</a>
                    <a href="#" style={{ textDecoration: "none", color: "inherit" }}>Términos</a>
                    <a href="#" style={{ textDecoration: "none", color: "inherit" }}>Privacidad</a>
                </div>
                <p style={{ color: "#222", fontSize: 12, marginTop: 40 }}>© 2025 ClickADS. Todos los derechos reservados.</p>
            </footer>
        </div>
    );
}