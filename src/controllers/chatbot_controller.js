import Product from "../models/Products.js";

// ─── Alias de categorías para reconocimiento de lenguaje natural ───────────────
const CATEGORY_ALIASES = {
  "Herramientas Manuales": [
    "herramienta manual", "herramientas manuales", "martillo", "martillos",
    "llave", "llaves", "destornillador", "destornilladores", "alicate", "alicates",
    "serrucho", "serruchos", "cinta métrica", "cintas métricas", "nivel",
    "metros", "metro", "pala", "palas", "pico", "picos", "hacha", "hachas",
    "cortador", "cortadores", "tijera", "tijeras", "pinza", "pinzas"
  ],
  "Herrajes": [
    "herraje", "herrajes", "bisagra", "bisagras", "cerradura", "cerraduras",
    "tornillo", "tornillos", "clavo", "clavos", "perno", "pernos",
    "tuerca", "tuercas", "arandela", "arandelas", "anclaje", "anclajes",
    "gancho", "ganchos", "manija", "manijas", "picaporte", "picaportes"
  ],
  "Herramientas Eléctricas": [
    "herramienta eléctrica", "herramientas eléctricas", "taladro", "taladros",
    "sierra", "sierras", "esmeril", "esmeriles", "amoladora", "amoladoras",
    "atornillador", "atornilladores", "lijadora", "lijadoras", "caladora", "caladoras",
    "circular", "circulares", "eléctrica", "eléctricas", "eléctrico", "eléctricos",
    "rotomartillo", "rotomartillos", "percutora", "percutoras", "taladro percutor",
    "perforar", "perforadora", "concreto", "mampostería", "taladrar"
  ],
  "Accesorios para herramientas eléctricas": [
    "accesorio", "accesorios", "broca", "brocas", "disco", "discos",
    "hoja de sierra", "hojas de sierra", "punta", "puntas", "mandril",
    "mandríles", "extensión", "extensiones", "adaptador", "adaptadores",
    "muela", "muelas", "accesorio para taladro"
  ],
  "Plomería": [
    "plomería", "plomeria", "tubería", "tuberías", "tubo", "tubos",
    "codo", "codos", "unión", "uniones", "válvula", "válvulas",
    "llave de paso", "llaves de paso", "grifo", "grifos", "sifón", "sifones",
    "sellador", "selladores", "teflón", "teflon", "agua", "fuga", "fuga de agua",
    "desagüe", "desagues", "reducción", "reducciones", "accesorio de plomería",
    "manguera", "mangueras", "adaptador de plomería", "fontanería"
  ],
  "Jardinería": [
    "jardinería", "jardineria", "jardín", "jardin", "poda", "podadora",
    "podadoras", "manguera de jardín", "regadera", "regaderas",
    "rastrillo", "rastrillos", "azadón", "azadones", "semilla", "semillas",
    "abono", "abonos", "maceta", "macetas", "jardinero", "horticultural",
    "césped", "cesped", "aspersor", "aspersores", "fumigadora", "fumigadoras"
  ],
  "Automotriz": [
    "automotriz", "auto", "carro", "vehículo", "vehículo", "coche",
    "aceite", "aceites", "filtro", "filtros de auto", "llave de rueda",
    "gato hidráulico", "gatos hidráulicos", "compresor", "compresores",
    "kit de herramientas automotriz", "batería", "baterías", "llanta", "llantas"
  ],
  "Seguridad Industrial y Personal": [
    "seguridad", "epp", "protección", "casco", "cascos",
    "guante", "guantes", "lente", "lentes de seguridad", "chaleco",
    "chalecos", "tapón auditivo", "tapones auditivos", "arnés", "arneses",
    "mascarilla", "mascarillas", "bota de seguridad", "botas de seguridad",
    "señal", "señales", "protector", "protectores", "seguridad industrial",
    "seguridad personal", "equipo de protección"
  ],
  "Pintura": [
    "pintura", "pinturas", "pincel", "pinceles", "rodillo", "rodillos",
    "esmalte", "esmaltes", "látex", "pintura látex", "sellador de pintura",
    "diluyente", "diluyentes", "imprimante", "imprimantes", "lija", "lijas",
    "masking", "cinta de pintor", "brocha", "brochas", "spray", "aerosol",
    "pintar", "barniz", "barnices"
  ],
  "Ferretería General": [
    "ferretería general", "ferreteria general", "general", "cinta adhesiva",
    "silicona", "siliconas", "pegamento", "pegamentos", "cadena", "cadenas",
    "cable", "cables", "alambre", "alambres", "carretilla", "carretillas",
    "escalera", "escaleras", "balde", "baldes", "cubo", "recipiente",
    "recipientes", "cuerda", "cuerdas", "soga", "sogas"
  ],
  "Señalética": [
    "señalética", "señaletica", "señal", "señales", "letrero", "letreros",
    "cartel", "carteles", "cinta de peligro", "cono", "conos",
    "valla", "vallas", "señalización", "señalizacion"
  ]
};

