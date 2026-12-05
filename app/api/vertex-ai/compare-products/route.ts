import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 300;

export async function GET() {
    return NextResponse.json({ message: "Compare Products API is reachable" });
}

/**
 * Comparador de productos — versión "Estimado por IA" (sin Apify todavía:
 * no mide anuncios reales en Meta Ad Library). Compara de 2 a 5 productos y
 * recomienda cuál lanzar primero. Mismo patrón que /api/vertex-ai/research
 * y /api/vertex-ai/angles.
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { products, country, salesModel } = body;

        if (!Array.isArray(products) || products.length < 2 || products.length > 5) {
            return NextResponse.json({ error: "Escribe entre 2 y 5 productos para comparar." }, { status: 400 });
        }
        const names = products.map((p: any) => String(p?.name || "").trim()).filter(Boolean);
        if (names.length < 2) {
            return NextResponse.json({ error: "Escribe al menos el nombre de 2 productos." }, { status: 400 });
        }

        const openAIKey = process.env.OPENAI_API_KEY;
        if (!openAIKey) {
            return NextResponse.json({ error: "OpenAI API Key no configurada." }, { status: 400 });
        }

        const countryName = String(country || "Colombia");
        const model = salesModel === "online" ? "pago en línea" : "contraentrega (COD)";

        const list = products
            .map((p: any, i: number) => `${i + 1}. ${String(p?.name || "").trim()}${p?.description ? ` — ${String(p.description).trim()}` : ""}`)
            .join("\n");

        const systemPrompt = `Actúa como un consultor experto en lanzamiento de productos de ecommerce (dropshipping y marca propia) en Latinoamérica, especialista en decidir qué producto lanzar primero.

PAÍS PRINCIPAL DE VENTA: ${countryName}
MODELO DE VENTA: ${model}

PRODUCTOS A COMPARAR:
${list}

Para cada producto, da tu mejor estimación (0 a 100, número entero) de:
- impulsividad: qué tan probable es que se compre por impulso viendo un anuncio, sin pensarlo mucho.
- facilidadAnuncio: qué tan fácil es hacerle un buen anuncio en Meta/TikTok sin que lo rechacen.
- entregaEstimada: qué tan fácil/confiable sería la logística de entrega para ese tipo de producto en ${countryName} (tamaño, fragilidad, necesidad de talla/color, etc.) — 100 = muy fácil de despachar y entregar.
- demandaEstimada: qué tan grande crees que es la demanda actual de ese tipo de producto en el mercado de ${countryName}.

Da también 2-3 ángulos de venta sugeridos (nombres cortos) por producto.

IMPORTANTE: esto es una ESTIMACIÓN de IA, no una medición real de anuncios activos en Meta Ad Library — no inventes cifras de anuncios ni de ventas reales. Marca el ganador (el que recomendarías lanzar primero) explicando por qué en 1-2 frases.

Devuelve ÚNICAMENTE un JSON con esta forma exacta:
{"products":[{"name":"","impulsividad":0,"facilidadAnuncio":0,"entregaEstimada":0,"demandaEstimada":0,"angulosSugeridos":["",""],"notas":"1 frase con el riesgo o fortaleza principal de este producto"}],"ganador":"nombre exacto del producto ganador","porQueGana":"1-2 frases explicando la decisión"}
El array "products" debe tener ${names.length} elementos, uno por cada producto en el mismo orden en que se dieron.`;

        const res = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${openAIKey}` },
            body: JSON.stringify({
                model: "gpt-4o",
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: "Compara estos productos y dime cuál lanzar primero." },
                ],
                response_format: { type: "json_object" },
            }),
        });

        const data = await res.json();
        if (data.error) throw new Error(data.error.message);

        const parsed = JSON.parse(data.choices[0].message.content);
        const results = (Array.isArray(parsed.products) ? parsed.products : []).map((p: any) => {
            const impulsividad = clampScore(p.impulsividad);
            const facilidadAnuncio = clampScore(p.facilidadAnuncio);
            const entregaEstimada = clampScore(p.entregaEstimada);
            const demandaEstimada = clampScore(p.demandaEstimada);
            const puntajeFinal = Math.round((impulsividad + facilidadAnuncio + entregaEstimada + demandaEstimada) / 4);
            return {
                name: String(p.name || ""),
                impulsividad, facilidadAnuncio, entregaEstimada, demandaEstimada, puntajeFinal,
                angulosSugeridos: Array.isArray(p.angulosSugeridos) ? p.angulosSugeridos.slice(0, 3).map((a: any) => String(a)) : [],
                notas: String(p.notas || ""),
                estimadoPorIA: true,
            };
        });

        return NextResponse.json({
            success: true,
            products: results,
            ganador: String(parsed.ganador || results[0]?.name || ""),
            porQueGana: String(parsed.porQueGana || ""),
        });
    } catch (error: any) {
        console.error("Compare Products API Error:", error);
        return NextResponse.json({ error: error.message || "Error comparando productos" }, { status: 500 });
    }
}

function clampScore(v: any): number {
    const n = Math.round(Number(v));
    if (!isFinite(n)) return 50;
    return Math.max(0, Math.min(100, n));
}
