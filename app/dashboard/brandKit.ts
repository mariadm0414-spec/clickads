/**
 * Proyectos (negocios) y Kit de marca de ClickAds.
 *
 * Un "proyecto" es un negocio. Cada negocio tiene sus productos (lo que antes
 * se llamaba "proyecto" dentro de Genera Creativos / UGC / Reseñas, ahora con
 * `businessId`) y un Kit de marca: logo, colores, tipografías y tono.
 * Cuando el kit está ACEPTADO, todas las herramientas usan esos colores,
 * fuentes y logo en lugar de los que se configuraban producto por producto.
 */

export interface BrandColors {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
}

export interface BrandKit {
    status: "draft" | "accepted";
    source: "ai" | "pdf" | "manual";
    logo?: string; // data URL
    colors: BrandColors;
    headingFont: string;
    bodyFont: string;
    tone?: string;
    tagline?: string;
    notes?: string; // reglas extra del manual (qué no hacer, estilo de fotos, etc.)
    updatedAt: number;
}

export interface Business {
    id: string;
    name: string;
    description?: string;
    createdAt: number;
    updatedAt?: number;
    brandKit?: BrandKit;
}

export const DEFAULT_BRAND_COLORS: BrandColors = {
    primary: "#6E38F7",
    secondary: "#101216",
    accent: "#A084FF",
    background: "#FFFFFF",
    text: "#101216",
};

/** Fuentes de Google sugeridas en el editor del kit (se puede escribir cualquier otra). */
export const GOOGLE_FONT_OPTIONS = [
    "Inter", "Outfit", "Poppins", "Montserrat", "Plus Jakarta Sans", "DM Sans", "Manrope", "Sora",
    "Space Grotesk", "Raleway", "Lato", "Nunito", "Work Sans", "Rubik", "Urbanist", "Figtree",
    "Playfair Display", "Libre Baskerville", "Lora", "Cormorant Garamond", "DM Serif Display",
    "Fraunces", "Bebas Neue", "Anton", "Archivo Black", "Oswald", "Righteous", "Pacifico",
];

export const newId = () => Math.random().toString(36).slice(2, 11);

export function emptyKit(): BrandKit {
    return {
        status: "draft",
        source: "manual",
        colors: { ...DEFAULT_BRAND_COLORS },
        headingFont: "Outfit",
        bodyFont: "Inter",
        updatedAt: Date.now(),
    };
}

/** Kit aceptado del negocio, o null si aún no hay uno aceptado. */
export function acceptedKit(b?: Business | null): BrandKit | null {
    return b?.brandKit && b.brandKit.status === "accepted" ? b.brandKit : null;
}

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
export function cleanHex(v: unknown, fallback: string): string {
    const s = String(v || "").trim();
    if (HEX.test(s)) return s.length === 4 ? "#" + s.slice(1).split("").map(c => c + c).join("") : s.toUpperCase();
    if (/^([0-9a-f]{6})$/i.test(s)) return "#" + s.toUpperCase();
    return fallback;
}

