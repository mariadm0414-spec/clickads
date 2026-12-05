/**
 * Motor de generación de "Páginas de Producto" — adaptado del generador de
 * páginas de Oh My Ecom (oh-my-ecom.html) a un módulo TS reusable por
 * ClickAds.
 *
 * Diseño:
 * - El contenido de la página (textos, bullets, FAQs, etc.) se genera UNA
 *   vez con IA en forma de JSON estructurado (ver `ProductPageContent`),
 *   vía app/api/vertex-ai/product-page.
 * - El usuario elige una de las 10 `LAYOUTS`: cada layout es solo un orden
 *   distinto de las mismas secciones (`order`), así que cambiar de
 *   estructura después de creada la página es gratis — no hace falta
 *   volver a llamar a la IA, solo se re-renderiza con otro `order`.
 * - `buildProductPageHTML` arma el HTML final (o el Liquid de Shopify, si
 *   `asLiquid` es true) recorriendo ese `order` y delegando cada sección a
 *   su propio renderer.
 * - Las imágenes se generan aparte (con el mismo endpoint de Gemini que ya
 *   usa el resto de ClickAds) a partir de los "huecos" que calcula
 *   `getImageSlots`, y se insertan por índice en `images[]`.
 */

export interface ProductPageContent {
    seo?: { title?: string; description?: string };
    announcement?: { tag?: string; text?: string; highlight?: string };
    hero?: { headline?: string; icons?: { emoji?: string; text?: string }[]; badge?: string; photo?: string };
    brand?: string;
    title?: string;
    subtitle?: string;
    intro?: string;
    bullets?: string[];
    unit_line?: string;
    pack_labels?: string[];
    cta?: string;
    cta_sub?: string;
    trust_bar?: { emoji?: string; text?: string }[];
    tabs?: { emoji?: string; title?: string; text?: string }[];
    before_after?: { title?: string; text?: string };
    reviews_title?: string;
    signals?: { title?: string; text?: string; items?: { emoji?: string; text?: string; photo?: string }[] };
    pain?: { title?: string; text?: string; items?: string[]; close?: string; cta?: string; photo?: string };
    tried?: { title?: string; text?: string; items?: { emoji?: string; title?: string; text?: string; photo?: string }[]; bridge?: string };
    inside?: { title?: string; text?: string; items?: { emoji?: string; name?: string; amount?: string; text?: string; photo?: string }[]; tagline?: string };
    timeline?: { title?: string; text?: string; items?: { title?: string; text?: string }[]; photo?: string };
    benefits_grid?: { title?: string; items?: { emoji?: string; title?: string; text?: string }[]; photo?: string };
    badges?: { title?: string; text?: string }[];
    compare?: { title?: string; cols?: string[]; rows?: { label?: string; us?: string; others?: string[] }[] };
    gift?: { name?: string; title?: string; text?: string; value?: string; items?: string[]; note?: string };
    guarantee?: { title?: string; text?: string; short?: string; days?: string };
    objections?: { title?: string; items?: { q?: string; a?: string }[] };
    faq_intro?: string;
    faq?: { q?: string; a?: string }[];
    final?: { title?: string; text?: string; cta?: string; photo?: string };
    disclaimer?: string;
    gallery?: { role?: string; headline?: string; texts?: string[]; scene?: string }[];
    rating?: string;
    reviews?: { n?: string; t?: string }[];
}

export interface ProductPageOptions {
    name?: string;
    lang?: string;
    cur?: string;
    color?: string;
    color2?: string;
    color3?: string;
    price?: number;
    compare?: number;
    p2?: number;
    p3?: number;
    cta?: "cart" | "wa" | "url";
    ctaval?: string;
    pimg?: string; // foto principal del producto (data URL o URL)
    hide?: string[]; // claves de sección ocultas por el usuario
    reviews?: { n?: string; t?: string }[];
}

export interface LayoutDef {
    id: string;
    name: string;
    kind: "Product page" | "Landing";
    best: string;
    order: string[];
}

