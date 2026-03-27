const request = require('supertest');

// ============================================
// CONFIGURACIÓN DE MOCKS
// ============================================

const mockPrisma = {
  movie: {
    findFirst: jest.fn(),
    update: jest.fn(),
  },
};

jest.mock('../lib/prisma', () => mockPrisma);

// Mock del middleware de autenticación (userId: 'user-123')
jest.mock('../middleware/authMiddleware', () => {
  return (req, res, next) => {
    req.user = { userId: 'user-123' };
    next();
  };
});

const app = require('../server');
const prisma = require('../lib/prisma');

// ============================================
// SUITE DE TESTS: RATING DE PELÍCULAS
// ============================================
describe('PATCH /api/movies/:id/rating', () => {
  
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('debería actualizar el rating correctamente (Camino Feliz)', async () => {
    // ARRANGE
    const peliculaMock = { id: 'movie-1', title: 'Inception', ownerId: 'user-123', rating: 0 };
    const peliculaActualizada = { ...peliculaMock, rating: 4 };

    prisma.movie.findFirst.mockResolvedValue(peliculaMock);
    prisma.movie.update.mockResolvedValue(peliculaActualizada);

    // ACT
    const response = await request(app)
      .patch('/api/movies/movie-1/rating')
      .set('Authorization', 'Bearer fake-token')
      .send({ rating: 4 });

    // ASSERT
    expect(response.status).toBe(200);
    expect(response.body.rating).toBe(4);
    expect(prisma.movie.update).toHaveBeenCalledWith({
      where: { id: 'movie-1' },
      data: { rating: 4 }
    });
  });

  describe('Caminos Tristes (Validaciones)', () => {
    
    it('debería devolver 400 si el rating es mayor a 5', async () => {
      const response = await request(app)
        .patch('/api/movies/movie-1/rating')
        .send({ rating: 6 });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('número entre 0 y 5');
    });

    it('debería devolver 400 si el rating es negativo', async () => {
      const response = await request(app)
        .patch('/api/movies/movie-1/rating')
        .send({ rating: -1 });

      expect(response.status).toBe(400);
    });

    it('debería devolver 400 si el rating no es un número', async () => {
      const response = await request(app)
        .patch('/api/movies/movie-1/rating')
        .send({ rating: "cinco" });

      expect(response.status).toBe(400);
    });

    it('debería devolver 404 si la película no existe o no es del usuario', async () => {
      prisma.movie.findFirst.mockResolvedValue(null);

      const response = await request(app)
        .patch('/api/movies/movie-not-found/rating')
        .send({ rating: 3 });

      expect(response.status).toBe(404);
      expect(prisma.movie.findFirst).toHaveBeenCalledWith({
        where: { id: 'movie-not-found', ownerId: 'user-123' }
      });
    });
  });
});