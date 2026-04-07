// Global test setup for HBMS API
process.env.DATABASE_URL = 'postgresql://u:p@localhost:5432/db';
process.env.JWT_ACCESS_SECRET = 'test_secret';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
process.env.GOOGLE_CLIENT_ID = 'test_google_id';

import { mockReset } from 'jest-mock-extended';
import { prisma } from '../config/prisma';

jest.mock('../config/prisma', () => ({
  __esModule: true,
  prisma: require('jest-mock-extended').mockDeep(),
}));

beforeEach(() => {
  mockReset(prisma as any);
});
