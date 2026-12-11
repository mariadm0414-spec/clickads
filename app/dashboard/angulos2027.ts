// Ángulos / formatos de anuncios que venden (o venderán) en 2027.
// Fuente: guía "21 formatos de anuncios que venden sin parecer anuncios".

type GoalCtx = { outputLang: string; productName?: string; targetAudience?: string };

export type Angulo2027 = {
    numero: number;
    id: string;
    titulo: string;
    descripcion: string;
    estructura?: string[];
    // Instrucciones para la IA al generar el creativo (imagen estática).
    style: string;
    goal: (ctx: GoalCtx) => string;
};

export const ANGULOS_2027_INTRO = {
    titulo: "Deja de hacer los anuncios de siempre",
    texto: "Cuando una marca encuentra un anuncio que funciona, suele repetirlo hasta agotarlo. Cambia el gancho, el color o la primera escena, pero en el fondo sigue mostrando la oferta de la misma manera. Estos 21 formatos presentan un producto o servicio desde perspectivas realmente diferentes: como una noticia, una confesión, una conversación, una demostración o una historia cotidiana. Úsalos como puntos de partida, adáptalos a tu oferta y prueba cuáles conectan mejor con tu audiencia.",
    cita: "Tu próximo anuncio ganador puede no partir de una idea nueva, sino de una forma diferente de contarla.",
};