/** Las 10 estructuras de página, portadas de Oh My Ecom (oh-my-ecom.html LAYOUTS). */
export const LAYOUTS: LayoutDef[] = [
    { id: "clasica", name: "Clásica de conversión", kind: "Product page", best: "Tráfico frío en Meta y TikTok: compra arriba y toda la historia debajo.", order: ["pp", "reviews", "signals", "pain", "tried", "inside", "timeline", "benefits_grid", "compare", "gift", "guarantee", "faq", "final"] },
    { id: "corta", name: "Product page corta", kind: "Product page", best: "Remarketing y tráfico caliente: quien ya conoce el producto y solo necesita comprar.", order: ["pp", "benefits_grid", "inside", "reviews", "guarantee", "faq"] },
    { id: "pas", name: "Landing de dolor (problema → solución)", kind: "Landing", best: "Productos que resuelven un problema que duele: abre con el problema y presenta el producto después.", order: ["lhero", "pain", "tried", "signals", "pp", "inside", "timeline", "ba", "reviews", "compare", "guarantee", "faq", "final"] },
    { id: "advertorial", name: "Advertorial (tipo artículo)", kind: "Landing", best: "Público que no conoce el producto: parece una nota editorial y vende al final.", order: ["lhero", "pain", "tried", "inside", "timeline", "ba", "reviews", "compare", "pp", "guarantee", "faq", "final"] },
    { id: "resultados", name: "Resultados primero", kind: "Product page", best: "Cuando tienes fotos reales de antes y después: van justo debajo de la compra.", order: ["pp", "ba", "timeline", "reviews", "benefits_grid", "compare", "guarantee", "faq", "final"] },
    { id: "comparativa", name: "Comparativa: nosotros vs. otros", kind: "Landing", best: "Mercados con mucha competencia o alternativas caseras: muestra por qué el tuyo es mejor.", order: ["pp", "compare", "tried", "benefits_grid", "inside", "reviews", "guarantee", "faq", "final"] },
    { id: "ciencia", name: "Ingredientes y ciencia", kind: "Product page", best: "Suplementos, skincare y productos donde la fórmula es el argumento.", order: ["pp", "inside", "benefits_grid", "timeline", "compare", "reviews", "guarantee", "faq"] },
    { id: "oferta", name: "Oferta relámpago", kind: "Landing", best: "Promociones, 2x1, regalos y fechas especiales: todo empuja a la oferta.", order: ["pp", "gift", "guarantee", "reviews", "benefits_grid", "faq", "final"] },
    { id: "social", name: "Prueba social primero", kind: "Product page", best: "Cuando ya tienes reseñas reales: los testimonios van primero.", order: ["pp", "reviews", "ba", "signals", "benefits_grid", "guarantee", "faq", "final"] },
    { id: "premium", name: "Minimalista premium", kind: "Product page", best: "Marcas de precio alto o estética cuidada: menos ruido, más aire.", order: ["pp", "benefits_grid", "inside", "timeline", "reviews", "guarantee", "faq"] },
];

export const SECNAME: Record<string, string> = {
    pp: "Compra", lhero: "Portada", reviews: "Reseñas", signals: "Señales", pain: "Dolor",
    tried: "Has intentado", inside: "Ingredientes", timeline: "Resultados en el tiempo",
    benefits_grid: "Beneficios", compare: "Comparativa", gift: "Regalo", guarantee: "Garantía",
    faq: "Dudas", final: "Cierre", ba: "Antes y después",
};

export const layoutOf = (id: string) => LAYOUTS.find((x) => x.id === id) || LAYOUTS[0];

/** Un "hueco" de imagen a generar para una sección, con su prompt (en inglés, como pide el modelo de imágenes). */
export interface ImageSlot {
    key: string;
    label: string;
    ratio: "1:1" | "4:3" | "16:9";
    prompt: string;
}

const NOHEX = " Los colores se describen solo con palabras: nunca imprimas nombres de color, códigos ni valores hex como texto en la imagen.";
const NO_TEXT = " No agregues letras, números, logos ni marcas de agua en la imagen, salvo que se indique lo contrario.";

