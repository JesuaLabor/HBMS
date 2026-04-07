import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from './config/env';
import { prisma } from './config/prisma';
import { NotificationService } from './services/notification.service';

export const initSocket = (io: Server) => {
  // Auth middleware for socket connections
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('No token'));

    try {
      const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as { sub: string; role: string };
      socket.data.userId = payload.sub;
      socket.data.role = payload.role;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.data.userId as string;
    console.log(`🔌 Socket connected: ${userId}`);

    // Join personal room for direct messages
    socket.join(`user:${userId}`);

    // JOIN PROPERTY ROOMS based on context (owner case)
    socket.on('property:join', ({ propertyId }: { propertyId: string }) => {
      if (socket.data.role === 'OWNER' || socket.data.role === 'ADMIN') {
        socket.join(`property:${propertyId}`);
        console.log(`🏠 ${userId} joined Property Room: ${propertyId}`);
      }
    });

    socket.on('property:leave', ({ propertyId }: { propertyId: string }) => {
      socket.leave(`property:${propertyId}`);
    });

    // ── Send Message ──────────────────────────────────────────────────────────
    socket.on('message:send', async ({ receiverId, content }: { receiverId: string; content: string }) => {
      if (!content?.trim() || !receiverId) return;

      const message = await prisma.message.create({
        data: { senderId: userId, receiverId, content: content.trim() },
        include: { sender: { select: { id: true, name: true, profilePhoto: true } } },
      });

      // Emit to receiver's room
      io.to(`user:${receiverId}`).emit('message:received', message);
      // Confirm to sender
      socket.emit('message:sent', message);

      // Trigger Push Notification to receiver
      await NotificationService.sendToUser(
        receiverId,
        `New Message from ${message.sender.name}`,
        message.content,
        { type: 'MESSAGE', senderId: userId, messageId: message.id }
      );
    });

    // ── Typing Indicators ─────────────────────────────────────────────────────
    socket.on('typing:start', ({ receiverId }: { receiverId: string }) => {
      io.to(`user:${receiverId}`).emit('typing:start', { senderId: userId });
    });

    socket.on('typing:stop', ({ receiverId }: { receiverId: string }) => {
      io.to(`user:${receiverId}`).emit('typing:stop', { senderId: userId });
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${userId}`);
    });
  });
};
