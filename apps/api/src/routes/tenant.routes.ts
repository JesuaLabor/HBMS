import { Router, Response } from 'express';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.middleware';
import { prisma } from '../config/prisma';
import { z } from 'zod';

const router = Router();

const tenantSchema = z.object({
  userId: z.string().uuid(),
  roomId: z.string().uuid(),
  leaseStart: z.string().datetime(),
  leaseEnd: z.string().datetime(),
});

// GET /api/tenants — owner/admin
router.get('/', authenticate, authorize('OWNER', 'ADMIN', 'STAFF'), async (_req, res: Response) => {
  const tenants = await prisma.tenant.findMany({
    include: {
      user: { select: { id: true, name: true, email: true, profilePhoto: true } },
      room: { select: { id: true, roomNumber: true, type: true, price: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: tenants });
});

// GET /api/tenants/me — tenant gets own lease
router.get('/me', authenticate, authorize('TENANT'), async (req: AuthRequest, res: Response): Promise<void> => {
  const tenant = await prisma.tenant.findUnique({
    where: { userId: req.user!.id },
    include: {
      room: true,
      payments: { orderBy: { dueDate: 'desc' }, take: 10 },
    },
  });
  if (!tenant) { res.status(404).json({ success: false, error: 'No active lease found' }); return; }
  res.json({ success: true, data: tenant });
});

// GET /api/tenants/:id
router.get('/:id', authenticate, authorize('OWNER', 'ADMIN', 'STAFF'), async (req, res: Response): Promise<void> => {
  const tenant = await prisma.tenant.findUnique({
    where: { id: req.params.id },
    include: {
      user: { select: { id: true, name: true, email: true, profilePhoto: true } },
      room: true,
      payments: { orderBy: { dueDate: 'desc' } },
      maintenanceRequests: { orderBy: { createdAt: 'desc' } },
    },
  });
  if (!tenant) { res.status(404).json({ success: false, error: 'Tenant not found' }); return; }
  res.json({ success: true, data: tenant });
});

// POST /api/tenants — create lease (owner/admin)
router.post('/', authenticate, authorize('OWNER', 'ADMIN'), async (req, res: Response) => {
  const data = tenantSchema.parse(req.body);

  // Mark room as occupied
  await prisma.room.update({ where: { id: data.roomId }, data: { status: 'OCCUPIED' } });

  const tenant = await prisma.tenant.create({
    data: {
      userId: data.userId,
      roomId: data.roomId,
      leaseStart: new Date(data.leaseStart),
      leaseEnd: new Date(data.leaseEnd),
      status: 'ACTIVE',
    },
    include: {
      user: { select: { id: true, name: true, email: true } },
      room: { select: { id: true, roomNumber: true, price: true } },
    },
  });
  res.status(201).json({ success: true, data: tenant });
});

// PATCH /api/tenants/:id/moveout — end lease
router.patch('/:id/moveout', authenticate, authorize('OWNER', 'ADMIN'), async (req, res: Response): Promise<void> => {
  const tenant = await prisma.tenant.findUnique({ where: { id: req.params.id } });
  if (!tenant) { res.status(404).json({ success: false, error: 'Tenant not found' }); return; }

  await prisma.$transaction([
    prisma.tenant.update({ where: { id: req.params.id }, data: { status: 'ENDED' } }),
    prisma.room.update({ where: { id: tenant.roomId }, data: { status: 'AVAILABLE' } }),
  ]);
  res.json({ success: true, message: 'Move-out recorded, room marked as available' });
});

export default router;