/** Calcula qué imágenes hacen falta para un contenido+layout dados (portada, señales, dolor, alternativas, etc.). */
export function getImageSlots(content: ProductPageContent): ImageSlot[] {
    const slots: ImageSlot[] = [];
    const hero = content.hero || {};
    if (hero.photo) {
        slots.push({ key: "hero", label: "Portada (persona con el problema)", ratio: "1:1", prompt: `Foto fotorrealista cuadrada para el tope de una página de producto mobile-first: ${hero.photo}. Escena real, luz suave natural, respetuosa, nada gráfico.${NO_TEXT}` });
    }
    (content.signals?.items || []).slice(0, 6).forEach((it, i) => {
        if (it.photo) slots.push({ key: `sig${i}`, label: `Señal: ${it.text || i + 1}`, ratio: "1:1", prompt: `Foto fotorrealista cuadrada, escena cotidiana real: ${it.photo}. Luz suave natural, sujeto centrado (se recortará en círculo), cálida y empática.${NO_TEXT}` });
    });
    if (content.pain?.photo) slots.push({ key: "pain", label: "Escena del problema", ratio: "4:3", prompt: `Foto fotorrealista 4:3, escena cotidiana real en un hogar latinoamericano: ${content.pain.photo}. Luz natural, emocional pero respetuosa, nada gráfico.${NO_TEXT}` });
    (content.tried?.items || []).slice(0, 4).forEach((it, i) => {
        if (it.photo) slots.push({ key: `tr${i}`, label: `Alternativa: ${it.title || i + 1}`, ratio: "4:3", prompt: `Foto still-life fotorrealista 4:3: ${it.photo}. Composición limpia, luz suave, fondo neutro, colores algo apagados.${NO_TEXT}` });
    });
    if (content.timeline?.photo) slots.push({ key: "timeline", label: "Rutina / resultados", ratio: "4:3", prompt: `Foto fotorrealista 4:3 de la rutina diaria de uso del producto: ${content.timeline.photo}. Escena calmada y esperanzadora.${NO_TEXT}` });
    if (content.benefits_grid?.photo) slots.push({ key: "benefits", label: "Estilo de vida", ratio: "4:3", prompt: `Foto fotorrealista 4:3, escena feliz de estilo de vida: ${content.benefits_grid.photo}, con el producto visible de forma natural.${NO_TEXT}` });
    if (content.final?.photo) slots.push({ key: "final", label: "Cierre", ratio: "16:9", prompt: `Foto fotorrealista panorámica 16:9, escena emotiva y cálida que representa el resultado deseado: ${content.final.photo}.${NO_TEXT}` });
    (content.gallery || []).forEach((g, i) => {
        if (g.scene) slots.push({ key: `gal${i}`, label: `Galería: ${g.headline || i + 1}`, ratio: "1:1", prompt: `Imagen 1:1 de infografía de producto (estilo Shopify DTC premium). ${g.scene}. Paleta de marca vívida, diseño moderno y ordenado, tipografía geométrica en negrita, alto contraste, render fotorrealista del producto.${g.texts?.length ? ` Imprime SOLO estos textos, tal cual: ${g.texts.map((t) => `"${t}"`).join(", ")}.` : ""}${NOHEX} Nada de logos falsos, marcas de agua ni calificaciones con estrellas.` });
    });
    return slots;
}

