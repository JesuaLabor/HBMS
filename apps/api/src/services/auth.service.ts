import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { createError } from '../middleware/errorHandler';
import { Role } from '@prisma/client';
import { OAuth2Client } from 'google-auth-library';

interface TokenPayload {
  sub: string;
  email: string;
  role: Role;
}

export const generateTokens = (payload: TokenPayload) => {
  const accessToken = jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  } as jwt.SignOptions);

  const refreshToken = jwt.sign({ sub: payload.sub }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  } as jwt.SignOptions);

  return { accessToken, refreshToken };
};

export const authService = {
  async register(name: string, email: string, password: string, role: Role = Role.TENANT) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw createError('Email already in use', 409);

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { name, email, passwordHash, role },
      select: { id: true, name: true, email: true, role: true, profilePhoto: true, createdAt: true },
    });

    const tokens = generateTokens({ sub: user.id, email: user.email, role: user.role });
    return { user, tokens };
  },

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) throw createError('Invalid email or password', 401);

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw createError('Invalid email or password', 401);

    const tokens = generateTokens({ sub: user.id, email: user.email, role: user.role });
    const { passwordHash: _, ...safeUser } = user;
    return { user: safeUser, tokens };
  },

  async refresh(refreshToken: string) {
    try {
      const payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as { sub: string };
      const user = await prisma.user.findUnique({ where: { id: payload.sub } });
      if (!user) throw createError('User not found', 401);

      const tokens = generateTokens({ sub: user.id, email: user.email, role: user.role });
      return tokens;
    } catch {
      throw createError('Invalid or expired refresh token', 401);
    }
  },

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true, profilePhoto: true, createdAt: true },
    });
    if (!user) throw createError('User not found', 404);
    return user;
  },

  async googleLogin(idToken: string) {
    const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);
    try {
      const ticket = await client.verifyIdToken({
        idToken,
        audience: env.GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      if (!payload || !payload.email) throw createError('Invalid token payload', 401);

      let user = await prisma.user.findUnique({ where: { email: payload.email } });

      if (!user) {
        user = await prisma.user.create({
          data: {
            name: payload.name || 'User',
            email: payload.email,
            role: Role.TENANT,
            profilePhoto: payload.picture,
          },
        });
      }

      const tokens = generateTokens({ sub: user.id, email: user.email, role: user.role });
      const { passwordHash: _, ...safeUser } = user;
      return { user: safeUser, tokens };
    } catch (error) {
      console.error('Google Auth Error:', error);
      throw createError('Google authentication failed', 401);
    }
  },
};
