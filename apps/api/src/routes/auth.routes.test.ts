import request from 'supertest';
import { app } from '../index';
import { prisma } from '../config/prisma';
import { mockDeep, mockReset } from 'jest-mock-extended';
import bcrypt from 'bcryptjs';

// Setup mock for express app and prisma
jest.mock('../config/prisma', () => ({
  prisma: mockDeep<any>(),
}));

const prismaMock = prisma as any;

describe('Auth Routes Integration', () => {
  beforeEach(() => {
    mockReset(prismaMock);
  });

  describe('POST /api/auth/register', () => {
    it('should return 201 and created user', async () => {
      const payload = {
        name: 'Integration Test',
        email: 'integration@test.com',
        password: 'password123',
        role: 'TENANT'
      };

      prismaMock.user.findUnique.mockResolvedValue(null);
      prismaMock.user.create.mockResolvedValue({
        id: '1',
        name: payload.name,
        email: payload.email,
        role: payload.role,
        createdAt: new Date()
      });

      const response = await request(app)
        .post('/api/auth/register')
        .send(payload);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(payload.email);
    });

    it('should return 400 for invalid email', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Short', email: 'not-an-email', password: '123' });

      expect(response.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    it('should return 200 and tokens upon valid login', async () => {
      const password = 'password123';
      const passwordHash = await bcrypt.hash(password, 6);
      
      prismaMock.user.findUnique.mockResolvedValue({
        id: '1',
        email: 'integration@test.com',
        passwordHash,
        role: 'OWNER'
      });

      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'integration@test.com', password });

      expect(response.status).toBe(200);
      expect(response.body.data.tokens).toHaveProperty('accessToken');
    });

    it('should return 401 for wrong password', async () => {
       prismaMock.user.findUnique.mockResolvedValue({
        passwordHash: await bcrypt.hash('secret', 6),
      });

      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'integration@test.com', password: 'wrong-password' });

      expect(response.status).toBe(401);
    });
  });
});