function esc(s: any): string {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function pipeSplit(t?: string): [string, string] {
    const [m, c] = String(t || "").split("|");
    return [(m || "").trim(), (c || "").trim()];
}

function money(n: number | undefined, cur = "$"): string {
    if (n == null || !isFinite(n)) return "";
    return cur + n.toLocaleString("es-CO", { maximumFractionDigits: n >= 1000 ? 0 : 2 });
}

function img(url: string | undefined, cls: string, alt: string, slotAttr?: string): string {
    if (!url) return "";
    return `<img${slotAttr ? ` data-slot="${slotAttr}"` : ""} class="${cls}" src="${esc(url)}" alt="${esc(alt)}" loading="lazy">`;
}

/**
 * Arma el HTML (o Liquid, si asLiquid=true) de una sección individual.
 * `imagesByKey` mapea la key del ImageSlot (ver getImageSlots) a su URL ya generada.
 */
function renderSection(key: string, d: ProductPageContent, o: ProductPageOptions, imagesByKey: Record<string, string>, asLiquid: boolean): string {
    const hidden = (o.hide || []).includes(key);
    if (hidden) return "";
    const c = o.color || "#6d28d9";
    const cur = o.cur || "$";

    switch (key) {
        case "pp": {
            const [h1, h2] = pipeSplit(d.hero?.headline || d.subtitle);
            const packs = [1, o.p2 != null ? 2 : null, o.p3 != null ? 3 : null].filter(Boolean) as number[];
            const base = isFinite(o.compare as number) ? (o.compare as number) : (o.price || 0);
            return `<section class="pp" data-sec="pp">
  <div class="gal">${img(o.pimg, "pi", d.title || o.name || "producto")}</div>
  <div class="info">
    ${d.brand ? `<div class="brand">${esc(d.brand)}</div>` : ""}
    <h1>${esc(h1 || d.title || o.name || "")}</h1>
    ${h2 ? `<p class="sub">${esc(h2)}</p>` : d.subtitle ? `<p class="sub">${esc(d.subtitle)}</p>` : ""}
    ${d.rating ? `<div class="stars">★★★★★ <span>${esc(d.rating)}</span></div>` : ""}
    ${Array.isArray(d.bullets) && d.bullets.length ? `<ul class="bul">${d.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
    <div class="price-row">
      ${o.price != null ? `<b class="price">${money(o.price, cur)}</b>` : ""}
      ${isFinite(o.compare as number) && (o.compare as number) > (o.price || 0) ? `<s class="compare">${money(o.compare, cur)}</s>` : ""}
    </div>
    ${packs.length > 1 ? `<div class="packs">${packs.map((n) => `<button type="button" class="pack" data-pack="${n}">${esc((d.pack_labels || [])[n - 1] || n + " unidad(es)")}</button>`).join("")}</div>` : ""}
    <a class="buy" href="#comprar"><b>${esc(d.cta || "Comprar ahora")}</b>${d.cta_sub ? `<small>${esc(d.cta_sub)}</small>` : ""}</a>
    ${Array.isArray(d.trust_bar) && d.trust_bar.length ? `<div class="trust">${d.trust_bar.map((t) => `<span>${esc(t.emoji || "")} ${esc(t.text || "")}</span>`).join("")}</div>` : ""}
  </div>
</section>`;
        }
        case "lhero": {
            const [h1, h2] = pipeSplit(d.hero?.headline);
            return `<section class="lhero" data-sec="lhero">
  ${img(imagesByKey["hero"], "hero-img", d.title || "")}
  <h1>${esc(h1)}${h2 ? ` <em>${esc(h2)}</em>` : ""}</h1>
  ${d.intro ? `<p>${esc(d.intro)}</p>` : ""}
</section>`;
        }
        case "signals": {
            const items = d.signals?.items || [];
            if (!items.length) return "";
            const [h1, h2] = pipeSplit(d.signals?.title);
            return `<section class="signals" data-sec="signals">
  <h2>${esc(h1)}${h2 ? ` <em>${esc(h2)}</em>` : ""}</h2>
  ${d.signals?.text ? `<p>${esc(d.signals.text)}</p>` : ""}
  <div class="grid">${items.map((it, i) => `<div class="sig">${img(imagesByKey[`sig${i}`], "sig-img", it.text || "")}<span>${esc(it.emoji || "")} ${esc(it.text || "")}</span></div>`).join("")}</div>
</section>`;
        }
        case "pain": {
            if (!d.pain) return "";
            return `<section class="pain" data-sec="pain">
  ${img(imagesByKey["pain"], "pain-img", d.pain.title || "")}
  <h2>${esc(d.pain.title)}</h2>
  ${d.pain.text ? `<p>${esc(d.pain.text)}</p>` : ""}
  ${Array.isArray(d.pain.items) && d.pain.items.length ? `<ul>${d.pain.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
  ${d.pain.close ? `<p class="close">${esc(d.pain.close)}</p>` : ""}
  ${d.pain.cta ? `<a class="buy sec" href="#comprar">${esc(d.pain.cta)}</a>` : ""}
</section>`;
        }
        case "tried": {
            const items = d.tried?.items || [];
            if (!items.length) return "";
            return `<section class="tried" data-sec="tried">
  <h2>${esc(d.tried?.title)}</h2>
  ${d.tried?.text ? `<p>${esc(d.tried.text)}</p>` : ""}
  <div class="grid">${items.map((it, i) => `<div class="alt">${img(imagesByKey[`tr${i}`], "alt-img", it.title || "")}<b>${esc(it.emoji || "")} ${esc(it.title || "")}</b><span>${esc(it.text || "")}</span></div>`).join("")}</div>
  ${d.tried?.bridge ? `<p class="bridge">${esc(d.tried.bridge)}</p>` : ""}
</section>`;
        }
        case "inside": {
            const items = d.inside?.items || [];
            if (!items.length) return "";
            return `<section class="inside" data-sec="inside">
  <h2>${esc(d.inside?.title)}</h2>
  ${d.inside?.text ? `<p>${esc(d.inside.text)}</p>` : ""}
  <div class="grid">${items.map((it) => `<div class="ing"><b>${esc(it.emoji || "")} ${esc(it.name || "")}</b>${it.amount ? `<small>${esc(it.amount)}</small>` : ""}<span>${esc(it.text || "")}</span></div>`).join("")}</div>
  ${d.inside?.tagline ? `<p class="tagline">${esc(d.inside.tagline)}</p>` : ""}
</section>`;
        }
        case "timeline": {
            const items = d.timeline?.items || [];
            if (!items.length) return "";
            return `<section class="timeline" data-sec="timeline">
  ${img(imagesByKey["timeline"], "timeline-img", d.timeline?.title || "")}
  <h2>${esc(d.timeline?.title)}</h2>
  ${d.timeline?.text ? `<p>${esc(d.timeline.text)}</p>` : ""}
  <ol>${items.map((it) => `<li><b>${esc(it.title || "")}</b><span>${esc(it.text || "")}</span></li>`).join("")}</ol>
</section>`;
        }
        case "benefits_grid": {
            const items = d.benefits_grid?.items || [];
            if (!items.length) return "";
            return `<section class="benefits" data-sec="benefits_grid">
  ${img(imagesByKey["benefits"], "benefits-img", d.benefits_grid?.title || "")}
  <h2>${esc(d.benefits_grid?.title)}</h2>
  <div class="grid">${items.map((it) => `<div class="ben"><b>${esc(it.emoji || "")} ${esc(it.title || "")}</b><span>${esc(it.text || "")}</span></div>`).join("")}</div>
</section>`;
        }
        case "compare": {
            const rows = d.compare?.rows || [];
            if (!rows.length) return "";
            const cols = d.compare?.cols || [];
            const mark = (v?: string) => (v === "✓" ? '<b class="ck ok">✓</b>' : v === "✕" ? '<b class="ck no">✕</b>' : `<span>${esc(v || "—")}</span>`);
            return `<section class="compare" data-sec="compare">
  <h2>${esc(d.compare?.title)}</h2>
  <div class="tbl"><table><thead><tr><th></th><th>${esc(o.name || "Nosotros")}</th>${cols.map((c2) => `<th>${esc(c2)}</th>`).join("")}</tr></thead>
  <tbody>${rows.map((r) => `<tr><td>${esc(r.label)}</td><td>${mark(r.us)}</td>${(r.others || []).map((v) => `<td>${mark(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
</section>`;
        }
        case "gift": {
            if (!d.gift?.name) return "";
            const [h1, h2] = pipeSplit(d.gift.title);
            return `<section class="gift" data-sec="gift">
  <h2>${esc(h1)}${h2 ? ` <em>${esc(h2)}</em>` : ""}</h2>
  ${d.gift.text ? `<p>${esc(d.gift.text)}</p>` : ""}
  ${d.gift.value ? `<b class="value">${esc(d.gift.value)}</b>` : ""}
  ${Array.isArray(d.gift.items) && d.gift.items.length ? `<ul>${d.gift.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
  ${d.gift.note ? `<small>${esc(d.gift.note)}</small>` : ""}
</section>`;
        }
        case "guarantee": {
            if (!d.guarantee?.title) return "";
            return `<section class="guarantee" data-sec="guarantee">
  <h2>${esc(d.guarantee.title)}</h2>
  ${d.guarantee.text ? `<p>${esc(d.guarantee.text)}</p>` : ""}
</section>`;
        }
        case "reviews": {
            const list = o.reviews || d.reviews || [];
            const [h1, h2] = pipeSplit(d.reviews_title);
            return `<section class="reviews" data-sec="reviews">
  <h2>${esc(h1)}${h2 ? ` <em>${esc(h2)}</em>` : ""}</h2>
  ${list.length ? `<div class="grid">${list.map((r) => `<div class="rev">★★★★★<b>${esc(r.n || "Cliente")}</b><p>${esc(r.t || "")}</p></div>`).join("")}</div>` : `<p class="empty-note">Agrega aquí reseñas reales de tus clientes.</p>`}
</section>`;
        }
        case "ba": {
            return `<section class="ba" data-sec="ba">
  <h2>${esc(d.before_after?.title || "Antes y después")}</h2>
  ${d.before_after?.text ? `<p>${esc(d.before_after.text)}</p>` : ""}
  <p class="empty-note">Sube aquí tus fotos reales de antes y después.</p>
</section>`;
        }
        case "faq": {
            const items = d.faq || [];
            if (!items.length) return "";
            return `<section class="faq" data-sec="faq">
  <h2>Preguntas frecuentes</h2>
  ${d.faq_intro ? `<p>${esc(d.faq_intro)}</p>` : ""}
  <div class="acc">${items.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</div>
</section>`;
        }
        case "final": {
            if (!d.final?.title) return "";
            return `<section class="final" data-sec="final">
  ${img(imagesByKey["final"], "final-img", d.final.title)}
  <h2>${esc(d.final.title)}</h2>
  ${d.final.text ? `<p>${esc(d.final.text)}</p>` : ""}
  <a class="buy" href="#comprar">${esc(d.final.cta || d.cta || "Comprar ahora")}</a>
  ${d.disclaimer ? `<small class="disclaimer">${esc(d.disclaimer)}</small>` : ""}
</section>`;
        }
        default:
            return "";
    }
}

/** CSS base, mobile-first, con variables de marca. Se reutiliza igual en modo HTML o Liquid. */
function buildCSS(o: ProductPageOptions): string {
    const c = o.color || "#6d28d9", a2 = o.color2 || "#ff5a36", b3 = o.color3 || "#3ddc6e";
    return `.vl{--c:${c};--a:${a2};--b:${b3};font-family:'Poppins',system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#231a26;line-height:1.5;background:#fff;-webkit-font-smoothing:antialiased;max-width:720px;margin:0 auto}
.vl *{box-sizing:border-box}.vl img{max-width:100%;height:auto;display:block;border-radius:16px}
.vl section{padding:28px 18px;border-bottom:1px solid #f1eef5}
.vl h1{font-size:26px;font-weight:900;margin:12px 0 6px;color:var(--c)}
.vl h2{font-size:22px;font-weight:900;margin:0 0 12px;color:#231a26}
.vl h2 em{color:var(--c);font-style:normal}
.vl .sub{font-size:15px;color:#6b5b73;margin:0 0 10px}
.vl .brand{font-weight:900;color:var(--c);letter-spacing:.4px;text-transform:uppercase;font-size:12px}
.vl .bul{list-style:none;padding:0;margin:12px 0;display:flex;flex-direction:column;gap:8px}
.vl .bul li{padding-left:26px;position:relative;font-weight:600}
.vl .bul li::before{content:'✓';position:absolute;left:0;color:var(--b);font-weight:900}
.vl .price-row{display:flex;align-items:baseline;gap:10px;margin:14px 0}
.vl .price{font-size:30px;font-weight:900;color:var(--c)}
.vl .compare{color:#9a8fa0;font-size:16px}
.vl .packs{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}
.vl .pack{border:2px solid #eee;border-radius:12px;padding:10px 14px;font-weight:800;background:#fff;cursor:pointer;flex:1}
.vl .buy{display:block;text-align:center;background:var(--c);color:#fff;border-radius:16px;padding:16px;font-weight:900;font-size:17px;text-decoration:none;margin-top:14px}
.vl .buy small{display:block;font-weight:600;font-size:12px;opacity:.85;margin-top:2px}
.vl .buy.sec{background:#fff;color:var(--c);border:2px solid var(--c)}
.vl .trust{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;font-size:12px;color:#6b5b73}
.vl .grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin-top:14px}
.vl .sig,.vl .alt,.vl .ben,.vl .ing,.vl .rev{background:#faf8fb;border-radius:16px;padding:14px;text-align:left}
.vl .sig{text-align:center}
.vl .sig-img,.vl .hero-img,.vl .pain-img,.vl .timeline-img,.vl .benefits-img,.vl .final-img,.vl .pi,.vl .alt-img{border-radius:20px;margin-bottom:10px;aspect-ratio:1;object-fit:cover}
.vl .pain-img,.vl .timeline-img,.vl .benefits-img{aspect-ratio:4/3}
.vl .final-img{aspect-ratio:16/9}
.vl .stars{color:#f5b301;font-size:14px;margin:4px 0}
.vl .stars span{color:#6b5b73;margin-left:6px}
.vl .tbl{overflow-x:auto}
.vl table{width:100%;border-collapse:collapse;font-size:13px}
.vl th,.vl td{padding:10px;text-align:center;border-bottom:1px solid #f1eef5}
.vl th:first-child,.vl td:first-child{text-align:left}
.vl .ck.ok{color:var(--b)}.vl .ck.no{color:#d33}
.vl .acc summary{font-weight:800;cursor:pointer;padding:12px 0}
.vl .acc p{color:#6b5b73;margin:0 0 12px;font-size:14px}
.vl .empty-note{color:#9a8fa0;font-style:italic;font-size:13px}
.vl .disclaimer{display:block;margin-top:14px;color:#9a8fa0;font-size:11px}
.vl .final{text-align:center;background:#faf8fb}
@media(min-width:640px){.vl .pp{display:grid;grid-template-columns:1fr 1fr;gap:28px;align-items:start}}`;
}

/**
 * Arma la página completa: concatena las secciones en el orden del layout.
 * `images`: mapa { [slotKey]: url } con las imágenes ya generadas (ver getImageSlots).
 * `asLiquid`: si es true, además del `html` devuelve `liquidSchema` listo para una
 * sección de Shopify (ver buildShopifyLiquidSection, que es el flujo recomendado
 * para exportar — más abajo).
 */
export function buildProductPageHTML(content: ProductPageContent, images: Record<string, string>, opts: ProductPageOptions, layoutId: string): { css: string; html: string } {
    const layout = layoutOf(layoutId);
    const css = buildCSS(opts);
    const body = layout.order.map((key) => renderSection(key, content, opts, images, false)).join("\n");
    return { css, html: `<div class="vl">\n${body}\n</div>` };
}

/**
 * Exporta la página como una sección de Shopify (.liquid) lista para pegar en
 * `sections/` de un tema existente (Online Store 2.0). Cada imagen queda como
 * un `image_picker` en el schema para que el comerciante la suba desde el
 * editor de temas — esto evita reemplazar el tema completo del cliente (más
 * seguro que generar una ZIP de tema completo, que podría romper su carrito,
 * colecciones o checkout reales).
 */
export function buildShopifyLiquidSection(content: ProductPageContent, images: Record<string, string>, opts: ProductPageOptions, layoutId: string): string {
    const layout = layoutOf(layoutId);
    const css = buildCSS(opts);
    const slots = getImageSlots(content);
    const settings: any[] = [
        opts.cta === "wa"
            ? { type: "text", id: "wa", label: "Número de WhatsApp (con indicativo)", default: (opts.ctaval || "").replace(/\D/g, "") }
            : { type: "url", id: "cta_url", label: "Link del botón de compra" },
        { type: "image_picker", id: "product_img", label: "Foto del producto (portada y precio)" },
        ...slots.map((s) => ({ type: "image_picker", id: `img_${s.key}`, label: `Imagen: ${s.label}`.slice(0, 50) })),
    ];
    const liquidImages: Record<string, string> = {};
    slots.forEach((s) => {
        liquidImages[s.key] = `{%- if section.settings.img_${s.key} -%}{{ section.settings.img_${s.key} | image_url: width: 1200 | image_tag: loading: 'lazy' }}{%- endif -%}`;
    });
    const body = layout.order.map((key) => renderSection(key, content, { ...opts, pimg: "{{ PRODUCT_IMG_PLACEHOLDER }}" }, liquidImages, true)).join("\n")
        .replace(/<img data-slot="[^"]*" class="pi"[^>]*>/, `{%- if section.settings.product_img -%}{{ section.settings.product_img | image_url: width: 900 | image_tag: loading: 'lazy', class: 'pi' }}{%- endif -%}`);
    const name = `Página ${(opts.name || content.title || "producto").slice(0, 20)}`;
    return `{% comment %} Generado con ClickAds — Páginas de Producto. Sube cada imagen en el campo con el mismo nombre que ves en el editor del tema. {% endcomment %}
<style>${css}</style>
<div class="vl">
${body}
</div>
{% schema %}
${JSON.stringify({ name, settings, presets: [{ name }] }, null, 2)}
{% endschema %}`;
}

// ---------------------------------------------------------------------------
// Empaquetado para exportar a Shopify. ClickAds ya usa JSZip (ver
// app/dashboard/page.tsx) para los lotes de creativos, así que acá solo se
// arma la LISTA de archivos a incluir — el zip en sí se arma con JSZip del
// lado del componente, en vez de reimplementar el formato ZIP a mano.
// ---------------------------------------------------------------------------

export interface ExportFileEntry { name: string; data: Uint8Array | string }

async function dataUrlOrUrlToBytes(src: string): Promise<{ data: Uint8Array; ext: string } | null> {
    try {
        if (!src) return null;
        if (src.startsWith("data:")) {
            const mime = src.slice(5, src.indexOf(";"));
            const b64 = src.slice(src.indexOf(",") + 1);
            const bin = atob(b64);
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            return { data: bytes, ext: /png/.test(mime) ? "png" : /webp/.test(mime) ? "webp" : "jpg" };
        }
        const res = await fetch(src);
        if (!res.ok) return null;
        const blob = await res.blob();
        return { data: new Uint8Array(await blob.arrayBuffer()), ext: /png/.test(blob.type) ? "png" : /webp/.test(blob.type) ? "webp" : "jpg" };
    } catch {
        return null;
    }
}

/**
 * Arma la lista de archivos para exportar a Shopify: la sección Liquid + un
 * README + todas las imágenes generadas (para que el comerciante las suba
 * una a una en los campos `image_picker` del editor de temas). Si falta
 * alguna imagen referenciada, se reporta en `missing` en vez de armar un
 * paquete roto en silencio — el componente que llama decide si bloquea la
 * descarga cuando `missing.length > 0`. El zip final se arma con JSZip del
 * lado del componente (ver app/dashboard/page.tsx).
 */
export async function collectSectionExportFiles(content: ProductPageContent, images: Record<string, string>, opts: ProductPageOptions, layoutId: string, productImageUrl?: string): Promise<{ files: ExportFileEntry[]; missing: string[] }> {
    const slots = getImageSlots(content);
    const files: ExportFileEntry[] = [];
    const missing: string[] = [];

    const liquid = buildShopifyLiquidSection(content, images, opts, layoutId);
    files.push({ name: "seccion-pagina-producto.liquid", data: liquid });

    if (productImageUrl) {
        const b = await dataUrlOrUrlToBytes(productImageUrl);
        if (b) files.push({ name: `imagenes/producto.${b.ext}`, data: b.data });
        else missing.push("Foto del producto");
    }
    for (const s of slots) {
        const url = images[s.key];
        if (!url) { missing.push(s.label); continue; }
        const b = await dataUrlOrUrlToBytes(url);
        if (b) files.push({ name: `imagenes/img_${s.key}.${b.ext}`, data: b.data });
        else missing.push(s.label);
    }

    const readme = `Cómo instalar esta sección en tu tema de Shopify
================================================

1. En tu tema (Online Store 2.0): Tienda online > Temas > Editar código.
2. En la carpeta "sections", crea un archivo nuevo y pega el contenido de
   "seccion-pagina-producto.liquid".
3. Vuelve al editor visual del tema, agrega la sección a la página de
   producto que quieras, y sube cada imagen de la carpeta "imagenes" en el
   campo correspondiente (los nombres de archivo coinciden con la etiqueta
   que ves en el editor).
4. Configura el link o número de WhatsApp del botón de compra en los
   ajustes de la sección.

${missing.length ? `Atención: faltaron estas imágenes por generar antes de exportar, así que no están incluidas en este paquete: ${missing.join(", ")}. Genera o reintenta esas imágenes en ClickAds y vuelve a exportar.` : "Todas las imágenes referenciadas están incluidas en este paquete."}
`;
    files.push({ name: "LEEME.txt", data: readme });

    return { files, missing };
}
