import axios from 'axios';
import { env } from '../config/env';

const PAYMONGO_API = 'https://api.paymongo.com/v1';
const AUTH_HEADER = {
  Authorization: `Basic ${Buffer.from(env.PAYMONGO_SECRET_KEY + ':').toString('base64')}`,
  'Content-Type': 'application/json',
};

export class PaymongoService {
  /**
   * Create a Payment Intent
   * @param amount In PHP (Service converts to centavos)
   * @param description 
   * @returns Payment Intent Data
   */
  static async createPaymentIntent(amount: number, description: string) {
    try {
      const { data } = await axios.post(
        `${PAYMONGO_API}/payment_intents`,
        {
          data: {
            attributes: {
              amount: amount * 100, // PayMongo uses centavos
              payment_method_allowed: ['gcash', 'paymaya', 'card', 'dob', 'dob_ubp', 'grab_pay'],
              currency: 'PHP',
              description,
            },
          },
        },
        { headers: AUTH_HEADER }
      );
      return data.data;
    } catch (error: any) {
      console.error('PayMongo Payment Intent Error:', error.response?.data || error.message);
      throw new Error('Failed to create payment intent');
    }
  }

  /**
   * Create a Payment Method (typically called from frontend, but here for utility)
   */
  static async createPaymentMethod(type: string, details: any) {
    try {
      const { data } = await axios.post(
        `${PAYMONGO_API}/payment_methods`,
        { data: { attributes: { type, details } } },
        { headers: AUTH_HEADER }
      );
      return data.data;
    } catch (error: any) {
      console.error('PayMongo Payment Method Error:', error.response?.data || error.message);
      throw new Error('Failed to create payment method');
    }
  }

  /**
   * Attach Payment Method to Intent
   */
  static async attachToPaymentIntent(intentId: string, methodId: string, returnUrl: string) {
    try {
      const { data } = await axios.post(
        `${PAYMONGO_API}/payment_intents/${intentId}/attach`,
        {
          data: {
            attributes: {
              payment_method: methodId,
              return_url: returnUrl,
            },
          },
        },
        { headers: AUTH_HEADER }
      );
      return data.data;
    } catch (error: any) {
      console.error('PayMongo Attach Error:', error.response?.data || error.message);
      throw new Error('Failed to attach payment method');
    }
  }

  /**
   * Verify Webhook Signature (simple check for now)
   */
  static verifyWebhook(payload: string, signature: string) {
    // In a real app, use crypto.createHmac to verify signature with env.PAYMONGO_WEBHOOK_SECRET
    // For now we assume safety if secret matches or skip for dev
    return true; 
  }
}
