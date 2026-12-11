import { NextRequest, NextResponse } from "next/server";
import { apimartGenAI, apimartText, APIMART_TEXT_MODEL } from "../../../lib/apimart";

export const maxDuration = 300;

export async function GET() {
    return NextResponse.json({ message: "Copy Generation API is reachable" });
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { productName, targetAudience, angle, apiKey, imageBase64, mimeType } = body;

        const openAIKey = process.env.OPENAI_API_KEY;
        
        // Try OpenAI first if key is present
        if (openAIKey) {
            try {
                let systemMsg = `Eres un Copywriter de Respuesta Directa de élite. 
                Genera un copy publicitario PERSUASIVO, AGRESIVO y de ALTA CONVERSIÓN para el producto: "${productName || 'este producto'}".
                Público objetivo: "${targetAudience || 'personas interesadas'}".
                Ángulo de venta: "${angle || 'general'}".
                
                REGLAS:
                1. Usa el método AIDA o PAS.
                2. Incluye emojis estratégicos.
                3. El idioma debe ser ESPAÑOL.
                4. Responde ÚNICAMENTE con el texto del anuncio.`;

                const messages: any[] = [
                    { role: "system", content: systemMsg }
                ];

                if (imageBase64) {
                    messages.push({
                        role: "user",
                        content: [
                            { type: "text", text: `Basado en esta imagen y en el producto ${productName}, genera el copy perfecto.` },
                            { type: "image_url", image_url: { url: `data:${mimeType || 'image/jpeg'};base64,${imageBase64}` } }
                        ]
                    });
                } else {
                    messages.push({ role: "user", content: `Genera el copy para ${productName}` });
                }

                const res = await fetch("https://api.openai.com/v1/chat/completions", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${openAIKey}`
                    },
                    body: JSON.stringify({
                        model: "gpt-4o-mini",
                        messages: messages
                    })
                });

                const data = await res.json();
                if (data.choices?.[0]?.message?.content) {
                    return NextResponse.json({ success: true, copy: data.choices[0].message.content });
                } else if (data.error) {
                    console.error("OpenAI returned an error:", data.error);
                    // Si OpenAI falla pero tenemos la key, podemos devolver el error directo para entender por qué falla.
                    // Opcionalmente podemos dejar que caiga al fallback, pero mejor informar el error.
                }
            } catch (err) {
                console.error("OpenAI Copy Error, trying APIMart fallback...", err);
            }
        }

        // Fallback to APIMart if OpenAI fails or is not configured
        if (!apiKey) {
            return NextResponse.json({ error: "OpenAI falló o no está configurado, y no hay API Key de APIMart en el cliente." }, { status: 400 });
        }

        const ai = apimartGenAI(apiKey);

        const prompt = `Actúa como un Copywriter experto. Genera un ad copy de alta conversión en ESPAÑOL para el producto "${productName}" 
        dirigido a "${targetAudience}" con el ángulo "${angle}". 
        Usa emojis, estructura persuasiva y un llamado a la acción claro.
        Responde solo con el texto del anuncio.`;

        const parts: any[] = [{ text: prompt }];
        if (imageBase64) {
            parts.push({ inlineData: { data: imageBase64, mimeType: mimeType || "image/jpeg" } });
        }
        const result = await ai.models.generateContent({
            model: APIMART_TEXT_MODEL,
            contents: [{ role: "user", parts }]
        });

        const text = apimartText(result);
        return NextResponse.json({ success: true, copy: text });

    } catch (error: any) {
        console.error("Generate Copy Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