export function cleanFont(v: unknown, fallback: string): string {
    const s = String(v || "").replace(/["'`]/g, "").split(",")[0].trim();
    return s && s.length < 40 ? s : fallback;
}

/** Carga una fuente de Google en el documento (para previsualizar el kit). */
export function loadGoogleFont(family?: string) {
    if (typeof document === "undefined" || !family) return;
    const id = "gf-" + family.replace(/\s+/g, "-").toLowerCase();
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replace(/%20/g, "+")}:wght@400;600;700;800;900&display=swap`;
    document.head.appendChild(link);
}

/**
 * Bloque de instrucciones de marca para los prompts de imagen. Nunca pide
 * escribir los códigos de color ni los nombres de las fuentes como texto.
 */
export function brandPromptBlock(b: Business | null | undefined): string {
    const k = acceptedKit(b);
    if (!k || !b) return "";
    const c = k.colors;
    return `
BRAND KIT OF "${b.name}" (mandatory, this is the official brand identity):
- Color palette: main ${c.primary}, secondary ${c.secondary}, accent ${c.accent}, light/background ${c.background}, text ${c.text}. Build backgrounds, shapes, badges and buttons ONLY with this palette.
- Typography: headlines in a ${k.headingFont}-style typeface, body text in a ${k.bodyFont}-style typeface. Keep the same type style across the whole piece.
${k.tone ? `- Brand voice for any text: ${k.tone}.\n` : ""}${k.notes ? `- Brand rules: ${k.notes}\n` : ""}${k.logo ? "- The brand logo image is provided: if a logo appears, use EXACTLY that logo, never invent another one.\n" : ""}- NEVER write the hex codes, the font names or the words "brand kit" as text in the image.`;
}

/** Datos que la Página de Producto (iframe) recibe por postMessage. */
export function brandForFrame(b: Business | null | undefined) {
    const k = acceptedKit(b);
    if (!k || !b) return null;
    return {
        type: "clickads-brand",
        name: b.name,
        primary: k.colors.primary,
        secondary: k.colors.secondary,
        accent: k.colors.accent,
        headingFont: k.headingFont,
        bodyFont: k.bodyFont,
    };
}

/** Prompt de texto para que la IA proponga un kit de marca a partir de la descripción del negocio. */
export function kitFromDescriptionPrompt(name: string, description: string, style: string) {
    return `Eres director de arte senior. Crea el kit de marca para este negocio.
NEGOCIO: "${name}"
DESCRIPCIÓN: "${description || "sin descripción"}"
ESTILO DESEADO: "${style || "moderno, confiable, premium"}"

Devuelve SOLO un JSON válido con esta forma exacta:
{"colors":{"primary":"#RRGGBB","secondary":"#RRGGBB","accent":"#RRGGBB","background":"#RRGGBB","text":"#RRGGBB"},
 "headingFont":"<una fuente de Google Fonts para títulos>","bodyFont":"<una fuente de Google Fonts para textos>",
 "tone":"<tono de voz en una frase, en español>","tagline":"<eslogan corto en español>",
 "logoIdea":"<descripción en inglés del isotipo/símbolo ideal para el logo>"}
Reglas: colores con buen contraste entre "text" y "background"; fuentes que existan en Google Fonts; nada de texto fuera del JSON.`;
}

/** Prompt para extraer el kit de un manual de marca en PDF. */
export const KIT_FROM_PDF_PROMPT = `Este PDF es el manual de marca de un negocio. Extrae su identidad visual.
Devuelve SOLO un JSON válido con esta forma exacta:
{"name":"<nombre de la marca>","colors":{"primary":"#RRGGBB","secondary":"#RRGGBB","accent":"#RRGGBB","background":"#RRGGBB","text":"#RRGGBB"},
 "headingFont":"<fuente de títulos>","bodyFont":"<fuente de textos>",
 "tone":"<tono de voz en una frase, en español>","tagline":"<eslogan si aparece, si no vacío>",
 "notes":"<reglas visuales clave del manual en 1-3 frases en español: usos prohibidos del logo, estilo de fotos, etc.>"}
Usa los códigos HEX exactos del manual. Si un color no existe, elige el más coherente con la paleta. Si la fuente es de pago, escribe su nombre tal cual. Nada de texto fuera del JSON.`;

/** Lee el JSON de la respuesta de la IA aunque venga envuelto en ```json. */
export function parseJsonLoose(text: string): any {
    const t = String(text || "").replace(/```json|```/g, "").trim();
    const start = t.indexOf("{");
    const end = t.lastIndexOf("}");
    if (start < 0 || end < start) throw new Error("La IA no devolvió un kit válido. Intenta de nuevo.");
    return JSON.parse(t.slice(start, end + 1));
}

export function kitFromAI(json: any, base: BrandKit, source: BrandKit["source"]): BrandKit {
    const c = json?.colors || {};
    return {
        ...base,
        source,
        status: "draft",
        colors: {
            primary: cleanHex(c.primary, base.colors.primary),
            secondary: cleanHex(c.secondary, base.colors.secondary),
            accent: cleanHex(c.accent, base.colors.accent),
            background: cleanHex(c.background, base.colors.background),
            text: cleanHex(c.text, base.colors.text),
        },
        headingFont: cleanFont(json?.headingFont, base.headingFont),
        bodyFont: cleanFont(json?.bodyFont, base.bodyFont),
        tone: String(json?.tone || base.tone || "").slice(0, 300),
        tagline: String(json?.tagline || base.tagline || "").slice(0, 160),
        notes: String(json?.notes || base.notes || "").slice(0, 600),
        updatedAt: Date.now(),
    };
}

/** Convierte cualquier imagen (PNG, JPG, SVG, WEBP) a PNG de máx. 512 px para guardarla liviana. */
export function toPngDataUrl(src: string, max = 512): Promise<string> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            const w = img.naturalWidth || max, h = img.naturalHeight || max;
            const s = Math.min(1, max / Math.max(w, h));
            const c = document.createElement("canvas");
            c.width = Math.max(1, Math.round(w * s));
            c.height = Math.max(1, Math.round(h * s));
            c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
            resolve(c.toDataURL("image/png"));
        };
        img.onerror = () => reject(new Error("No se pudo leer la imagen del logo."));
        img.src = src;
    });
}