// ─── Palabras clave de precio ──────────────────────────────────────────────────
const PRICE_PATTERNS = [
  { regex: /menos\s+de\s+\$?\s*(\d+(?:[.,]\d+)?)/i, type: "maxPrice" },
  { regex: /menos\s+a\s+\$?\s*(\d+(?:[.,]\d+)?)/i, type: "maxPrice" },
  { regex: /hasta\s+\$?\s*(\d+(?:[.,]\d+)?)/i, type: "maxPrice" },
  { regex: /m[aá]ximo\s+\$?\s*(\d+(?:[.,]\d+)?)/i, type: "maxPrice" },
  { regex: /m[aá]s\s+de\s+\$?\s*(\d+(?:[.,]\d+)?)/i, type: "minPrice" },
  { regex: /desde\s+\$?\s*(\d+(?:[.,]\d+)?)/i, type: "minPrice" },
  { regex: /m[ií]nimo\s+\$?\s*(\d+(?:[.,]\d+)?)/i, type: "minPrice" },
  { regex: /\$?\s*(\d+(?:[.,]\d+)?)\s*d[oó]lares?\s+o\s+menos/i, type: "maxPrice" },
];

// ─── Normalizar texto ──────────────────────────────────────────────────────────
function normalize(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // quitar tildes
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// ─── Detectar categoría desde el texto ────────────────────────────────────────
function detectCategory(text) {
  const normalizedText = normalize(text);
  let bestMatch = null;
  let bestScore = 0;

  for (const [category, aliases] of Object.entries(CATEGORY_ALIASES)) {
    for (const alias of aliases) {
      const normalizedAlias = normalize(alias);
      if (normalizedText.includes(normalizedAlias)) {
        const score = normalizedAlias.split(" ").length; // más palabras = match más específico
        if (score > bestScore) {
          bestScore = score;
          bestMatch = category;
        }
      }
    }
  }

  return bestMatch;
}

// ─── Detectar filtro de precio desde el texto ─────────────────────────────────
function detectPriceFilter(text) {
  for (const pattern of PRICE_PATTERNS) {
    const match = text.match(pattern.regex);
    if (match) {
      const value = parseFloat(match[1].replace(",", "."));
      return { type: pattern.type, value };
    }
  }
  return null;
}

// ─── Extraer término de búsqueda limpio ───────────────────────────────────────
function extractSearchTerm(text) {
  const normalizedText = normalize(text);

  // Remover frases de búsqueda comunes
  const cleanPhrases = [
    "busco", "buscar", "quiero", "necesito", "tienes",
    "tienen", "tienen disponibles", "me puedes mostrar",
    "muestrame", "muéstrame", "ver", "quiero ver",
    "hay", "tienen", "existe", "existen",
    "puedes mostrarme", "podrias mostrarme",
    "que", "qué", "cual", "cuál",
    "un", "una", "unos", "unas",
    "por favor", "gracias",
    "disponibles", "disponible"
  ];

  let cleaned = normalizedText;
  for (const phrase of cleanPhrases) {
    cleaned = cleaned.replace(new RegExp(`\\b${phrase}\\b`, "gi"), "").trim();
  }

  // Limpiar espacios extra
  cleaned = cleaned.replace(/\s+/g, " ").trim();

  return cleaned.length >= 2 ? cleaned : null;
}

// ─── Calcular precio final con descuento ──────────────────────────────────────
function calcPrecioFinal(product) {
  return product.price - product.price * (product.discount / 100);
}

// ─── Formatear producto para la respuesta ─────────────────────────────────────
function formatProduct(product) {
  const precioFinal = calcPrecioFinal(product);
  return {
    _id: product._id,
    name: product.name,
    brand: product.brand || null,
    price: product.price,
    precioFinal: parseFloat(precioFinal.toFixed(2)),
    discount: product.discount || 0,
    stock: product.stock,
    category: product.category,
    image: product.image?.url || null,
    status: product.status,
  };
}

// ─── CONTROLADOR PRINCIPAL: buscarProductosChatbot ────────────────────────────
export const buscarProductosChatbot = async (req, res) => {
  try {
    const { query } = req.body;

    // Validar que la consulta existe y no es excesivamente larga
    if (!query || typeof query !== "string") {
      return res.status(400).json({ msg: "La consulta es requerida." });
    }

    const queryTrimmed = query.trim();
    if (queryTrimmed.length === 0) {
      return res.status(400).json({ msg: "La consulta no puede estar vacía." });
    }

    if (queryTrimmed.length > 300) {
      return res.status(400).json({ msg: "La consulta es demasiado larga. Máximo 300 caracteres." });
    }

    // ── Detectar categoría desde el texto del usuario ──
    const categoryDetected = detectCategory(queryTrimmed);

    // ── Detectar filtro de precio ──
    const priceFilter = detectPriceFilter(queryTrimmed);

    // ── Extraer término de búsqueda general ──
    const searchTerm = extractSearchTerm(queryTrimmed);

    // ── Construir filtro MongoDB (siempre solo productos activos) ──
    const filtro = { status: true };

    if (categoryDetected) {
      filtro.category = categoryDetected;
    }

    if (priceFilter) {
      filtro.price = {};
      if (priceFilter.type === "maxPrice") filtro.price.$lte = priceFilter.value;
      if (priceFilter.type === "minPrice") filtro.price.$gte = priceFilter.value;
    }

    // ── Búsqueda por nombre/texto si no hay categoría detectada o para afinar ──
    if (searchTerm && !categoryDetected) {
      filtro.name = { $regex: searchTerm, $options: "i" };
    } else if (searchTerm && categoryDetected) {
      // Si hay categoría Y texto, el texto puede ser para afinar dentro de la categoría
      // Solo aplicamos el filtro de nombre si el término de búsqueda no es alias de categoría
      const termIsAlias = Object.values(CATEGORY_ALIASES).some(aliases =>
        aliases.some(alias => normalize(alias) === normalize(searchTerm))
      );
      if (!termIsAlias) {
        filtro.$or = [
          { name: { $regex: searchTerm, $options: "i" } },
          { description: { $regex: searchTerm, $options: "i" } },
          { brand: { $regex: searchTerm, $options: "i" } },
        ];
      }
    }

    // ── Ejecutar consulta (máximo 8 resultados para el chatbot) ──
    const productos = await Product.find(filtro)
      .sort({ stock: -1, createdAt: -1 }) // primero los que tienen stock
      .limit(8)
      .lean();

    const productosFormateados = productos.map(formatProduct);

    return res.status(200).json({
      total: productosFormateados.length,
      categoryDetected: categoryDetected || null,
      searchTerm: searchTerm || null,
      priceFilter: priceFilter || null,
      products: productosFormateados,
    });

  } catch (error) {
    console.error("Error en buscarProductosChatbot:", error);
    return res.status(500).json({ msg: "Error interno del servidor al procesar la búsqueda." });
  }
};

// ─── CONTROLADOR: obtenerCategoriasChatbot ────────────────────────────────────
export const obtenerCategoriasChatbot = async (req, res) => {
  try {
    const categorias = await Product.distinct("category", { status: true });
    return res.status(200).json({ categorias });
  } catch (error) {
    console.error("Error en obtenerCategoriasChatbot:", error);
    return res.status(500).json({ msg: "Error interno del servidor." });
  }
};

// ─── CONTROLADOR: obtenerProductosPorCategoria ────────────────────────────────
export const obtenerProductosPorCategoria = async (req, res) => {
  try {
    const { category } = req.params;

    // Validar que sea una categoría válida
    const categoriasValidas = Object.keys(CATEGORY_ALIASES);
    if (!categoriasValidas.includes(category)) {
      return res.status(400).json({ msg: "Categoría no válida." });
    }

    const productos = await Product.find({ category, status: true })
      .sort({ stock: -1, createdAt: -1 })
      .limit(8)
      .lean();

    const productosFormateados = productos.map(formatProduct);

    return res.status(200).json({
      total: productosFormateados.length,
      category,
      products: productosFormateados,
    });

  } catch (error) {
    console.error("Error en obtenerProductosPorCategoria:", error);
    return res.status(500).json({ msg: "Error interno del servidor." });
  }
};
