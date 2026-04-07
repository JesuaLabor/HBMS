import request from 'supertest';
import { app } from '../index';
import { prisma } from '../config/prisma';
import { ReceiptService } from '../services/receipt.service';

jest.mock('../services/receipt.service');

describe('Webhook Routes Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/webhooks/paymongo', () => {
    it('should update payment status to PAID on payment.paid event', async () => {
      const mockEvent = {
        data: {
          attributes: {
            type: 'payment.paid',
            data: {
              id: 'paymongo_123'
            }
          }
        }
      };

      const mockPayment = { id: 'payment_abc', paymongoId: 'paymongo_123' };
      (prisma.payment.findFirst as jest.Mock).mockResolvedValue(mockPayment);
      (ReceiptService.generateAndUpload as jest.Mock).mockResolvedValue('http://receipt.url');

      const response = await request(app)
        .post('/api/webhooks/paymongo')
        .set('Content-Type', 'application/json')
        .send(JSON.stringify(mockEvent));

      expect(response.status).toBe(200);
      expect(prisma.payment.updateMany).toHaveBeenCalledWith({
        where: { paymongoId: 'paymongo_123' },
        data: expect.objectContaining({ status: 'PAID' })
      });
      expect(ReceiptService.generateAndUpload).toHaveBeenCalledWith('payment_abc');
    });

    it('should update payment status to FAILED on payment.failed event', async () => {
      const mockEvent = {
        data: {
          attributes: {
            type: 'payment.failed',
            data: {
              id: 'paymongo_789'
            }
          }
        }
      };

      const response = await request(app)
        .post('/api/webhooks/paymongo')
        .set('Content-Type', 'application/json')
        .send(JSON.stringify(mockEvent));

      expect(response.status).toBe(200);
      expect(prisma.payment.updateMany).toHaveBeenCalledWith({
        where: { paymongoId: 'paymongo_789' },
        data: { status: 'FAILED' }
      });
    });
  });
});
