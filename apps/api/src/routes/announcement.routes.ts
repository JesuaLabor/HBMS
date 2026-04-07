import { Router, Response, Request } from 'express';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.middleware';
import { prisma } from '../config/prisma';
import { z } from 'zod';
import { NotificationService } from '../services/notification.service';

const router = Router();

const announcementSchema = z.object({
  propertyId: z.string().uuid(),
  title: z.string().min(3),
  body: z.string().min(5),
});

// GET /api/announcements?propertyId=
router.get('/', authenticate, async (req, res: Response) => {
  const { propertyId } = req.query;
  const announcements = await prisma.announcement.findMany({
    where: propertyId ? { propertyId: String(propertyId) } : {},
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: announcements });
});

// POST /api/announcements
router.post('/', authenticate, authorize('OWNER', 'ADMIN'), async (req: Request, res: Response) => {
  const data = announcementSchema.parse(req.body);
  const announcement = await prisma.announcement.create({ data });
  
  // Broadcast push notification
  await NotificationService.broadcastAnnouncement(
    data.propertyId,
    `New Announcement: ${data.title}`,
    data.body
  );

  res.status(201).json({ success: true, data: announcement });
});

// DELETE /api/announcements/:id
router.delete('/:id', authenticate, authorize('OWNER', 'ADMIN'), async (req, res: Response) => {
  await prisma.announcement.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Announcement deleted' });
});

export default router;
