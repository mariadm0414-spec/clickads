"use client";

import { useEffect, useRef, useState } from "react";
import { Palette, Sparkles, UploadCloud, Loader2, CheckCircle2, FileText, Type, Image as ImageIcon, RotateCcw, Save } from "lucide-react";
import { apimartFetch, apimartText } from "@/app/lib/apimart";
import {
    Business, BrandKit, BrandColors, emptyKit, kitFromAI, kitFromDescriptionPrompt, KIT_FROM_PDF_PROMPT,
    parseJsonLoose, loadGoogleFont, GOOGLE_FONT_OPTIONS, cleanHex, toPngDataUrl,
} from "./brandKit";

const TEXT_MODEL = "gemini-2.5-flash";
const IMAGE_MODEL = "gemini-3.1-flash-image-preview";
const MAX_PDF_BYTES = 15 * 1024 * 1024;

const COLOR_LABELS: { key: keyof BrandColors; label: string }[] = [
    { key: "primary", label: "Principal" },
    { key: "secondary", label: "Secundario" },
    { key: "accent", label: "Acento" },
    { key: "background", label: "Fondo" },
    { key: "text", label: "Texto" },
];

function readAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.onerror = () => reject(r.error);
        r.readAsDataURL(file);
    });
}

async function askJson(apiKey: string, parts: any[]): Promise<any> {
    const res = await apimartFetch(apiKey, TEXT_MODEL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { responseMimeType: "application/json", temperature: 0.7 } }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || json?.error) throw new Error(json?.error?.message || `Error de APIMart (${res.status})`);
    return parseJsonLoose(apimartText(json));
}

