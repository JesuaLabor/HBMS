import { Router, Request, Response } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';
import { prisma } from '../config/prisma';
import { cloudinary } from '../config/cloudinary';

const router = Router();

// GET /api/users — admin only
router.get('/', authenticate, authorize('ADMIN'), async (_req, res: Response) => {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, profilePhoto: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: users });
});

// GET /api/users/:id — admin or self
router.get('/:id', authenticate, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  if (req.user!.role !== 'ADMIN' && req.user!.id !== id) {
    res.status(403).json({ success: false, error: 'Forbidden' });
    return;
  }
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true, profilePhoto: true, createdAt: true },
  });
  if (!user) { res.status(404).json({ success: false, error: 'User not found' }); return; }
  res.json({ success: true, data: user });
});

// PATCH /api/users/:id/photo — upload profile photo
router.patch('/:id/photo', authenticate, upload.single('photo'), async (req: Request, res: Response): Promise<void> => {
  if (req.user!.id !== req.params.id && req.user!.role !== 'ADMIN') {
    res.status(403).json({ success: false, error: 'Forbidden' }); return;
  }
  if (!req.file) { res.status(400).json({ success: false, error: 'No file uploaded' }); return; }

  const b64 = Buffer.from(req.file.buffer).toString('base64');
  const dataUri = `data:${req.file.mimetype};base64,${b64}`;
  const result = await cloudinary.uploader.upload(dataUri, { folder: 'hbms/profiles' });

  const user = await prisma.user.update({
    where: { id: req.params.id },
    data: { profilePhoto: result.secure_url },
    select: { id: true, profilePhoto: true },
  });
  res.json({ success: true, data: user });
});

// PATCH /api/users/:id/fcm — update FCM token
router.patch('/:id/fcm', authenticate, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { fcmToken } = req.body;
  if (req.user!.id !== id && req.user!.role !== 'ADMIN') {
    res.status(403).json({ success: false, error: 'Forbidden' }); return;
  }
  const user = await prisma.user.update({
    where: { id },
    data: { fcmToken },
    select: { id: true, fcmToken: true },
  });
  res.json({ success: true, data: user });
});

// PATCH /api/users/:id/prefs — update notification preferences
router.patch('/:id/prefs', authenticate, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { notificationPrefs } = req.body;
  if (req.user!.id !== id && req.user!.role !== 'ADMIN') {
    res.status(403).json({ success: false, error: 'Forbidden' }); return;
  }
  const user = await prisma.user.update({
    where: { id },
    data: { notificationPrefs },
    select: { id: true, notificationPrefs: true },
  });
  res.json({ success: true, data: user });
});

export default router;
