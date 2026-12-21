import { Router } from "express";
import {
  buscarProductosChatbot,
  obtenerCategoriasChatbot,
  obtenerProductosPorCategoria,
  obtenerRecomendacionesChatbot,
} from "../controllers/chatbot_controller.js";

const router = Router();

// Rutas públicas del chatbot (sin autenticación requerida)
// POST /api/chatbot/buscar  → Búsqueda inteligente por texto libre
router.post("/chatbot/buscar", buscarProductosChatbot);

// GET /api/chatbot/recomendaciones → Productos reales recomendados desde MongoDB
router.get("/chatbot/recomendaciones", obtenerRecomendacionesChatbot);

// GET /api/chatbot/categorias → Listar categorías disponibles con productos activos
router.get("/chatbot/categorias", obtenerCategoriasChatbot);

// GET /api/chatbot/categoria/:category → Productos de una categoría específica
router.get("/chatbot/categoria/:category", obtenerProductosPorCategoria);

export default router;