export default function BrandKitPanel({
    business, apiKey, onSave, notify, onOpenSettings,
}: {
    business: Business;
    apiKey: string;
    onSave: (kit: BrandKit) => void;
    notify: (msg: string, type: "success" | "error") => void;
    onOpenSettings: () => void;
}) {
    const [kit, setKit] = useState<BrandKit | null>(business.brandKit || null);
    const [description, setDescription] = useState(business.description || "");
    const [style, setStyle] = useState("");
    const [logoIdea, setLogoIdea] = useState("");
    const [busy, setBusy] = useState<null | "ai" | "pdf" | "logo">(null);
    const pdfRef = useRef<HTMLInputElement>(null);
    const logoRef = useRef<HTMLInputElement>(null);

    // Al cambiar de proyecto, se carga su kit.
    useEffect(() => {
        setKit(business.brandKit || null);
        setDescription(business.description || "");
        setStyle("");
        setLogoIdea("");
    }, [business.id]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        loadGoogleFont(kit?.headingFont);
        loadGoogleFont(kit?.bodyFont);
    }, [kit?.headingFont, kit?.bodyFont]);

    const needKey = () => {
        if (apiKey) return false;
        notify("Configura tu API Key primero", "error");
        onOpenSettings();
        return true;
    };

    const edit = (patch: Partial<BrandKit>) => setKit(k => ({ ...(k || emptyKit()), ...patch, updatedAt: Date.now() }));
    const editColor = (key: keyof BrandColors, value: string) => setKit(k => {
        const base = k || emptyKit();
        return { ...base, colors: { ...base.colors, [key]: value }, updatedAt: Date.now() };
    });

    const generateLogo = async (current: BrandKit, idea?: string) => {
        const c = current.colors;
        const prompt = `TASK: Design a professional, modern brand logo for the business "${business.name}".
${description ? `BUSINESS: ${description}.` : ""}
${idea ? `SYMBOL IDEA: ${idea}.` : ""}
COLORS: use ${c.primary} as the main color and ${c.secondary} / ${c.accent} as support colors.
TYPOGRAPHY: the name "${business.name}" written in a ${current.headingFont}-style typeface, perfectly spelled and legible.
STYLE: clean flat vector logo, simple icon + wordmark, balanced proportions, centered, on a plain solid white background, square 1:1.
Do NOT write the words "logo", color codes or font names. No mockups, no extra text.`;
        const res = await apimartFetch(apiKey, IMAGE_MODEL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "1:1" } } }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || data?.error) throw new Error(data?.error?.message || "No se pudo generar el logo");
        const part = data?.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData);
        if (!part?.inlineData) throw new Error("La IA no devolvió el logo. Intenta de nuevo.");
        return toPngDataUrl(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
    };

    const handleGenerateKit = async () => {
        if (needKey()) return;
        setBusy("ai");
        try {
            const json = await askJson(apiKey, [{ text: kitFromDescriptionPrompt(business.name, description, style) }]);
            const next = kitFromAI(json, kit || emptyKit(), "ai");
            setKit(next);
            setLogoIdea(String(json?.logoIdea || ""));
            notify("Kit propuesto. Generando el logo…", "success");
            setBusy("logo");
            try {
                const logo = await generateLogo(next, String(json?.logoIdea || ""));
                setKit(k => ({ ...(k || next), logo, updatedAt: Date.now() }));
                notify("Kit de marca listo para revisar", "success");
            } catch (e: any) {
                notify("Kit listo, pero el logo falló: " + e.message, "error");
            }
        } catch (e: any) {
            notify(e.message || "No se pudo generar el kit", "error");
        } finally {
            setBusy(null);
        }
    };

    const handlePdf = async (file?: File) => {
        if (!file) return;
        if (needKey()) return;
        if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) {
            notify("Sube el manual de marca en PDF", "error");
            return;
        }
        if (file.size > MAX_PDF_BYTES) {
            notify("El PDF pesa más de 15 MB. Exporta una versión más liviana.", "error");
            return;
        }
        setBusy("pdf");
        try {
            const dataUrl = await readAsDataUrl(file);
            const json = await askJson(apiKey, [
                { inlineData: { mimeType: "application/pdf", data: dataUrl.split(",")[1] || "" } },
                { text: KIT_FROM_PDF_PROMPT },
            ]);
            setKit(kitFromAI(json, kit || emptyKit(), "pdf"));
            notify("Leímos tu manual. Revisa los datos y sube tu logo.", "success");
        } catch (e: any) {
            notify(e.message || "No se pudo leer el PDF", "error");
        } finally {
            setBusy(null);
            if (pdfRef.current) pdfRef.current.value = "";
        }
    };

    const handleLogoUpload = async (file?: File) => {
        if (!file) return;
        try {
            const png = await toPngDataUrl(await readAsDataUrl(file));
            edit({ logo: png });
        } catch (e: any) {
            notify(e.message, "error");
        } finally {
            if (logoRef.current) logoRef.current.value = "";
        }
    };

    const handleRegenerateLogo = async () => {
        if (!kit || needKey()) return;
        setBusy("logo");
        try {
            const logo = await generateLogo(kit, logoIdea);
            edit({ logo });
        } catch (e: any) {
            notify(e.message, "error");
        } finally {
            setBusy(null);
        }
    };

    const save = (status: BrandKit["status"]) => {
        if (!kit) return;
        const next = { ...kit, status, updatedAt: Date.now() };
        setKit(next);
        onSave(next);
        notify(status === "accepted" ? "Kit aceptado: todas las herramientas de este proyecto lo usarán" : "Kit guardado", "success");
    };

    const accepted = business.brandKit?.status === "accepted";
    const dirty = JSON.stringify(kit) !== JSON.stringify(business.brandKit || null);
    const c = kit?.colors;

    const card: React.CSSProperties = { background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 20, padding: 28 };
    const label: React.CSSProperties = { fontSize: 11, fontWeight: 700, letterSpacing: "0.06em", color: "#A6A8B6", textTransform: "uppercase", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 };
    const input: React.CSSProperties = { width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "12px 14px", color: "#fff", fontSize: 14, fontFamily: "inherit" };
    const btn = (primary?: boolean): React.CSSProperties => ({ background: primary ? "#6E38F7" : "rgba(255,255,255,0.05)", border: primary ? "none" : "1px solid rgba(255,255,255,0.1)", color: "#fff", padding: "12px 20px", borderRadius: 12, fontWeight: 700, fontSize: 14, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, justifyContent: "center" });

    return (
        <div style={{ width: "100%" }} className="anim-in">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, marginBottom: 28, flexWrap: "wrap" }}>
                <div>
                    <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 8, display: "flex", alignItems: "center", gap: 12 }}><Palette size={28} color="#A084FF" /> Kit de marca</h1>
                    <p style={{ color: "#A6A8B6", margin: 0 }}>Proyecto <b style={{ color: "#fff" }}>{business.name}</b>. Cuando aceptes el kit, los creativos, la landing y la página de producto usarán estos colores, tipografías y logo.</p>
                </div>
                <span style={{ padding: "8px 14px", borderRadius: 100, fontSize: 12, fontWeight: 800, background: accepted ? "rgba(61,214,140,0.12)" : "rgba(255,255,255,0.05)", color: accepted ? "#3DD68C" : "#A6A8B6", display: "inline-flex", alignItems: "center", gap: 6 }}>
                    {accepted ? <><CheckCircle2 size={14} /> Kit aceptado</> : business.brandKit ? "Borrador" : "Sin kit todavía"}
                </span>
            </div>

            {/* Dos caminos: generar con IA o subir manual PDF */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 20, marginBottom: 24 }}>
                <div style={card}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 800, fontSize: 17, marginBottom: 6 }}><Sparkles size={18} color="#A084FF" /> Generar con IA</div>
                    <p style={{ color: "#A6A8B6", fontSize: 13, marginTop: 0 }}>Describe tu negocio y te proponemos logo, colores, tipografías y tono.</p>
                    <label style={label}>¿Qué vende tu negocio y a quién?</label>
                    <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} placeholder="Ej: suplementos naturales para mujeres de 30 a 50 años que quieren más energía" style={{ ...input, resize: "vertical", marginBottom: 12 }} />
                    <label style={label}>Estilo (opcional)</label>
                    <input value={style} onChange={e => setStyle(e.target.value)} placeholder="Ej: natural, femenino, premium" style={{ ...input, marginBottom: 16 }} />
                    <button onClick={handleGenerateKit} disabled={!!busy} style={{ ...btn(true), width: "100%", opacity: busy ? 0.6 : 1 }}>
                        {busy === "ai" || busy === "logo" ? <><Loader2 size={16} className="animate-spin" /> {busy === "ai" ? "Creando kit…" : "Creando logo…"}</> : <><Sparkles size={16} /> {kit ? "Generar otra propuesta" : "Generar kit de marca"}</>}
                    </button>
                </div>
                <div style={card}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 800, fontSize: 17, marginBottom: 6 }}><FileText size={18} color="#A084FF" /> Subir manual de marca (PDF)</div>
                    <p style={{ color: "#A6A8B6", fontSize: 13, marginTop: 0 }}>Si ya tienes manual, lo leemos y sacamos colores, tipografías, tono y reglas. Después subes tu logo.</p>
                    <div onClick={() => !busy && pdfRef.current?.click()} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); handlePdf(e.dataTransfer.files?.[0]); }}
                        style={{ border: "2px dashed rgba(160,132,255,0.3)", borderRadius: 16, padding: "34px 16px", textAlign: "center", cursor: busy ? "default" : "pointer", color: "#A6A8B6" }}>
                        {busy === "pdf" ? <><Loader2 size={26} className="animate-spin" /><div style={{ marginTop: 8, fontWeight: 700 }}>Leyendo tu manual…</div></> : <><UploadCloud size={26} /><div style={{ marginTop: 8, fontWeight: 700, color: "#fff" }}>Arrastra el PDF o haz clic</div><div style={{ fontSize: 12 }}>Máximo 15 MB</div></>}
                    </div>
                    <input ref={pdfRef} type="file" accept="application/pdf,.pdf" hidden onChange={e => handlePdf(e.target.files?.[0])} />
                </div>
            </div>

            {!kit && (
                <div style={{ textAlign: "center", marginBottom: 24 }}>
                    <button onClick={() => setKit(emptyKit())} style={{ background: "none", border: "none", color: "#A084FF", fontWeight: 700, cursor: "pointer", fontSize: 14 }}>
                        o crea el kit a mano (subir logo y elegir colores y tipografías)
                    </button>
                </div>
            )}

            {kit && c && (
                <div style={{ display: "grid", gridTemplateColumns: "minmax(320px, 1fr) minmax(300px, 420px)", gap: 20 }}>
                    {/* Editor */}
                    <div style={card}>
                        <div style={{ fontWeight: 800, fontSize: 17, marginBottom: 18 }}>Revisa y ajusta tu kit</div>

                        <label style={label}><ImageIcon size={12} /> Logo</label>
                        <div style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 22, flexWrap: "wrap" }}>
                            <div style={{ width: 96, height: 96, borderRadius: 16, background: "#fff", display: "grid", placeItems: "center", overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)" }}>
                                {kit.logo ? <img src={kit.logo} alt="Logo" style={{ maxWidth: "90%", maxHeight: "90%", objectFit: "contain" }} /> : <span style={{ color: "#999", fontSize: 11 }}>Sin logo</span>}
                            </div>
                            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                                <button onClick={() => logoRef.current?.click()} style={btn()}><UploadCloud size={15} /> Subir logo</button>
                                <button onClick={handleRegenerateLogo} disabled={!!busy} style={{ ...btn(), opacity: busy ? 0.6 : 1 }}>{busy === "logo" ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />} {kit.logo ? "Otro logo con IA" : "Crear logo con IA"}</button>
                            </div>
                            <input ref={logoRef} type="file" accept="image/*" hidden onChange={e => handleLogoUpload(e.target.files?.[0])} />
                        </div>

                        <label style={label}><Palette size={12} /> Colores</label>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(118px, 1fr))", gap: 10, marginBottom: 22 }}>
                            {COLOR_LABELS.map(({ key, label: l }) => (
                                <div key={key} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 12, padding: 10, border: "1px solid rgba(255,255,255,0.06)" }}>
                                    <input type="color" value={c[key]} onChange={e => editColor(key, e.target.value.toUpperCase())} style={{ width: "100%", height: 40, border: "none", background: "none", cursor: "pointer", padding: 0 }} />
                                    <div style={{ fontSize: 11, color: "#A6A8B6", marginTop: 6 }}>{l}</div>
                                    <input value={c[key]} onChange={e => editColor(key, e.target.value)} onBlur={e => editColor(key, cleanHex(e.target.value, c[key]))} style={{ ...input, padding: "6px 8px", fontSize: 12, marginTop: 4 }} />
                                </div>
                            ))}
                        </div>

                        <label style={label}><Type size={12} /> Tipografías</label>
                        <datalist id="bk-fonts">{GOOGLE_FONT_OPTIONS.map(f => <option key={f} value={f} />)}</datalist>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 22 }}>
                            <div>
                                <div style={{ fontSize: 11, color: "#A6A8B6", marginBottom: 6 }}>Títulos</div>
                                <input list="bk-fonts" value={kit.headingFont} onChange={e => edit({ headingFont: e.target.value })} style={input} />
                                <div style={{ fontFamily: `"${kit.headingFont}", sans-serif`, fontSize: 22, fontWeight: 800, marginTop: 8 }}>Aa Bb 123</div>
                            </div>
                            <div>
                                <div style={{ fontSize: 11, color: "#A6A8B6", marginBottom: 6 }}>Textos</div>
                                <input list="bk-fonts" value={kit.bodyFont} onChange={e => edit({ bodyFont: e.target.value })} style={input} />
                                <div style={{ fontFamily: `"${kit.bodyFont}", sans-serif`, fontSize: 15, marginTop: 8 }}>Texto de ejemplo para tu marca.</div>
                            </div>
                        </div>

                        <label style={label}>Tono de voz</label>
                        <input value={kit.tone || ""} onChange={e => edit({ tone: e.target.value })} placeholder="Ej: cercano, experto y optimista" style={{ ...input, marginBottom: 14 }} />
                        <label style={label}>Eslogan</label>
                        <input value={kit.tagline || ""} onChange={e => edit({ tagline: e.target.value })} style={{ ...input, marginBottom: 14 }} />
                        <label style={label}>Reglas de marca (opcional)</label>
                        <textarea value={kit.notes || ""} onChange={e => edit({ notes: e.target.value })} rows={2} placeholder="Ej: nunca usar fondo negro; fotos con luz natural" style={{ ...input, resize: "vertical" }} />
                    </div>

                    {/* Vista previa + acciones */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div style={{ ...card, padding: 0, overflow: "hidden" }}>
                            <div style={{ background: c.background, color: c.text, padding: 28, fontFamily: `"${kit.bodyFont}", sans-serif` }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
                                    {kit.logo && <img src={kit.logo} alt="" style={{ width: 40, height: 40, objectFit: "contain", borderRadius: 8, background: "#fff" }} />}
                                    <b style={{ fontFamily: `"${kit.headingFont}", sans-serif`, fontSize: 18 }}>{business.name}</b>
                                </div>
                                <div style={{ display: "inline-block", background: c.accent, color: "#fff", fontSize: 11, fontWeight: 800, padding: "4px 10px", borderRadius: 6, marginBottom: 12 }}>NUEVO</div>
                                <div style={{ fontFamily: `"${kit.headingFont}", sans-serif`, fontSize: 28, fontWeight: 800, lineHeight: 1.1, color: c.primary, marginBottom: 10 }}>{kit.tagline || "Así se verán tus anuncios"}</div>
                                <p style={{ fontSize: 14, opacity: 0.85, margin: "0 0 18px" }}>{kit.tone ? `Tono: ${kit.tone}` : "Colores, tipografías y logo aplicados a todo tu proyecto."}</p>
                                <span style={{ display: "inline-block", background: c.primary, color: "#fff", padding: "12px 22px", borderRadius: 12, fontWeight: 800, fontSize: 14 }}>Comprar ahora</span>
                                <div style={{ display: "flex", gap: 6, marginTop: 22 }}>
                                    {COLOR_LABELS.map(({ key }) => <span key={key} style={{ flex: 1, height: 20, borderRadius: 6, background: c[key], border: "1px solid rgba(0,0,0,0.08)" }} />)}
                                </div>
                            </div>
                        </div>
                        <div style={{ ...card, display: "flex", flexDirection: "column", gap: 10 }}>
                            {!accepted || dirty ? (
                                <button onClick={() => save("accepted")} style={{ ...btn(true), width: "100%", padding: "15px 20px", fontSize: 15 }}><CheckCircle2 size={17} /> {accepted ? "Guardar y aplicar cambios" : "Aceptar kit de marca"}</button>
                            ) : (
                                <div style={{ color: "#3DD68C", fontWeight: 700, fontSize: 14, display: "flex", gap: 8, alignItems: "center" }}><CheckCircle2 size={16} /> Este kit se usa en todas las herramientas del proyecto.</div>
                            )}
                            {!accepted && dirty && <button onClick={() => save("draft")} style={{ ...btn(), width: "100%" }}><Save size={15} /> Guardar como borrador</button>}
                            {accepted && <button onClick={() => save("draft")} style={{ ...btn(), width: "100%" }}><RotateCcw size={15} /> Dejar de usarlo (volver a borrador)</button>}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
