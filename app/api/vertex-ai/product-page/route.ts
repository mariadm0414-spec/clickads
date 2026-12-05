import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 300;

export async function GET() {
    return NextResponse.json({ message: "Product Page API is reachable" });
}

/**
 * Genera el contenido estructurado (JSON) de una página de producto
 * completa — adaptado de la función landingPrompt() de Oh My Ecom. El
 * resultado alimenta directamente app/lib/productPageBuilder.ts
 * (ProductPageContent). Acepta foto del producto (visión) igual que
 * /api/vertex-ai/research.
 *
 * `section`: si se pasa, es un pedido de "Modificar" sobre una sola sección
 * (ver body.editSectionKey / body.editInstruction) en vez de generar la
 * página completa — se usa el mismo endpoint para ambos casos para no
 * duplicar la configuración de OpenAI.
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { name, angle, facts, offer, price, lang, image, editSectionKey, editInstruction, currentContent } = body;

        if (!name || !String(name).trim()) {
            return NextResponse.json({ error: "Escribe el nombre del producto." }, { status: 400 });
        }

        const openAIKey = process.env.OPENAI_API_KEY;
        if (!openAIKey) {
            return NextResponse.json({ error: "OpenAI API Key no configurada." }, { status: 400 });
        }

        const language = String(lang || "Español");

        if (editSectionKey) {
            // Reescribir UNA sola sección manteniendo el resto del contenido intacto.
            const systemPrompt = `Eres un copywriter senior de ecommerce en ${language}. Vas a reescribir SOLO la sección "${editSectionKey}" del contenido de una página de producto, manteniendo aproximadamente el mismo largo de texto que tenía. No inventes estadísticas, testimonios, certificaciones ni resultados que no se hayan dado como hechos reales.

Contenido actual completo de la página (JSON):
${JSON.stringify(currentContent || {}).slice(0, 6000)}

Instrucción del usuario para la sección "${editSectionKey}": ${editInstruction || "Mejora esta sección, hazla más persuasiva."}

Devuelve ÚNICAMENTE un JSON con esta forma: {"section": <el nuevo contenido de ÚNICAMENTE la clave "${editSectionKey}", con la misma forma que tenía antes>}`;

            const res = await fetch("https://api.openai.com/v1/chat/completions", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${openAIKey}` },
                body: JSON.stringify({
                    model: "gpt-4o",
                    messages: [{ role: "system", content: systemPrompt }, { role: "user", content: `Reescribe la sección "${editSectionKey}".` }],
                    response_format: { type: "json_object" },
                }),
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error.message);
            const parsed = JSON.parse(data.choices[0].message.content);
            return NextResponse.json({ success: true, section: parsed.section });
        }

        const systemPrompt = `Eres un copywriter y director de arte senior de CRO para ecommerce en Latinoamérica (del nivel de las mejores marcas DTC de la región). Vas a escribir el contenido de una PÁGINA DE PRODUCTO completa, mobile-first, en ${language}, cálida, directa y simple, hablando de "tú" al comprador, usando el ángulo de venta a lo largo de todo el texto.

Producto: ${name}
Ángulo de venta a atacar: ${angle || "(identifícalo tú mismo a partir de la foto/descripción)"}
Hechos reales del vendedor: ${facts || "ninguno dado"}
Oferta: ${offer || "ninguna"} | Precio: ${price || "no dado"}

Primero identifica los 3 dolores más profundos y emocionales de este comprador (lo que ve cada día, lo que siente, lo que le cuesta) y atácalos con escenas cotidianas vívidas y específicas, sin exagerar ni inventar hechos. Luego elimina cada razón para no comprar: responde cada objeción real (precio, si funciona, si es seguro, cómo se usa, envío, pago, "esto no es para mí") usando solo los hechos reales del vendedor. Todo debe sentirse ordenado, creíble y confiable.

Reglas: nunca inventes estadísticas, estudios, calificaciones, número de reseñas, testimonios, certificaciones, registros, garantías, regalos ni afirmaciones médicas; usa solo hechos dados por el vendedor o visibles en la foto; si no se sabe algo, escribe en general o deja el campo vacío. Frases cortas y contundentes.

Los títulos marcados "pipe" se escriben en dos partes separadas por "|": una parte principal y una continuación corta que se resalta, ej: "¿Cuándo darle|Spets?".

Devuelve ÚNICAMENTE un JSON con esta forma exacta (usa comillas dobles válidas, sin comentarios fuera del JSON):
{
"seo":{"title":"<=60 caracteres","description":"<=155 caracteres"},
"announcement":{"tag":"emoji + 2 palabras","text":"línea corta de oferta","highlight":"lo más atractivo de la oferta"} (strings vacíos si no hay oferta),
"hero":{"headline":"pipe: el dolor principal como pregunta corta (máx 8 palabras) | la consecuencia emocional (máx 8 palabras)","icons":[{"emoji":"","text":"resultado en 2-3 palabras"}],"badge":"sticker corto de oferta real, si no hay, vacío","photo":"en inglés: el comprador ideal sufriendo visiblemente el problema principal, para que el visitante se identifique al instante"} (exactamente 3 icons),
"brand":"nombre corto de marca para el header, 1-2 palabras","title":"nombre del producto, corto","subtitle":"promesa corta en cursiva, 2-5 palabras",
"intro":"1 frase describiendo el dolor de forma vívida",
"bullets":["3 líneas cortas de beneficio que responden al dolor"],
"unit_line":"ej: 1 frasco · 100 ml, solo si se sabe, si no, vacío",
"pack_labels":["etiqueta para 1 unidad","para 2 unidades","para 3 unidades"] (cortas, nunca con precios),
"cta":"texto del botón de compra","cta_sub":"línea corta bajo cada botón, solo con la oferta real, vacío si no se sabe",
"trust_bar":[{"emoji":"","text":"<=6 palabras"}] (exactamente 4, solo hechos reales: tiempo de envío, pago contraentrega, garantía, compra segura),
"tabs":[{"emoji":"","title":"1-2 palabras","text":"2-3 frases"}] (4: Cómo se usa, Ingredientes, Envíos y pagos, Garantía),
"before_after":{"title":"pipe","text":"una línea"},
"reviews_title":"título pipe para la sección de testimonios",
"signals":{"title":"pipe","text":"una línea","items":[{"emoji":"","text":"señal o situación, 2-4 palabras","photo":"en inglés: escena realista que muestra esta señal exacta, para foto circular"}]} (exactamente 6),
"pain":{"title":"","text":"1-2 frases empáticas","items":["6 líneas vívidas de dolor cotidiano"],"close":"1-2 frases introduciendo el producto","cta":"texto de botón","photo":"en inglés: escena emocional realista del comprador sufriendo este problema en un hogar latinoamericano"},
"tried":{"title":"","text":"1-2 frases","items":[{"emoji":"","title":"alternativa común","text":"por qué no funcionó, 1 frase","photo":"en inglés: still-life simple de esta alternativa, sin personas"}],"bridge":"2 frases que introducen el producto como la pieza que faltaba"} (4 items),
"inside":{"title":"","text":"una línea","items":[{"emoji":"","name":"","amount":"solo si se da, si no vacío","text":"<=6 palabras de beneficio","photo":"en inglés: cómo se ve este ingrediente crudo, foto de estudio aislada"}],"tagline":""} (4 o 5 items con hechos reales, si no se conocen, usa características clave),
"timeline":{"title":"","text":"una línea","items":[{"title":"ej: Primeros días: comienza el cambio","text":"enmarcado como meta, nunca como promesa"}],"photo":"en inglés: escena realista de la rutina diaria de uso del producto, calmada y esperanzadora"} (4 items),
"benefits_grid":{"title":"","items":[{"emoji":"","title":"","text":""}],"photo":"en inglés: escena feliz y realista de estilo de vida del comprador disfrutando el resultado, con el producto visible"} (6 items),
"badges":[{"title":"ej: Garantía de 30 días","text":"ej: Devolución de tu dinero"}] (1 o 2, solo hechos reales, si no [] ),
"compare":{"title":"","cols":["3 alternativas que el comprador usa hoy, cada una con un emoji"],"rows":[{"label":"","us":"✓","others":["✓, ✕ o Varía para cada alternativa"]}]} (5 filas),
"gift":{"name":"","title":"pipe","text":"","value":"","items":[],"note":""} (solo si la oferta del vendedor incluye un regalo, si no, todo vacío),
"guarantee":{"title":"","text":"2 frases","short":"pipe","days":"número de días"} (solo si el vendedor dio una garantía real, si no, strings vacíos),
"objections":{"title":"","items":[{"q":"la duda en palabras del comprador","a":"respuesta calmada y honesta usando solo hechos reales, 1-2 frases"}]} (5),
"faq_intro":"una línea empática",
"faq":[{"q":"","a":""}] (6; las primeras 3 deben ser: cuánto dura, tiempo de envío, calidad/registro),
"final":{"title":"línea de cierre emocional","text":"1-2 frases","cta":"","photo":"en inglés: escena amplia y cálida que representa el resultado deseado"},
"disclaimer":"una línea de uso responsable",
"rating":"ej: 4,8 (solo si el vendedor dio una calificación real, si no, vacío)",
"gallery":[{"role":"g1","headline":"<=6 palabras","texts":["2-4 etiquetas muy cortas que se imprimirán en la imagen"],"scene":"dirección de arte en inglés para una imagen de infografía de producto relacionada con el ángulo"},{"role":"g2","headline":"<=6 palabras","texts":[],"scene":"otra escena de infografía distinta, en inglés"},{"role":"g3","headline":"<=6 palabras","texts":[],"scene":"otra escena de infografía distinta, en inglés"},{"role":"g4","headline":"<=6 palabras","texts":[],"scene":"otra escena de infografía distinta, en inglés"}]
}`;

        const messages: any[] = [
            { role: "system", content: systemPrompt },
            { role: "user", content: `Genera el contenido completo de la página para: ${name}.` },
        ];

        if (image) {
            const data = image.includes(",") ? image.split(",")[1] : image;
            messages[1].content = [
                { type: "text", text: `Mira la foto del producto e identifica detalles reales visibles en el empaque. Genera el contenido completo de la página para: ${name}.` },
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

        const content = JSON.parse(data.choices[0].message.content);
        return NextResponse.json({ success: true, content });
    } catch (error: any) {
        console.error("Product Page API Error:", error);
        return NextResponse.json({ error: error.message || "Error generando el contenido de la página" }, { status: 500 });
    }
}
