const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  getAllMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
  updateRating,
} = require('../controllers/movieController');

const router = express.Router();

// TODAS las rutas de películas están protegidas
// El middleware de autenticación se ejecuta ANTES de cualquier controlador
router.use(authMiddleware);

// Rutas CRUD protegidas:
router.get('/', getAllMovies);      // GET /api/movies - Listar mis películas
router.get('/:id', getMovieById);   // GET /api/movies/:id - Ver una película
router.post('/', createMovie);      // POST /api/movies - Crear película
router.put('/:id', updateMovie);    // PUT /api/movies/:id - Actualizar película
router.delete('/:id', deleteMovie); // DELETE /api/movies/:id - Eliminar película

// Nueva funcionalidad de Rating
router.patch('/:id/rating', updateRating);

module.exports = router;
