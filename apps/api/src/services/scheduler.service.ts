import cron from 'node-cron';
import { PrismaClient } from '@prisma/client';
import { NotificationService } from './notification.service';

const prisma = new PrismaClient();

export const initScheduler = () => {
  // Every day at 8:00 AM
  cron.schedule('0 8 * * *', async () => {
    console.log('Running daily payment reminders scheduler...');
    
    // 1. Remind for due in 3 days
    const in3Days = new Date();
    in3Days.setDate(in3Days.getDate() + 3);
    in3Days.setHours(0,0,0,0);

    const pending = await prisma.payment.findMany({
      where: {
        status: 'PENDING',
        dueDate: {
          gte: in3Days,
          lt: new Date(in3Days.getTime() + 24 * 60 * 60 * 1000),
        },
      },
      include: {
        tenant: { include: { user: true } },
      },
    });

    for (const p of pending) {
      await NotificationService.sendToUser(
        p.tenant.userId,
        'Payment Reminder 📅',
        `Your rent of ₱${p.amount.toLocaleString()} is due in 3 days.`,
        { type: 'PAYMENT_REMINDER', paymentId: p.id }
      );
    }

    // 2. Mark overdue
    const now = new Date();
    const overdue = await prisma.payment.updateMany({
      where: {
        status: 'PENDING',
        dueDate: { lt: now },
      },
      data: { status: 'OVERDUE' },
    });

    if (overdue.count > 0) {
      console.log(`Marked ${overdue.count} payments as overdue.`);
    }

    // 3. Notify overdue
    const overduePayments = await prisma.payment.findMany({
      where: { status: 'OVERDUE', updatedAt: { gte: new Date(Date.now() - 3600 * 1000) } }, // Just updated
      include: { tenant: { include: { user: true } } },
    });

    for (const p of overduePayments) {
      await NotificationService.sendToUser(
        p.tenant.userId,
        'Overdue Payment ⚠️',
        `Your rent of ₱${p.amount.toLocaleString()} is now past due! Please settle it as soon as possible.`,
        { type: 'PAYMENT_OVERDUE', paymentId: p.id }
      );
    }
  });

  console.log('Payment scheduler initialized (daily at 8:00 AM)');
};
