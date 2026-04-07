import * as admin from 'firebase-admin';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Note: You need a service account JSON file from Firebase Console
// For now, we use environment variables or a placeholder path
if (!admin.apps.length) {
  try {
    const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT 
      ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
      : undefined;

    if (serviceAccount) {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    } else {
      console.warn('Firebase Service Account not provided. FCM will not send actual notifications.');
    }
  } catch (e) {
    console.error('Failed to initialize Firebase:', e);
  }
}

export class NotificationService {
  static async sendToUser(userId: string, title: string, body: string, data?: any) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { fcmToken: true },
    });

    if (!user?.fcmToken) {
      console.log(`User ${userId} has no FCM token. Skipping notification.`);
      return;
    }

    try {
      const message = {
        notification: { title, body },
        data: data || {},
        token: user.fcmToken,
      };

      const response = await admin.messaging().send(message);
      console.log(`Successfully sent message to user ${userId}:`, response);
      return response;
    } catch (error) {
      console.error(`Error sending message to user ${userId}:`, error);
      // Optional: Remove token if it's invalid
      if ((error as any).code === 'messaging/registration-token-not-registered') {
        await prisma.user.update({
          where: { id: userId },
          data: { fcmToken: null },
        });
      }
    }
  }

  static async sendToTopic(topic: string, title: string, body: string, data?: any) {
    try {
      const message = {
        notification: { title, body },
        data: data || {},
        topic,
      };

      const response = await admin.messaging().send(message);
      console.log(`Successfully sent message to topic ${topic}:`, response);
      return response;
    } catch (error) {
      console.error(`Error sending message to topic ${topic}:`, error);
    }
  }

  static async broadcastAnnouncement(propertyId: string, title: string, body: string) {
    // Topic format: property_{id}
    return this.sendToTopic(`property_${propertyId}`, title, body, { type: 'ANNOUNCEMENT', propertyId });
  }
}
