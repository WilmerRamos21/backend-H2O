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

// ─── Frases que representan una categoría explícita (no un producto puntual) ──
const EXPLICIT_CATEGORY_PHRASES = {
  "Herramientas Manuales": ["herramienta manual", "herramientas manuales"],
  "Herrajes": ["herraje", "herrajes"],
  "Herramientas Eléctricas": ["herramienta electrica", "herramientas electricas"],
  "Accesorios para herramientas eléctricas": [
    "accesorio para herramientas electricas",
    "accesorios para herramientas electricas",
    "accesorios para taladro",
    "accesorio para taladro",
  ],
  "Plomería": ["plomeria", "fontaneria"],
  "Jardinería": ["jardineria", "jardin"],
  "Automotriz": ["automotriz"],
  "Seguridad Industrial y Personal": [
    "seguridad industrial y personal",
    "seguridad industrial",
    "seguridad personal",
    "seguridad",
    "epp",
    "equipo de proteccion",
  ],
  "Ferretería General": ["ferreteria general"],
  "Señalética": ["senaletica", "senalizacion"],
};

// ─── Frases de problema/proyecto que pueden usar categoría como complemento ───
const PROBLEM_CATEGORY_PHRASES = [
  { phrases: ["perforar concreto", "agujero", "mamposteria", "taladrar concreto"], category: "Herramientas Eléctricas" },
  { phrases: ["arreglar fuga", "fuga de agua", "instalar tuberia", "tuberia de agua"], category: "Plomería" },
  { phrases: ["pintar pared", "pintar casa", "para pintar"], category: "Pintura" },
];

// ─── Stopwords para tokenización y búsquedas multipalabra ─────────────────────
const STOPWORDS = new Set([
  "de", "del", "la", "el", "los", "las", "para", "por", "en", "con",
  "sin", "y", "o", "a", "al", "un", "una", "unos", "unas", "mi", "tu",
  "su", "es", "son", "que", "cual", "cuales", "como", "algo", "todo",
]);

const GENERIC_QUERY_WORDS = new Set([
  "producto", "productos", "articulo", "articulos", "catalogo",
  "herramienta", "herramientas", "material", "materiales",
]);

// ─── Escapar caracteres especiales de regex ───────────────────────────────────
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ─── Construir patrón regex insensible a tildes y ñ ───────────────────────────
function buildAccentInsensitivePattern(text) {
  const accentMap = {
    a: "[aáàäâ]",
    e: "[eéèëê]",
    i: "[iíìïî]",
    o: "[oóòöô]",
    u: "[uúùüû]",
    n: "[nñ]",
  };
  return escapeRegex(normalize(text))
    .split("")
    .map((ch) => accentMap[ch] || ch)
    .join("");
}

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

// ─── Formas singular/original para palabras en español ────────────────────────
function getWordVariants(token) {
  const variants = new Set([token]);
  if (token.length <= 3) return [...variants];

  if (token.endsWith("ces") && token.length > 4) {
    variants.add(token.slice(0, -3) + "z");
  } else if (/(l|r|n|d|s)es$/.test(token) && token.length > 4) {
    variants.add(token.slice(0, -2));
  } else if (token.endsWith("s") && !token.endsWith("ss") && token.length > 3) {
    variants.add(token.slice(0, -1));
  }

  return [...variants];
}

// ─── Detectar si el término es una categoría explícita pura ───────────────────
function detectExplicitCategory(term) {
  if (!term) return null;
  const normalizedTerm = normalize(term);
  for (const [category, phrases] of Object.entries(EXPLICIT_CATEGORY_PHRASES)) {
    if (phrases.some((phrase) => normalize(phrase) === normalizedTerm)) {
      return category;
    }
  }
  return null;
}

// ─── Detectar categoría para consultas de problema/proyecto ───────────────────
function detectProblemCategory(text) {
  const normalizedText = normalize(text);
  for (const entry of PROBLEM_CATEGORY_PHRASES) {
    if (entry.phrases.some((phrase) => normalizedText.includes(normalize(phrase)))) {
      return entry.category;
    }
  }
  return null;
}