export const ANGULOS_2027: Angulo2027[] = [
    {
        numero: 1,
        id: "NEW2027_UGLY_ADS",
        style: "Raw amateur smartphone photo, imperfect lighting, deliberately unpolished, anti-design aesthetic.",
        goal: ({ outputLang }) => `Diseño 'UGLY AD': anuncio intencionalmente feo y auténtico, como hecho con el celular en 5 minutos. Foto casera del producto, texto grande tipo Paint o Arial sin diseño, flechas o círculos rojos dibujados a mano. Nada de pulcritud publicitaria. Texto en ${outputLang}.`,
        titulo: "Ugly Ads",
        descripcion: "Anuncios visualmente poco atractivos, diseñados intencionalmente para romper con la estética tradicional de la publicidad. A diferencia de los anuncios convencionales que buscan perfección y pulcritud, los Ugly Ads apuestan por una imagen auténtica, cruda y muchas veces imperfecta.",
    },
    {
        numero: 2,
        id: "NEW2027_IG_STORY",
        style: "Vertical 9:16 Instagram Story screenshot, casual phone photo background.",
        goal: ({ outputLang }) => `Diseño 'HISTORIA DE IG': simula una historia de Instagram con la tipografía nativa de Instagram (texto con fondo de color, stickers, encuesta o emoji). Debe verse espontáneo, como si una persona real compartiera el producto. Texto en ${outputLang}.`,
        titulo: "Historia de IG",
        descripcion: "Utilizar las historias de Instagram para hacer tu anuncio: al usar su tipografía se ve súper espontáneo.",
    },
    {
        numero: 3,
        id: "NEW2027_CLOSE_FRIENDS",
        style: "Vertical Instagram Story with the green 'Close Friends' badge, intimate casual photo.",
        goal: ({ outputLang }) => `Diseño 'CLOSE FRIENDS': imita una historia de Instagram para 'Mejores amigos' (insignia verde de estrella). Tono íntimo, de secreto o información exclusiva, como si se lo contaras solo a amigos cercanos. Texto en ${outputLang}.`,
        titulo: "Close Friends Ad",
        descripcion: "Imita una historia para “Mejores amigos” de Instagram y genera sensación de intimidad o información exclusiva.",
    },
    {
        numero: 4,
        id: "NEW2027_PHONE_NOTES",
        style: "Screenshot of the iPhone Notes app, yellow accents, plain system font.",
        goal: ({ outputLang }) => `Diseño 'NOTAS DEL CELULAR': el mensaje aparece escrito en la app de Notas del iPhone como una reflexión personal. Estructura: confesión personal, problema real, pequeña victoria, recomendación sutil del producto. Puede incluir una pequeña foto del producto pegada en la nota. Texto en ${outputLang}.`,
        titulo: "Notas del celular",
        descripcion: "El mensaje aparece escrito en la aplicación de notas del iPhone, como una reflexión o confesión personal.",
        estructura: ["Confesión personal", "Problema real", "Pequeña victoria", "Recomendación sutil"],
    },
    {
        numero: 5,
        id: "NEW2027_WHATSAPP",
        style: "Realistic WhatsApp chat screenshot, green and white bubbles.",
        goal: ({ outputLang }) => `Diseño 'CAPTURA DE WHATSAPP': conversación de WhatsApp entre cliente y marca. Estructura: objeción real, respuesta honesta, evidencia visual (foto del producto enviada en el chat), reacción espontánea del cliente. Texto en ${outputLang}.`,
        titulo: "Captura de WhatsApp",
        descripcion: "Una conversación reconstruye el problema, la objeción o el resultado del cliente.",
        estructura: ["Objeción real", "Respuesta honesta", "Evidencia visual", "Reacción espontánea"],
    },
    {
        numero: 6,
        id: "NEW2027_COMMENT_REPLY",
        style: "Social media comment bubble overlaid on a product demonstration photo.",
        goal: ({ outputLang }) => `Diseño 'RESPUESTA A UN COMENTARIO': arriba una burbuja de comentario de Instagram/TikTok con una pregunta real de la audiencia sobre el producto; abajo la respuesta con una afirmación concreta y el producto demostrando que funciona. Texto en ${outputLang}.`,
        titulo: "Respuesta a un comentario",
        descripcion: "El anuncio empieza con una pregunta real de la audiencia y responde directamente con demostración.",
        estructura: ["Pregunta real", "Afirmación concreta", "Demostración inmediata"],
    },
    {
        numero: 7,
        id: "NEW2027_GOOGLE_SEARCH",
        style: "Google search results page screenshot, clean white UI.",
        goal: ({ outputLang }) => `Diseño 'BÚSQUEDA EN GOOGLE': barra de búsqueda de Google con una pregunta que el cliente ya busca sobre su problema; debajo, un resultado útil que presenta el producto como el descubrimiento. Texto en ${outputLang}.`,
        titulo: "Búsqueda en Google",
        descripcion: "Parte de una pregunta que el cliente ya está buscando y presenta el producto como descubrimiento.",
        estructura: ["Búsqueda real", "Explicación útil", "Descubrimiento del producto", "Demostración"],
    },
    {
        numero: 8,
        id: "NEW2027_FOUNDER",
        style: "Authentic candid portrait of a founder holding the product, warm natural light.",
        goal: ({ outputLang }) => `Diseño 'CONFESIÓN DEL FUNDADOR': el fundador de la marca con el producto y una cita en primera persona contando algo que la marca normalmente no diría (un error, una frustración o el origen real del producto). Texto en ${outputLang}.`,
        titulo: "Confesión del fundador",
        descripcion: "El fundador cuenta algo que la marca normalmente no diría: un error, una frustración o el origen real del producto.",
        estructura: ["Pregunta real", "Afirmación concreta", "Demostración inmediata"],
    },
    {
        numero: 9,
        id: "NEW2027_GOOGLE_SEARCH_BRANDED",
        style: "Stylized Google search bar redesigned with the brand's colors and branding.",
        goal: ({ outputLang }) => `Diseño 'BÚSQUEDA EN GOOGLE 2.0': barra de búsqueda estilo Google con una pregunta real del cliente, pero con el diseño, colores y branding de la marca; el producto aparece como el descubrimiento/respuesta. Texto en ${outputLang}.`,
        titulo: "Búsqueda en Google 2.0",
        descripcion: "Parte de una pregunta que el cliente ya está buscando y presenta el producto como descubrimiento, con el diseño y branding de la marca.",
        estructura: ["Búsqueda real", "Explicación útil", "Descubrimiento del producto", "Demostración"],
    },
    {
        numero: 10,
        id: "NEW2027_NEWS",
        style: "Editorial news article or breaking news layout, newspaper typography.",
        goal: ({ outputLang }) => `Diseño 'ANUNCIO TIPO NOTICIA': titular editorial de noticia que convierte el beneficio o descubrimiento del producto en una novedad. Estructura: cambio o novedad, beneficio cotidiano, imagen que lo demuestra. Texto en ${outputLang}.`,
        titulo: "Anuncio tipo noticia",
        descripcion: "Titular editorial que convierte el beneficio, descubrimiento o cambio del mercado en una noticia.",
        estructura: ["Cambio o novedad", "Beneficio cotidiano", "Imagen que lo demuestra"],
    },
    {
        numero: 11,
        id: "NEW2027_MAGAZINE",
        style: "Glossy fashion magazine cover, premium editorial photography.",
        goal: ({ outputLang }) => `Diseño 'PORTADA DE REVISTA': portada de revista con el producto como protagonista, presentado como tendencia o hallazgo del momento, con titulares de portada alrededor. Texto en ${outputLang}.`,
        titulo: "Portada de revista",
        descripcion: "Una idea central presentada como tendencia, hallazgo o producto destacado.",
        estructura: ["Tendencia atractiva", "Producto protagonista", "Historia y significado"],
    },
    {
        numero: 12,
        id: "NEW2027_RESULT_FIRST",
        style: "High-impact result photography with step labels.",
        goal: ({ outputLang }) => `Diseño 'RESULTADO PRIMERO': abre mostrando el resultado final de forma grande e impactante y luego revela cómo se consiguió con 3 pasos cortos usando el producto. Texto en ${outputLang}.`,
        titulo: "Resultado primero",
        descripcion: "Abre con el resultado final y después revela cómo se consiguió.",
        estructura: ["Resultado final", "Curiosidad por el proceso", "Explicación paso a paso"],
    },
    {
        numero: 13,
        id: "NEW2027_YOUR_PROBLEM_OUR_SOLUTION",
        style: "Vertical split layout: neutral left side with problem tags, brand-colored right side with product.",
        goal: ({ outputLang }) => `Diseño 'TU PROBLEMA - NUESTRA SOLUCIÓN': lado izquierdo titulado 'Tus problemas' con 5-6 etiquetas de dolores del cliente; lado derecho titulado 'Nuestra solución' con el producto grande sobre el color de la marca. Texto en ${outputLang}.`,
        titulo: "Tu problema - nuestra solución",
        descripcion: "Imagen dividida en dos: de un lado la lista de problemas del cliente, del otro el producto como la solución a todos ellos.",
    },
    {
        numero: 14,
        id: "NEW2027_SPLIT_SCREEN",
        style: "Two-panel simultaneous split-screen comparison, same starting point.",
        goal: ({ outputLang }) => `Diseño 'PANTALLA DIVIDIDA': dos métodos o resultados ocurriendo al mismo tiempo, desde el mismo punto de partida. Un lado el método común, el otro con el producto, para que la diferencia sea evidente. Texto en ${outputLang}.`,
        titulo: "Pantalla dividida",
        descripcion: "Dos métodos, productos o resultados ocurren al mismo tiempo para que la diferencia sea evidente.",
        estructura: ["Mismo punto de partida", "Dos métodos simultáneos", "Diferencia visible"],
    },
    {
        numero: 15,
        id: "NEW2027_DONT_BUY_IF",
        style: "Bold typographic layout with product, checklist style.",
        goal: ({ outputLang }) => `Diseño 'NO LO COMPRES SI…': titular 'NO LO COMPRES SI…' con 3 razones que descalifican al comprador incorrecto, luego 'SÍ ES PARA TI SI…' con 3 razones. Producto visible. Texto en ${outputLang}.`,
        titulo: "“No lo compres si…”",
        descripcion: "Descalifica al comprador incorrecto y vuelve más deseable el producto para quien sí encaja.",
        estructura: ["“No es para ti si…”", "Diferencia del servicio", "“Sí es para ti si…”"],
    },
    {
        numero: 16,
        id: "NEW2027_POV",
        style: "First-person point-of-view photo of an everyday situation.",
        goal: ({ outputLang }) => `Diseño 'POV DEL PROBLEMA': foto en primera persona (POV) de una situación cotidiana del cliente ideal viviendo el problema, con texto 'POV: …' arriba; el producto aparece como la solución. Texto en ${outputLang}.`,
        titulo: "POV del problema",
        descripcion: "El espectador vive una situación cotidiana desde la perspectiva del cliente ideal.",
        estructura: ["POV cotidiano", "Tensión inmediata", "“Eso también me ha pasado”", "Producto"],
    },
    {
        numero: 17,
        id: "NEW2027_REVIEWS_PRODUCT",
        style: "Product photo surrounded by floating social media comment screenshots.",
        goal: ({ outputLang }) => `Diseño 'REVIEWS + IMAGEN DEL PRODUCTO': foto del producto en mano o en contexto real, rodeada de 5-6 comentarios/reseñas de clientes con estilo de capturas de Facebook o Instagram (foto de perfil, nombre, texto). Texto en ${outputLang}.`,
        titulo: "Reviews + imagen del producto",
        descripcion: "Foto del producto rodeada de comentarios y reseñas reales de clientes, como si fueran capturas de redes sociales.",
    },
    {
        numero: 18,
        id: "NEW2027_OBJECTION_AUTOPSY",
        style: "Analytical breakdown layout with timer and evidence callouts.",
        goal: ({ outputLang }) => `Diseño 'AUTOPSIA DE UNA OBJECIÓN': toma una duda concreta (precio, tiempo, calidad, dificultad o confianza) como titular y la resuelve con evidencia: prueba cronometrada, desglose en puntos y evidencia final. Texto en ${outputLang}.`,
        titulo: "Autopsia de una objeción",
        descripcion: "Toma una duda concreta (precio, tiempo, calidad, dificultad o confianza) y la resuelve con evidencia.",
        estructura: ["Objeción", "Prueba cronometrada", "Desglose", "Evidencia final"],
    },
    {
        numero: 19,
        id: "NEW2027_INCOMING_CALL",
        style: "Smartphone incoming call screen, dark gradient background, product in the center.",
        goal: ({ outputLang }) => `Diseño 'LLAMADA ENTRANTE': pantalla de llamada entrante del celular donde quien llama es 'una vida sin [dolor del cliente]', con el producto al centro y los botones rojo (rechazar) y verde (aceptar) abajo. Texto en ${outputLang}.`,
        titulo: "Llamada entrante + solución al dolor",
        descripcion: "Imita la pantalla de una llamada entrante en el celular: quien “llama” es la vida sin el dolor del cliente, con el producto al centro y los botones de rechazar o aceptar.",
    },
    {
        numero: 20,
        id: "NEW2027_MEME",
        style: "Popular meme template format, simple meme typography.",
        goal: ({ outputLang }) => `Diseño 'ANUNCIO TIPO MEME': usa un formato de meme reconocible y en tendencia adaptado al producto y al problema del cliente, con humor. Texto tipo meme en ${outputLang}.`,
        titulo: "Anuncio tipo meme",
        descripcion: "Toma algún meme en tendencia y acóplalo a tu marca y comunicación.",
    },
    {
        numero: 21,
        id: "NEW2027_REAL_ORDER",
        style: "Candid everyday photo of an order being packed, kraft box, real workspace.",
        goal: ({ outputLang }) => `Diseño 'PEDIDO REAL DE CLIENTE': foto cotidiana de un pedido real siendo preparado (caja, empaque, nota personalizada) con el producto, como contenido del día a día de la marca. Texto corto en ${outputLang}.`,
        titulo: "Pedido real de cliente",
        descripcion: "Desde la preparación del pedido hasta su uso o entrega, con apariencia de contenido cotidiano.",
        estructura: ["Pedido real", "Preparación", "Detalles personalizados", "Entrega"],
    },
];
