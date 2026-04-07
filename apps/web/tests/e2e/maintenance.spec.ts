import { test, expect } from '@playwright/test';

test.describe('Maintenance Workflow E2E', () => {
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

    // Mock initial data fetch that dashboard might do
    await page.route('**/api/payments/summary', async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify({ success: true, data: { totalRevenue: 10000, monthlyRevenue: 5000 } })
      });
    });
    await page.route('**/api/rooms', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify({ success: true, data: [] }) });
    });
    await page.route('**/api/tenants', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify({ success: true, data: [] }) });
    });

    // Mock maintenance requests
    await page.route('**/api/maintenance', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          body: JSON.stringify({
            success: true,
            data: [
              {
                id: 'maint-1',
                title: 'Leaking Faucet',
                description: 'The kitchen sink is leaking.',
                status: 'OPEN',
                priority: 'MEDIUM',
                createdAt: new Date().toISOString(),
                room: { roomNumber: '101' },
                tenant: { user: { name: 'John Doe' } }
              }
            ]
          })
        });
      } else if (route.request().method() === 'PATCH') {
        await route.fulfill({
          status: 200,
          body: JSON.stringify({ success: true, data: { id: 'maint-1', status: 'IN_PROGRESS' } })
        });
      }
    });

    // Mock maintenance detail update
    await page.route('**/api/maintenance/maint-1', async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify({ success: true, data: { id: 'maint-1', status: 'IN_PROGRESS' } })
      });
    });

    // Perform Login
    await page.goto('/login');
    await page.fill('#email', 'owner@hbms.ph');
    await page.fill('#password', 'Owner@1234');
    await page.click('button:has-text("Sign in")');
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('should view maintenance requests and update status', async ({ page }) => {
    // Navigate to Maintenance
    await page.locator('nav a', { hasText: 'Maintenance' }).click();
    await expect(page).toHaveURL(/\/maintenance/);

    // Verify request is visible
    await expect(page.getByText('Leaking Faucet')).toBeVisible();
    await expect(page.locator('.badge', { hasText: 'OPEN' })).toBeVisible();

    // Update status using the dropdown
    await page.selectOption('select', 'IN_PROGRESS');
    
    // Verify status update (mock will return success)
    await expect(page.getByText('Status updated')).toBeVisible();
  });

  test('should add notes and cost to maintenance request', async ({ page }) => {
    // Navigate to Maintenance
    await page.locator('nav a', { hasText: 'Maintenance' }).click();
    await expect(page).toHaveURL(/\/maintenance/);

    // Click Add Note
    await page.click('button:has-text("Add Note")');
    
    // Fill Note Modal
    await page.fill('#maint-assign', 'Plumber Joe');
    await page.fill('#maint-note', 'Fixed the washer and replaced the pipe.');
    await page.fill('#maint-cost', '1500');

    // Submit
    await page.click('button:has-text("Save")');

    // Verify toast
    await expect(page.getByText('Notes saved')).toBeVisible();
  });
});
