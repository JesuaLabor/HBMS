import { Router, Response, Request } from 'express';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.middleware';
import { prisma } from '../config/prisma';
import { paymentLimiter } from '../middleware/rateLimiter';
import { PaymongoService } from '../services/paymongo.service';
import { InvoiceService } from '../services/invoice.service';
import { z } from 'zod';

const router = Router();

const manualPaymentSchema = z.object({
  tenantId: z.string().uuid(),
  amount: z.number().positive(),
  dueDate: z.string().datetime(),
  method: z.enum(['GCASH', 'PAYMAYA', 'CARD', 'BANK_TRANSFER', 'MANUAL']).optional(),
});

// GET /api/payments — owner/admin, or tenant's own
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const isOwnerOrAdmin = ['OWNER', 'ADMIN', 'STAFF'].includes(req.user!.role);

  if (isOwnerOrAdmin) {
    const { status, tenantId } = req.query;
    const payments = await prisma.payment.findMany({
      where: {
        ...(status ? { status: status as any } : {}),
        ...(tenantId ? { tenantId: String(tenantId) } : {}),
      },
      include: { tenant: { include: { user: { select: { name: true, email: true } }, room: { select: { roomNumber: true } } } } },
      orderBy: { dueDate: 'desc' },
    });
    res.json({ success: true, data: payments });
  } else {
    // Tenant sees only their own
    const tenant = await prisma.tenant.findUnique({ where: { userId: req.user!.id } });
    if (!tenant) { res.status(404).json({ success: false, error: 'No lease found' }); return; }
    const payments = await prisma.payment.findMany({
      where: { tenantId: tenant.id },
      orderBy: { dueDate: 'desc' },
    });
    res.json({ success: true, data: payments });
  }
});

// POST /api/payments — owner records a manual payment
router.post('/', authenticate, authorize('OWNER', 'ADMIN'), async (_req, res: Response) => {
  const data = manualPaymentSchema.parse(_req.body);
  const payment = await prisma.payment.create({
    data: {
      tenantId: data.tenantId,
      amount: data.amount,
      dueDate: new Date(data.dueDate),
      method: data.method ?? 'MANUAL',
      status: 'PAID',
      paidAt: new Date(),
    },
  });
  res.status(201).json({ success: true, data: payment });
});

// POST /api/payments/:id/intent — tenant initiates online payment (PayMongo)
router.post('/:id/intent', authenticate, authorize('TENANT'), paymentLimiter, async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const payment = await prisma.payment.findUnique({ where: { id }, include: { tenant: { include: { user: true } } } });
  
  if (!payment) { res.status(404).json({ success: false, error: 'Payment not found' }); return; }
  if (payment.tenant.userId !== req.user!.id) { res.status(403).json({ success: false, error: 'Forbidden' }); return; }
  if (payment.status === 'PAID') { res.status(400).json({ success: false, error: 'Payment already completed' }); return; }

  try {
    const intent = await PaymongoService.createPaymentIntent(
      payment.amount,
      `HBMS Rent Payment - ${payment.tenant.user.name}`
    );
    
    // Update payment record with PayMongo ID for webhook mapping
    await prisma.payment.update({
      where: { id: payment.id },
      data: { paymongoId: intent.id },
    });

    res.json({ success: true, data: intent });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/payments/summary — financial summary for dashboard
router.get('/summary', authenticate, authorize('OWNER', 'ADMIN'), async (_req, res: Response) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [totalRevenue, monthlyRevenue, pendingCount, overdueCount] = await Promise.all([
    prisma.payment.aggregate({ where: { status: 'PAID' }, _sum: { amount: true } }),
    prisma.payment.aggregate({ where: { status: 'PAID', paidAt: { gte: startOfMonth } }, _sum: { amount: true } }),
    prisma.payment.count({ where: { status: 'PENDING' } }),
    prisma.payment.count({ where: { status: 'OVERDUE' } }),
  ]);

  res.json({
    success: true,
    data: {
      totalRevenue: totalRevenue._sum.amount ?? 0,
      monthlyRevenue: monthlyRevenue._sum.amount ?? 0,
      pendingCount,
      overdueCount,
    },
  });
});

// GET /api/payments/:id/invoice — generate and view invoice
router.get('/:id/invoice', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const url = await InvoiceService.generate(req.params.id);
    res.json({ success: true, data: { url } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
