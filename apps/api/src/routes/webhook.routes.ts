import { Router, Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import crypto from 'crypto';
import { ReceiptService } from '../services/receipt.service';

const router = Router();

// POST /api/webhooks/paymongo
router.post('/paymongo', async (req: Request, res: Response): Promise<void> => {
  // Verify webhook signature
  const signature = req.headers['paymongo-signature'] as string;
  const rawBody = req.body as Buffer;

  if (env.PAYMONGO_WEBHOOK_SECRET && signature) {
    const [, timestamp, v1] = signature.split(',').map((s) => s.split('='));
    const toSign = `${timestamp[1]}.${rawBody.toString()}`;
    const expected = crypto
      .createHmac('sha256', env.PAYMONGO_WEBHOOK_SECRET)
      .update(toSign)
      .digest('hex');

    if (expected !== v1[1]) {
      res.status(400).json({ error: 'Invalid signature' });
      return;
    }
  }

  const event = JSON.parse(rawBody.toString());
  const eventType = event?.data?.attributes?.type;

  if (eventType === 'payment.paid') {
    const paymongoId = event?.data?.attributes?.data?.id;
    if (paymongoId) {
      await prisma.payment.updateMany({
        where: { paymongoId },
        data: { status: 'PAID', paidAt: new Date() },
      });

      // Find the specific payment to trigger receipt
      const p = await prisma.payment.findFirst({ where: { paymongoId } });
      if (p) {
        ReceiptService.generateAndUpload(p.id).catch(console.error);
      }
    }
  }

  if (eventType === 'payment.failed') {
    const paymongoId = event?.data?.attributes?.data?.id;
    if (paymongoId) {
      await prisma.payment.updateMany({
        where: { paymongoId },
        data: { status: 'FAILED' },
      });
    }
  }

  res.json({ received: true });
});

export default router;