// ─── Detectar categoría desde el texto (respaldo complementario) ──────────────
function detectCategory(text) {
  const normalizedText = normalize(text);
  let bestMatch = null;
  let bestScore = 0;

  for (const [category, aliases] of Object.entries(CATEGORY_ALIASES)) {
    for (const alias of aliases) {
      const normalizedAlias = normalize(alias);
      if (normalizedText.includes(normalizedAlias)) {
        const score = normalizedAlias.split(" ").length;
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

// ─── Remover frases de precio antes de extraer el nombre del producto ─────────
function stripPricePhrases(text) {
  let cleaned = text;
  for (const pattern of PRICE_PATTERNS) {
    cleaned = cleaned.replace(new RegExp(pattern.regex.source, "gi"), " ");
  }
  return cleaned;
}

// ─── Extraer término de búsqueda limpio ───────────────────────────────────────
function extractSearchTerm(text) {
  const withoutPrice = stripPricePhrases(text);
  const normalizedText = normalize(withoutPrice);

  // Remover frases de búsqueda comunes (ordenadas de más larga a más corta)
  const cleanPhrases = [
    "tienen disponibles", "me puedes mostrar", "puedes mostrarme",
    "podrias mostrarme", "quiero ver", "por favor",
    "busco", "buscar", "quiero", "necesito", "tienes",
    "tienen", "muestrame", "ver", "hay", "existe", "existen",
    "categoria", "categorias", "mostrar", "mostrame", "dame",
    "gracias", "disponibles", "disponible",
    "un", "una", "unos", "unas", "que", "cual",
  ];

  let cleaned = normalizedText;
  for (const phrase of cleanPhrases) {
    cleaned = cleaned.replace(new RegExp(`\\b${phrase}\\b`, "gi"), " ").trim();
  }

  // Limpiar espacios extra
  cleaned = cleaned.replace(/\s+/g, " ").trim();

  if (cleaned.length < 2) return null;

  // Ignorar si solo quedaron palabras genéricas sin nombre de producto
  const words = cleaned.split(" ").filter((w) => w.length > 0 && !STOPWORDS.has(w));
  if (words.length === 0) return null;
  if (words.every((w) => GENERIC_QUERY_WORDS.has(w))) return null;

  return cleaned;
}

// ─── Extraer tokens significativos de búsqueda ────────────────────────────────
function extractTokens(searchTerm) {
  if (!searchTerm) return [];
  const words = normalize(searchTerm)
    .split(" ")
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w));
  return [...new Set(words)];
}

// ─── Puntuar relevancia de un producto respecto al término buscado ────────────
function scoreProductMatch(product, searchTerm, tokens) {
  const nameNorm = normalize(product.name || "");
  const brandNorm = normalize(product.brand || "");
  const descNorm = normalize(product.description || "");
  const termNorm = normalize(searchTerm);

  const escapedTerm = escapeRegex(termNorm);
  const wholeWordRegex = new RegExp(`\\b${escapedTerm}\\b`);

  if (nameNorm === termNorm) return 100;
  if (nameNorm.startsWith(termNorm)) return 85;
  if (wholeWordRegex.test(nameNorm)) return 70;
  if (nameNorm.includes(termNorm)) return 55;

  if (tokens.length > 0) {
    const exactTokenMatchesInName = tokens.filter((t) => nameNorm.includes(t)).length;
    if (exactTokenMatchesInName === tokens.length) return 45;

    const variantTokenMatchesInName = tokens.filter((t) =>
      getWordVariants(t).some((v) => nameNorm.includes(v))
    ).length;
    if (variantTokenMatchesInName === tokens.length) return 38;

    const exactOrBrandMatches = tokens.filter((t) =>
      getWordVariants(t).some((v) => nameNorm.includes(v) || brandNorm.includes(v))
    ).length;
    if (exactOrBrandMatches === tokens.length) return 30;

    if (exactTokenMatchesInName > 0 || variantTokenMatchesInName > 0) {
      return 20 + variantTokenMatchesInName;
    }
  }

  if (brandNorm.includes(termNorm)) return 15;
  if (descNorm.includes(termNorm)) return 10;

  return 5;
}

// ─── Ordenar productos por relevancia, stock y fecha ──────────────────────────
function sortByRelevance(products, searchTerm, tokens) {
  return [...products].sort((a, b) => {
    const scoreDiff =
      scoreProductMatch(b, searchTerm, tokens) -
      scoreProductMatch(a, searchTerm, tokens);
    if (scoreDiff !== 0) return scoreDiff;

    const aInStock = (a.stock || 0) > 0 ? 1 : 0;
    const bInStock = (b.stock || 0) > 0 ? 1 : 0;
    if (bInStock !== aInStock) return bInStock - aInStock;

    if ((b.stock || 0) !== (a.stock || 0)) return (b.stock || 0) - (a.stock || 0);

    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });
}

// ─── Calcular precio final con descuento ──────────────────────────────────────
function calcPrecioFinal(product) {
  const price = Number(product.price) || 0;
  const discount = Number(product.discount) || 0;
  return price - price * (discount / 100);
}

// ─── Formatear producto para la respuesta ─────────────────────────────────────
function formatProduct(product) {
  const precioFinal = calcPrecioFinal(product);
  return {
    _id: product._id,
    name: product.name,
    brand: product.brand || null,
    price: Number(product.price) || 0,
    precioFinal: parseFloat(precioFinal.toFixed(2)),
    discount: Number(product.discount) || 0,
    stock: Number(product.stock) || 0,
    category: product.category,
    image: product.image?.url || null,
    status: product.status,
  };
}

// ─── Construir filtro base (productos activos + rango de precio opcional) ─────
function buildBaseFilter(priceFilter) {
  const filtro = { status: true };
  if (priceFilter) {
    filtro.price = {};
    if (priceFilter.type === "maxPrice") filtro.price.$lte = priceFilter.value;
    if (priceFilter.type === "minPrice") filtro.price.$gte = priceFilter.value;
  }
  return filtro;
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

    const LIMIT = 8;
    const priceFilter = detectPriceFilter(queryTrimmed);
    const searchTerm = extractSearchTerm(queryTrimmed);
    const tokens = extractTokens(searchTerm);
    const baseFilter = buildBaseFilter(priceFilter);

    const explicitCategory = detectExplicitCategory(searchTerm);
    const problemCategory = detectProblemCategory(queryTrimmed);

    let productos = [];
    let responseCategory = null;
    let responseSearchTerm = searchTerm;

    // 1) Consulta explícita de categoría pura (ej. "plomería", "seguridad industrial")
    if (explicitCategory) {
      responseCategory = explicitCategory;
      responseSearchTerm = null;
      productos = await Product.find({ ...baseFilter, category: explicitCategory })
        .sort({ stock: -1, createdAt: -1 })
        .limit(LIMIT)
        .lean();
    }
    // 2) Consulta por nombre de producto (prioridad principal)
    else if (searchTerm) {
      const seenIds = new Set();
      const collect = (docs) => {
        for (const doc of docs) {
          const id = String(doc._id);
          if (!seenIds.has(id)) {
            seenIds.add(id);
            productos.push(doc);
          }
        }
      };

      // 2a) Coincidencia directa (exacta o parcial) en name
      const directNamePattern = buildAccentInsensitivePattern(searchTerm);
      const directNameMatches = await Product.find({
        ...baseFilter,
        name: { $regex: directNamePattern, $options: "i" },
      })
        .limit(40)
        .lean();
      collect(directNameMatches);

      // 2b) Si no hay suficientes resultados, buscar variantes singular/plural y multipalabra (AND) en name
      if (productos.length < LIMIT && tokens.length > 0) {
        const tokenNameConditions = tokens.map((token) => {
          const variantPatterns = getWordVariants(token).map((v) =>
            buildAccentInsensitivePattern(v)
          );
          return {
            name: { $regex: variantPatterns.join("|"), $options: "i" },
          };
        });

        const tokenNameMatches = await Product.find({
          ...baseFilter,
          $and: tokenNameConditions,
        })
          .limit(40)
          .lean();
        collect(tokenNameMatches);
      }

      // 2c) Si no hubo ninguna coincidencia en name, buscar primero en name+brand y luego en description
      if (productos.length === 0 && tokens.length > 0) {
        const nameBrandConditions = tokens.map((token) => {
          const pattern = getWordVariants(token)
            .map((v) => buildAccentInsensitivePattern(v))
            .join("|");
          return {
            $or: [
              { name: { $regex: pattern, $options: "i" } },
              { brand: { $regex: pattern, $options: "i" } },
            ],
          };
        });

        const nameBrandMatches = await Product.find({
          ...baseFilter,
          $and: nameBrandConditions,
        })
          .limit(30)
          .lean();
        collect(nameBrandMatches);

        if (productos.length === 0) {
          const crossFieldConditions = tokens.map((token) => {
            const pattern = getWordVariants(token)
              .map((v) => buildAccentInsensitivePattern(v))
              .join("|");
            return {
              $or: [
                { name: { $regex: pattern, $options: "i" } },
                { brand: { $regex: pattern, $options: "i" } },
                { description: { $regex: pattern, $options: "i" } },
              ],
            };
          });

          const crossMatches = await Product.find({
            ...baseFilter,
            $and: crossFieldConditions,
          })
            .limit(30)
            .lean();
          collect(crossMatches);
        }
      }

      // 2d) Ordenar resultados por relevancia del nombre, luego disponibilidad y fecha
      if (productos.length > 0) {
        productos = sortByRelevance(productos, searchTerm, tokens).slice(0, LIMIT);
      }
      // 2e) Categoría solo como criterio complementario para problemas/proyectos o el nombre exacto de una categoría ("pintura")
      else {
        const categoryFallback =
          problemCategory ||
          Object.keys(CATEGORY_ALIASES).find(
            (cat) => normalize(cat) === normalize(searchTerm)
          ) ||
          null;

        if (categoryFallback) {
          responseCategory = categoryFallback;
          responseSearchTerm = problemCategory ? searchTerm : null;
          productos = await Product.find({ ...baseFilter, category: categoryFallback })
            .sort({ stock: -1, createdAt: -1 })
            .limit(LIMIT)
            .lean();
        }
      }
    }
    // 3) Solo filtro de precio sin término específico (ej. "productos menos de 20")
    else if (priceFilter) {
      const cat = detectCategory(queryTrimmed);
      if (cat && detectExplicitCategory(cat)) {
        baseFilter.category = cat;
        responseCategory = cat;
      }
      productos = await Product.find(baseFilter)
        .sort({ stock: -1, price: 1, createdAt: -1 })
        .limit(LIMIT)
        .lean();
    }

    const productosFormateados = productos.map(formatProduct);

    return res.status(200).json({
      total: productosFormateados.length,
      categoryDetected: responseCategory,
      searchTerm: responseSearchTerm,
      priceFilter: priceFilter || null,
      products: productosFormateados,
    });

  } catch (error) {
    console.error("Error en buscarProductosChatbot:", error);
    return res.status(500).json({ msg: "Error interno del servidor al procesar la búsqueda." });
  }
};

// ─── CONTROLADOR: obtenerRecomendacionesChatbot ───────────────────────────────
export const obtenerRecomendacionesChatbot = async (req, res) => {
  try {
    const rawLimit = parseInt(req.query.limit, 10);
    const limit = Number.isNaN(rawLimit) ? 6 : Math.min(Math.max(rawLimit, 1), 8);
    const { category } = req.query;

    const matchBase = { status: true };
    if (category) {
      const categoriasValidas = Object.keys(CATEGORY_ALIASES);
      if (!categoriasValidas.includes(category)) {
        return res.status(400).json({ msg: "Categoría no válida." });
      }
      matchBase.category = category;
    }

    // Priorizar productos reales con stock disponible de forma aleatoria
    let productos = await Product.aggregate([
      { $match: { ...matchBase, stock: { $gt: 0 } } },
      { $sample: { size: limit } },
    ]);

    // Si hay menos productos con stock que el límite, completar con otros activos
    if (productos.length < limit) {
      const excludedIds = productos.map((p) => p._id);
      const extras = await Product.aggregate([
        {
          $match: {
            ...matchBase,
            _id: { $nin: excludedIds },
          },
        },
        { $sample: { size: limit - productos.length } },
      ]);
      productos = [...productos, ...extras];
    }

    const productosFormateados = productos.map(formatProduct);

    return res.status(200).json({
      total: productosFormateados.length,
      category: category || null,
      products: productosFormateados,
    });
  } catch (error) {
    console.error("Error en obtenerRecomendacionesChatbot:", error);
    return res.status(500).json({ msg: "Error interno del servidor al obtener recomendaciones." });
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
