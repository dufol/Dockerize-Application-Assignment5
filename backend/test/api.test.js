
const request = require('supertest');
const app = require('../server');
const db = require('../database');

describe('Recipe API Tests', () => {
  let sampleRecipeId;

  beforeEach(async () => {
    // Clear test database before each test
    await new Promise((resolve, reject) => {
      db.run('DELETE FROM recipes', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    // Create sample recipe for testing
    const response = await request(app)
      .post('/api/recipes')
      .send({
        name: 'Sample Recipe',
        ingredients: 'Sample ingredients',
        instructions: 'Sample instructions',
        cookTime: '25 minutes'
      })
      .expect(201);

    sampleRecipeId = response.body.id;
  });

  afterAll(async () => {
    // Close the test database
    await new Promise((resolve, reject) => {
      db.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  });

  describe('GET /api/recipes', () => {
    test('should return all recipes', async () => {
      const response = await request(app)
        .get('/api/recipes')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    test('should return recipes with correct structure', async () => {
      const response = await request(app)
        .get('/api/recipes')
        .expect(200);

      const recipe = response.body[0];
      expect(recipe).toHaveProperty('id');
      expect(recipe).toHaveProperty('name');
      expect(recipe).toHaveProperty('ingredients');
      expect(recipe).toHaveProperty('instructions');
      expect(recipe).toHaveProperty('cookTime');
    });
  });

  describe('POST /api/recipes', () => {
    test('should create a new recipe', async () => {
      const newRecipe = {
        name: 'Test Recipe',
        ingredients: 'Test ingredient 1\nTest ingredient 2',
        instructions: 'Test instructions',
        cookTime: '30 minutes'
      };

      const response = await request(app)
        .post('/api/recipes')
        .send(newRecipe)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe(newRecipe.name);
      expect(response.body.ingredients).toBe(newRecipe.ingredients);
      expect(response.body.instructions).toBe(newRecipe.instructions);
      expect(response.body.cookTime).toBe(newRecipe.cookTime);
    });

    test('should return 400 for invalid recipe data', async () => {
      const invalidRecipe = {
        name: '',
        ingredients: '',
        instructions: '',
        cookTime: ''
      };

      await request(app)
        .post('/api/recipes')
        .send(invalidRecipe)
        .expect(400);
    });
  });

  describe('GET /api/recipes/:id', () => {
    test('should return a specific recipe', async () => {
      const response = await request(app)
        .get(`/api/recipes/${sampleRecipeId}`)
        .expect(200);

      expect(response.body).toHaveProperty('id', sampleRecipeId);
      expect(response.body).toHaveProperty('name');
    });

    test('should return 404 for non-existent recipe', async () => {
      await request(app)
        .get('/api/recipes/999')
        .expect(404);
    });
  });

  describe('DELETE /api/recipes/:id', () => {
    test('should delete an existing recipe', async () => {
      const newRecipe = {
        name: 'Recipe to Delete',
        ingredients: 'Ingredient 1',
        instructions: 'Instructions',
        cookTime: '20 minutes'
      };

      const createResponse = await request(app)
        .post('/api/recipes')
        .send(newRecipe)
        .expect(201);

      const recipeId = createResponse.body.id;

      await request(app)
        .delete(`/api/recipes/${recipeId}`)
        .expect(200);

      await request(app)
        .get(`/api/recipes/${recipeId}`)
        .expect(404);
    });

    test('should return 404 for deleting non-existent recipe', async () => {
      await request(app)
        .delete('/api/recipes/999')
        .expect(404);
    });
  });

  describe('GET /api/health', () => {
    test('should return health status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'unhealthy');
      expect(response.body).toHaveProperty('timestamp');
    });
  });
});
