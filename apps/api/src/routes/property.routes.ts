import { Router, Response } from 'express';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';
import { prisma } from '../config/prisma';
import { cloudinary } from '../config/cloudinary';
import { z } from 'zod';

const router = Router();

const propertySchema = z.object({
  name: z.string().min(2),
  address: z.string().min(5),
  description: z.string().optional(),
});

// GET /api/properties — public (room browsing)
router.get('/', async (_req, res: Response) => {
  const properties = await prisma.property.findMany({
    include: { owner: { select: { id: true, name: true, profilePhoto: true } }, _count: { select: { rooms: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: properties });
});

// GET /api/properties/:id
router.get('/:id', async (req, res: Response) => {
  const property = await prisma.property.findUnique({
    where: { id: req.params.id },
    include: { rooms: true, announcements: { orderBy: { createdAt: 'desc' }, take: 5 } },
  });
  if (!property) { res.status(404).json({ success: false, error: 'Property not found' }); return; }
  res.json({ success: true, data: property });
});

// POST /api/properties — owner only
router.post('/', authenticate, authorize('OWNER', 'ADMIN'), async (req: AuthRequest, res: Response) => {
  const data = propertySchema.parse(req.body);
  const property = await prisma.property.create({
    data: { ...data, ownerId: req.user!.id },
  });
  res.status(201).json({ success: true, data: property });
});

// PATCH /api/properties/:id
router.patch('/:id', authenticate, authorize('OWNER', 'ADMIN'), async (req: AuthRequest, res: Response): Promise<void> => {
  const existing = await prisma.property.findUnique({ where: { id: req.params.id } });
  if (!existing) { res.status(404).json({ success: false, error: 'Not found' }); return; }
  if (existing.ownerId !== req.user!.id && req.user!.role !== 'ADMIN') {
    res.status(403).json({ success: false, error: 'Forbidden' }); return;
  }
  const data = propertySchema.partial().parse(req.body);
  const property = await prisma.property.update({ where: { id: req.params.id }, data });
  res.json({ success: true, data: property });
});

// DELETE /api/properties/:id
router.delete('/:id', authenticate, authorize('OWNER', 'ADMIN'), async (req: AuthRequest, res: Response): Promise<void> => {
  const existing = await prisma.property.findUnique({ where: { id: req.params.id } });
  if (!existing) { res.status(404).json({ success: false, error: 'Not found' }); return; }
  if (existing.ownerId !== req.user!.id && req.user!.role !== 'ADMIN') {
    res.status(403).json({ success: false, error: 'Forbidden' }); return;
  }
  await prisma.property.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Property deleted' });
});

// POST /api/properties/:id/photos — upload photos
router.post('/:id/photos', authenticate, authorize('OWNER', 'ADMIN'), upload.array('photos', 10), async (req: AuthRequest, res: Response): Promise<void> => {
  const files = req.files as Express.Multer.File[];
  if (!files?.length) { res.status(400).json({ success: false, error: 'No files uploaded' }); return; }

  const urls: string[] = [];
  for (const file of files) {
    const b64 = Buffer.from(file.buffer).toString('base64');
    const uri = `data:${file.mimetype};base64,${b64}`;
    const result = await cloudinary.uploader.upload(uri, { folder: 'hbms/properties' });
    urls.push(result.secure_url);
  }

  const property = await prisma.property.update({
    where: { id: req.params.id },
    data: { photos: { push: urls } },
  });
  res.json({ success: true, data: property });
});

export default router;
