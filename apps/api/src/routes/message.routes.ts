import { Router, Response, Request } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';
import { prisma } from '../config/prisma';
import { z } from 'zod';

const router = Router();

const messageSchema = z.object({
  receiverId: z.string().uuid(),
  content: z.string().min(1).max(2000),
});

// GET /api/messages/conversations — get all unique conversation partners
router.get('/conversations', authenticate, async (req: AuthRequest, res: Response) => {
  const userId = req.user!.id;
  const messages = await prisma.message.findMany({
    where: { OR: [{ senderId: userId }, { receiverId: userId }] },
    include: {
      sender: { select: { id: true, name: true, profilePhoto: true } },
      receiver: { select: { id: true, name: true, profilePhoto: true } },
    },
    orderBy: { sentAt: 'desc' },
  });

  // Deduplicate by conversation partner
  const seen = new Set<string>();
  const conversations = messages.reduce((acc: any[], msg) => {
    const partner = msg.senderId === userId ? msg.receiver : msg.sender;
    if (!seen.has(partner.id)) {
      seen.add(partner.id);
      acc.push({ partner, lastMessage: msg });
    }
    return acc;
  }, []);

  res.json({ success: true, data: conversations });
});

// GET /api/messages/:userId — get conversation thread
router.get('/:userId', authenticate, async (req: AuthRequest, res: Response) => {
  const myId = req.user!.id;
  const partnerId = req.params.userId;

  const messages = await prisma.message.findMany({
    where: {
      OR: [
        { senderId: myId, receiverId: partnerId },
        { senderId: partnerId, receiverId: myId },
      ],
    },
    orderBy: { sentAt: 'asc' },
  });

  // Mark received as read
  await prisma.message.updateMany({
    where: { senderId: partnerId, receiverId: myId, read: false },
    data: { read: true },
  });

  res.json({ success: true, data: messages });
});

// POST /api/messages — send message
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  const data = messageSchema.parse(req.body);
  const message = await prisma.message.create({
    data: { senderId: req.user!.id, receiverId: data.receiverId, content: data.content },
    include: {
      sender: { select: { id: true, name: true, profilePhoto: true } },
    },
  });
  res.status(201).json({ success: true, data: message });
});

export default router;
