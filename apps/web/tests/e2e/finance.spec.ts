import { test, expect } from '@playwright/test';

test.describe('Finance & Payments E2E', () => {
  test.beforeEach(async ({ page }) => {
    // Mock login
    await page.route('**/api/auth/login', async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify({
          success: true,
          data: {
            user: { id: '1', name: 'Owner User', role: 'OWNER', email: 'owner@hbms.ph' },
            tokens: { accessToken: 'mock-access', refreshToken: 'mock-refresh' }
          }
        })
      });
    });

    // Mock initial dashboard data
    await page.route('**/api/payments/summary', async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify({
          success: true,
          data: {
            monthlyRevenue: 150000,
            pendingCount: 2,
            totalRevenue: 500000
          }
        })
      });
    });

    // Mock pending payments
    await page.route('**/api/payments?status=PENDING', async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify({
          success: true,
          data: [
            {
              id: 'pay-1',
              amount: 5000,
              status: 'PENDING',
              dueDate: new Date().toISOString(),
              tenant: {
                user: { name: 'Alice Smith' },
                room: { roomNumber: '202' }
              }
            }
          ]
        })
      });
    });

    // Mock invoice generation
    await page.route('**/api/payments/pay-1/invoice', async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify({ success: true, data: { url: 'https://cloudinary.com/mock-invoice.pdf' } })
      });
    });

    // Mock other dashboard requirements
    await page.route('**/api/rooms', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify({ success: true, data: [] }) });
    });
    await page.route('**/api/tenants', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify({ success: true, data: [] }) });
    });
    await page.route('**/api/maintenance', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify({ success: true, data: [] }) });
    });

    // Perform Login
    await page.goto('/login');
    await page.fill('#email', 'owner@hbms.ph');
    await page.fill('#password', 'Owner@1234');
    await page.click('button:has-text("Sign in")');
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('should view financial summary and pending payments', async ({ page }) => {
    // Navigate to Finance
    await page.locator('nav a', { hasText: 'Finance' }).click();
    await expect(page).toHaveURL(/\/finance/);

    // Verify financial cards
    await expect(page.getByText('₱150,000')).toBeVisible(); // Monthly Revenue
    await expect(page.getByText('Alice Smith')).toBeVisible(); // Pending payment tenant
    await expect(page.getByText('Room 202')).toBeVisible();

    // Test invoice download button (it should make the API call)
    const [response] = await Promise.all([
      page.waitForResponse('**/api/payments/pay-1/invoice'),
      page.click('button:has-text("Invoice")')
    ]);

    expect(response.status()).toBe(200);
  });
});
