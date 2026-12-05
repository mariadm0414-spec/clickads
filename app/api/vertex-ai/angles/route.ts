import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 300;

export async function GET() {
    return NextResponse.json({ message: "Angles API is reachable" });
}

/**
 * Buscador de ángulos de venta ganadores — versión "Estimado por IA" (sin
 * Apify todavía: no mide anuncios reales en Meta Ad Library ni reseñas
 * reales de Amazon, lo deja explícito en cada resultado). Mismo patrón que
 * /api/vertex-ai/research: OpenAI gpt-4o con salida JSON forzada, usando la
 * clave del servidor (no la del usuario).
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { name, description, country, count, image } = body;

        if (!name || !String(name).trim()) {
            return NextResponse.json({ error: "Escribe el nombre del producto." }, { status: 400 });
        }

        const openAIKey = process.env.OPENAI_API_KEY;
        if (!openAIKey) {
            return NextResponse.json({ error: "OpenAI API Key no configurada." }, { status: 400 });
        }

        const n = Math.max(6, Math.min(20, Number(count) || 20));
        const countryName = String(country || "Colombia");

        const systemPrompt = `Actúa como un estratega senior de paid social y copywriting de respuesta directa, experto en encontrar ángulos de venta ganadores para productos físicos de ecommerce en Latinoamérica.

PRODUCTO: "${name}"
DESCRIPCIÓN: "${description || "No proporcionada"}"
PAÍS PRINCIPAL DE VENTA: ${countryName}

Genera exactamente ${n} ángulos de venta distintos para este producto. Cada ángulo es una forma distinta de venderlo: un dolor distinto, un deseo distinto, una ocasión de uso distinta o un tipo de comprador distinto. No repitas el mismo ángulo con otras palabras.

Para cada ángulo califica de 0 a 100 (número entero) estas 4 columnas, siempre pensando en el mercado de ${countryName}:
- impulso: qué tan probable es que alguien compre por impulso al ver este ángulo (vs. tener que pensarlo mucho).
- necesidad: qué tan urgente/necesario se siente resolver ese dolor específico.
- tamanoPublico: qué tan grande es el público que se identifica con ese ángulo.
- facilidadMeta: qué tan fácil es anunciar ese ángulo en Meta Ads sin que lo rechacen (claims médicos exagerados, antes/después prohibidos, etc. bajan este puntaje).

IMPORTANTE: esto es una ESTIMACIÓN de IA basada en conocimiento general de marketing, no una medición real de anuncios activos ni de reseñas reales — no inventes cifras de anuncios activos, días en pauta, ni cites reseñas reales que no existen. Si el usuario quiere datos medidos de verdad (Meta Ad Library, reseñas de Amazon), eso se agrega en otra función.

Devuelve ÚNICAMENTE un JSON con esta forma exacta:
{"angles":[{"name":"nombre corto del ángulo","hook":"un gancho/hook de 1 frase para un anuncio con este ángulo","audience":"a quién le habla este ángulo, en pocas palabras","pain":"el dolor o deseo central que ataca este ángulo","impulso":0,"necesidad":0,"tamanoPublico":0,"facilidadMeta":0}]}
El array "angles" debe tener exactamente ${n} elementos, ordenados de mayor a menor puntaje total (promedio de las 4 columnas).`;

        const messages: any[] = [
            { role: "system", content: systemPrompt },
            { role: "user", content: `Genera los ${n} ángulos para: ${name}.` },
        ];

        if (image) {
            const data = image.includes(",") ? image.split(",")[1] : image;
            messages[1].content = [
                { type: "text", text: `Mira la foto del producto y genera los ${n} ángulos para: ${name}.` },
                { type: "image_url", image_url: { url: `data:image/jpeg;base64,${data}` } },
            ];
        }

        const res = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${openAIKey}` },
            body: JSON.stringify({ model: "gpt-4o", messages, response_format: { type: "json_object" } }),
        });

        const data = await res.json();
        if (data.error) throw new Error(data.error.message);

        const parsed = JSON.parse(data.choices[0].message.content);
        let angles = Array.isArray(parsed.angles) ? parsed.angles : [];

        angles = angles.map((a: any) => {
            const impulso = clampScore(a.impulso);
            const necesidad = clampScore(a.necesidad);
            const tamanoPublico = clampScore(a.tamanoPublico);
            const facilidadMeta = clampScore(a.facilidadMeta);
            const total = Math.round((impulso + necesidad + tamanoPublico + facilidadMeta) / 4);
            return {
                name: String(a.name || "").slice(0, 120),
                hook: String(a.hook || ""),
                audience: String(a.audience || ""),
                pain: String(a.pain || ""),
                impulso, necesidad, tamanoPublico, facilidadMeta, total,
                estimadoPorIA: true,
            };
        }).sort((a: any, b: any) => b.total - a.total);

        return NextResponse.json({ success: true, angles });
    } catch (error: any) {
        console.error("Angles API Error:", error);
        return NextResponse.json({ error: error.message || "Error generando ángulos" }, { status: 500 });
    }
}

function clampScore(v: any): number {
    const n = Math.round(Number(v));
    if (!isFinite(n)) return 50;
    return Math.max(0, Math.min(100, n));
}
