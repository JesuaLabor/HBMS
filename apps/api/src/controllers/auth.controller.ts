import { Request, Response } from 'express';
import { z } from 'zod';
import { authService } from '../services/auth.service';
import { AuthRequest } from '../middleware/auth.middleware';
import { Role } from '@prisma/client';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['OWNER', 'TENANT']).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, 'Password is required'),
});

export const authController = {
  async register(req: Request, res: Response): Promise<void> {
    const data = registerSchema.parse(req.body);
    const result = await authService.register(
      data.name,
      data.email,
      data.password,
      (data.role as Role) ?? Role.TENANT
    );
    res.status(201).json({ success: true, data: result });
  },

  async login(req: Request, res: Response): Promise<void> {
    const data = loginSchema.parse(req.body);
    const result = await authService.login(data.email, data.password);
    res.json({ success: true, data: result });
  },

  async refresh(req: Request, res: Response): Promise<void> {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      res.status(400).json({ success: false, error: 'Refresh token required' });
      return;
    }
    const tokens = await authService.refresh(refreshToken);
    res.json({ success: true, data: tokens });
  },

  async logout(_req: Request, res: Response): Promise<void> {
    // Stateless JWT — client discards the token
    // In V2: add token to a Redis blacklist
    res.json({ success: true, message: 'Logged out successfully' });
  },

  async me(req: AuthRequest, res: Response): Promise<void> {
    const user = await authService.getMe(req.user!.id);
    res.json({ success: true, data: user });
  },

  async googleLogin(req: Request, res: Response): Promise<void> {
    const { idToken } = req.body;
    if (!idToken) { res.status(400).json({ success: false, error: 'idToken required' }); return; }
    const result = await authService.googleLogin(idToken);
    res.json({ success: true, data: result });
  },
};
