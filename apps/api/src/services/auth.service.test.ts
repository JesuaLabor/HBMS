import { authService, generateTokens } from './auth.service';
import { prisma } from '../config/prisma';
import bcrypt from 'bcryptjs';
import { mockDeep, mockReset } from 'jest-mock-extended';
import { Role } from '@prisma/client';

jest.mock('../config/prisma', () => ({
  prisma: mockDeep<any>(),
}));

const prismaMock = prisma as any;

describe('AuthService', () => {
  beforeEach(() => {
    mockReset(prismaMock);
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        name: 'Test',
        email: 'test@hbms.ph',
        password: 'password123',
      };

      prismaMock.user.findUnique.mockResolvedValue(null);
      prismaMock.user.create.mockResolvedValue({
        id: '123',
        name: userData.name,
        email: userData.email,
        role: Role.TENANT,
        profilePhoto: null,
        createdAt: new Date(),
      });

      const result = await authService.register(userData.name, userData.email, userData.password);

      expect(prismaMock.user.create).toHaveBeenCalled();
      expect(result.user.email).toBe(userData.email);
      expect(result.tokens).toHaveProperty('accessToken');
    });

    it('should throw error if email exists', async () => {
      prismaMock.user.findUnique.mockResolvedValue({ id: '1' });
      await expect(authService.register('a', 'test@hbms.ph', 'p')).rejects.toThrow('Email already in use');
    });
  });

  describe('login', () => {
    it('should login successfully with correct credentials', async () => {
      const pass = 'password123';
      const hash = await bcrypt.hash(pass, 12);
      
      prismaMock.user.findUnique.mockResolvedValue({
        id: '1',
        email: 'test@hbms.ph',
        passwordHash: hash,
        role: Role.OWNER,
      });

      const result = await authService.login('test@hbms.ph', pass);
      expect(result.user.id).toBe('1');
    });

    it('should fail with wrong password', async () => {
      prismaMock.user.findUnique.mockResolvedValue({
        passwordHash: await bcrypt.hash('real', 12),
      });
      await expect(authService.login('a', 'wrong')).rejects.toThrow('Invalid email or password');
    });
  });
});
