import { Router, Response } from 'express';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';
import { prisma } from '../config/prisma';
import { cloudinary } from '../config/cloudinary';
import { z } from 'zod';
import { RoomStatus } from '@prisma/client';

const router = Router();

const roomSchema = z.object({
  propertyId: z.string().uuid(),
  roomNumber: z.string().min(1),
  type: z.string().min(1),
  price: z.number().positive(),
  amenities: z.array(z.string()).optional().default([]),
});

// GET /api/rooms?propertyId=&status=
router.get('/', async (req, res: Response) => {
  const { propertyId, status } = req.query;
  const rooms = await prisma.room.findMany({
    where: {
      ...(propertyId ? { propertyId: String(propertyId) } : {}),
      ...(status ? { status: status as RoomStatus } : {}),
    },
    orderBy: { roomNumber: 'asc' },
  });
  res.json({ success: true, data: rooms });
});

// GET /api/rooms/:id
router.get('/:id', async (req, res: Response) => {
  const room = await prisma.room.findUnique({ where: { id: req.params.id } });
  if (!room) { res.status(404).json({ success: false, error: 'Room not found' }); return; }
  res.json({ success: true, data: room });
});

// POST /api/rooms — owner/admin
router.post('/', authenticate, authorize('OWNER', 'ADMIN'), async (_req, res: Response) => {
  const data = roomSchema.parse(_req.body);
  const room = await prisma.room.create({ data: { ...data, photos: [] } });
  res.status(201).json({ success: true, data: room });
});

// PATCH /api/rooms/:id
router.patch('/:id', authenticate, authorize('OWNER', 'ADMIN'), async (req, res: Response) => {
  const data = roomSchema.partial().parse(req.body);
  const room = await prisma.room.update({ where: { id: req.params.id }, data });
  res.json({ success: true, data: room });
});

// DELETE /api/rooms/:id
router.delete('/:id', authenticate, authorize('OWNER', 'ADMIN'), async (req, res: Response) => {
  await prisma.room.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Room deleted' });
});

// POST /api/rooms/:id/photos
router.post('/:id/photos', authenticate, authorize('OWNER', 'ADMIN'), upload.array('photos', 10), async (req: AuthRequest, res: Response): Promise<void> => {
  const files = req.files as Express.Multer.File[];
  if (!files?.length) { res.status(400).json({ success: false, error: 'No files' }); return; }

  const urls: string[] = [];
  for (const file of files) {
    const b64 = Buffer.from(file.buffer).toString('base64');
    const result = await cloudinary.uploader.upload(`data:${file.mimetype};base64,${b64}`, { folder: 'hbms/rooms' });
    urls.push(result.secure_url);
  }
  const room = await prisma.room.update({ where: { id: req.params.id }, data: { photos: { push: urls } } });
  res.json({ success: true, data: room });
});

export default router;
