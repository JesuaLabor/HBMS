import { Router, Response, Request } from 'express';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';
import { prisma } from '../config/prisma';
import { cloudinary } from '../config/cloudinary';
import { z } from 'zod';
import { MaintenanceStatus } from '@prisma/client';
import { NotificationService } from '../services/notification.service';

const router = Router();

const requestSchema = z.object({
  roomId: z.string().uuid(),
  title: z.string().min(3),
  description: z.string().min(10),
});

// GET /api/maintenance — owner/admin sees all; tenant sees own
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const isOwner = ['OWNER', 'ADMIN', 'STAFF'].includes(req.user!.role);

  if (isOwner) {
    const { status } = req.query;
    const requests = await prisma.maintenanceRequest.findMany({
      where: status ? { status: status as MaintenanceStatus } : {},
      include: { tenant: { include: { user: { select: { name: true } } } }, room: { select: { roomNumber: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: requests });
  } else {
    const tenant = await prisma.tenant.findUnique({ where: { userId: req.user!.id } });
    if (!tenant) { res.status(404).json({ success: false, error: 'No lease found' }); return; }
    const requests = await prisma.maintenanceRequest.findMany({
      where: { tenantId: tenant.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: requests });
  }
});

// POST /api/maintenance — tenant submits request
router.post('/', authenticate, authorize('TENANT'), upload.array('photos', 5), async (req: AuthRequest, res: Response): Promise<void> => {
  const tenant = await prisma.tenant.findUnique({ where: { userId: req.user!.id } });
  if (!tenant) { res.status(400).json({ success: false, error: 'No active lease' }); return; }

  const data = requestSchema.parse(req.body);
  const files = req.files as Express.Multer.File[];
  const photoUrls: string[] = [];

  for (const file of files ?? []) {
    const b64 = Buffer.from(file.buffer).toString('base64');
    const result = await cloudinary.uploader.upload(`data:${file.mimetype};base64,${b64}`, { folder: 'hbms/maintenance' });
    photoUrls.push(result.secure_url);
  }

  const request = await prisma.maintenanceRequest.create({
    data: { tenantId: tenant.id, roomId: data.roomId, title: data.title, description: data.description, photos: photoUrls },
    include: { tenant: { include: { user: { select: { name: true } } } }, room: { select: { id: true, roomNumber: true, propertyId: true } } },
  });

  // Real-time Emit to Owner dashboard (property room)
  req.app.get('io')?.to(`property:${request.room.propertyId}`).emit('maintenance:new', request);

  res.status(201).json({ success: true, data: request });
});

// PATCH /api/maintenance/:id — owner updates status
router.patch('/:id', authenticate, authorize('OWNER', 'ADMIN', 'STAFF'), async (req: Request, res: Response) => {
  const updateSchema = z.object({
    status: z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED']).optional(),
    assignedTo: z.string().optional(),
    resolutionNote: z.string().optional(),
    cost: z.number().optional(),
  });
  const data = updateSchema.parse(req.body);
  const updated = await prisma.maintenanceRequest.update({ 
    where: { id: req.params.id }, 
    data,
    include: { 
      tenant: { select: { userId: true, user: { select: { name: true } } } },
      room: { select: { id: true, roomNumber: true, propertyId: true } }
    }
  });

  // Real-time Emit to Owner dashboard (property room)
  req.app.get('io')?.to(`property:${updated.room.propertyId}`).emit('maintenance:update', updated);

  if (data.status) {
    await NotificationService.sendToUser(
      updated.tenant.userId,
      `Maintenance Update: ${updated.title}`,
      `Status changed to ${data.status}. ${data.resolutionNote || ''}`,
      { type: 'MAINTENANCE', id: updated.id, status: data.status }
    );
  }

  res.json({ success: true, data: updated });
});

export default router;
