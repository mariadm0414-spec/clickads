// Ángulos / formatos de anuncios que venden (o venderán) en 2027.
// Fuente: guía "21 formatos de anuncios que venden sin parecer anuncios".

export type Angulo2027 = {
    numero: number;
    titulo: string;
    descripcion: string;
    estructura?: string[];
};

export const ANGULOS_2027_INTRO = {
    titulo: "Deja de hacer los anuncios de siempre",
    texto: "Cuando una marca encuentra un anuncio que funciona, suele repetirlo hasta agotarlo. Cambia el gancho, el color o la primera escena, pero en el fondo sigue mostrando la oferta de la misma manera. Estos 21 formatos presentan un producto o servicio desde perspectivas realmente diferentes: como una noticia, una confesión, una conversación, una demostración o una historia cotidiana. Úsalos como puntos de partida, adáptalos a tu oferta y prueba cuáles conectan mejor con tu audiencia.",
    cita: "Tu próximo anuncio ganador puede no partir de una idea nueva, sino de una forma diferente de contarla.",
};

export const ANGULOS_2027: Angulo2027[] = [
    {
        numero: 1,
        titulo: "Ugly Ads",
        descripcion: "Anuncios visualmente poco atractivos, diseñados intencionalmente para romper con la estética tradicional de la publicidad. A diferencia de los anuncios convencionales que buscan perfección y pulcritud, los Ugly Ads apuestan por una imagen auténtica, cruda y muchas veces imperfecta.",
    },
    {
        numero: 2,
        titulo: "Historia de IG",
        descripcion: "Utilizar las historias de Instagram para hacer tu anuncio: al usar su tipografía se ve súper espontáneo.",
    },
    {
        numero: 3,
        titulo: "Close Friends Ad",
        descripcion: "Imita una historia para “Mejores amigos” de Instagram y genera sensación de intimidad o información exclusiva.",
    },
    {
        numero: 4,
        titulo: "Notas del celular",
        descripcion: "El mensaje aparece escrito en la aplicación de notas del iPhone, como una reflexión o confesión personal.",
        estructura: ["Confesión personal", "Problema real", "Pequeña victoria", "Recomendación sutil"],
    },
    {
        numero: 5,
        titulo: "Captura de WhatsApp",
        descripcion: "Una conversación reconstruye el problema, la objeción o el resultado del cliente.",
        estructura: ["Objeción real", "Respuesta honesta", "Evidencia visual", "Reacción espontánea"],
    },
    {
        numero: 6,
        titulo: "Respuesta a un comentario",
        descripcion: "El anuncio empieza con una pregunta real de la audiencia y responde directamente con demostración.",
        estructura: ["Pregunta real", "Afirmación concreta", "Demostración inmediata"],
    },
    {
        numero: 7,
        titulo: "Búsqueda en Google",
        descripcion: "Parte de una pregunta que el cliente ya está buscando y presenta el producto como descubrimiento.",
        estructura: ["Búsqueda real", "Explicación útil", "Descubrimiento del producto", "Demostración"],
    },
    {
        numero: 8,
        titulo: "Confesión del fundador",
        descripcion: "El fundador cuenta algo que la marca normalmente no diría: un error, una frustración o el origen real del producto.",
        estructura: ["Pregunta real", "Afirmación concreta", "Demostración inmediata"],
    },
    {
        numero: 9,
        titulo: "Búsqueda en Google 2.0",
        descripcion: "Parte de una pregunta que el cliente ya está buscando y presenta el producto como descubrimiento, con el diseño y branding de la marca.",
        estructura: ["Búsqueda real", "Explicación útil", "Descubrimiento del producto", "Demostración"],
    },
    {
        numero: 10,
        titulo: "Anuncio tipo noticia",
        descripcion: "Titular editorial que convierte el beneficio, descubrimiento o cambio del mercado en una noticia.",
        estructura: ["Cambio o novedad", "Beneficio cotidiano", "Imagen que lo demuestra"],
    },
    {
        numero: 11,
        titulo: "Portada de revista",
        descripcion: "Una idea central presentada como tendencia, hallazgo o producto destacado.",
        estructura: ["Tendencia atractiva", "Producto protagonista", "Historia y significado"],
    },
    {
        numero: 12,
        titulo: "Resultado primero",
        descripcion: "Abre con el resultado final y después revela cómo se consiguió.",
        estructura: ["Resultado final", "Curiosidad por el proceso", "Explicación paso a paso"],
    },
    {
        numero: 13,
        titulo: "Tu problema - nuestra solución",
        descripcion: "Imagen dividida en dos: de un lado la lista de problemas del cliente, del otro el producto como la solución a todos ellos.",
    },
    {
        numero: 14,
        titulo: "Pantalla dividida",
        descripcion: "Dos métodos, productos o resultados ocurren al mismo tiempo para que la diferencia sea evidente.",
        estructura: ["Mismo punto de partida", "Dos métodos simultáneos", "Diferencia visible"],
    },
    {
        numero: 15,
        titulo: "“No lo compres si…”",
        descripcion: "Descalifica al comprador incorrecto y vuelve más deseable el producto para quien sí encaja.",
        estructura: ["“No es para ti si…”", "Diferencia del servicio", "“Sí es para ti si…”"],
    },
    {
        numero: 16,
        titulo: "POV del problema",
        descripcion: "El espectador vive una situación cotidiana desde la perspectiva del cliente ideal.",
        estructura: ["POV cotidiano", "Tensión inmediata", "“Eso también me ha pasado”", "Producto"],
    },
    {
        numero: 17,
        titulo: "Reviews + imagen del producto",
        descripcion: "Foto del producto rodeada de comentarios y reseñas reales de clientes, como si fueran capturas de redes sociales.",
    },
    {
        numero: 18,
        titulo: "Autopsia de una objeción",
        descripcion: "Toma una duda concreta (precio, tiempo, calidad, dificultad o confianza) y la resuelve con evidencia.",
        estructura: ["Objeción", "Prueba cronometrada", "Desglose", "Evidencia final"],
    },
    {
        numero: 19,
        titulo: "Llamada entrante + solución al dolor",
        descripcion: "Imita la pantalla de una llamada entrante en el celular: quien “llama” es la vida sin el dolor del cliente, con el producto al centro y los botones de rechazar o aceptar.",
    },
    {
        numero: 20,
        titulo: "Anuncio tipo meme",
        descripcion: "Toma algún meme en tendencia y acóplalo a tu marca y comunicación.",
    },
    {
        numero: 21,
        titulo: "Pedido real de cliente",
        descripcion: "Desde la preparación del pedido hasta su uso o entrega, con apariencia de contenido cotidiano.",
        estructura: ["Pedido real", "Preparación", "Detalles personalizados", "Entrega"],
    },
];
