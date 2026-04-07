import { test, expect } from '@playwright/test';

test.describe('Owner Features E2E', () => {
  test.beforeEach(async ({ page }) => {
    // Mock login state for all owner tests
    await page.route('**/api/auth/login', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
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
      await route.fulfill({ status: 200, body: JSON.stringify({ success: true, data: { totalRevenue: 10000 } }) });
    });
    
    // Mock properties list
    await page.route('**/api/properties', async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify({
          success: true,
          data: [{ id: 'prop-1', name: 'Downtown Heights', address: '123 Main St' }]
        })
      });
    });

    // Mock tenants list
    await page.route('**/api/tenants', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify({ success: true, data: [] }) });
    });

    // Mock maintenance list
    await page.route('**/api/maintenance', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify({ success: true, data: [] }) });
    });

    // Mock room creation
    await page.route('**/api/rooms', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 201,
          body: JSON.stringify({ success: true, data: { id: 'room-101', number: '101' } })
        });
      } else {
        await route.fulfill({ status: 200, body: JSON.stringify({ success: true, data: [] }) });
      }
    });

    // Perform Login
    await page.goto('/login');
    await page.fill('#email', 'owner@hbms.ph');
    await page.fill('#password', 'Owner@1234');
    await page.click('button:has-text("Sign in")');
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('should create a new room successfully', async ({ page }) => {
    // Ensure we are on dashboard and it's loaded
    await expect(page.getByText('Owner User', { exact: true })).toBeVisible();

    // Navigate to Rooms
    await page.locator('nav a', { hasText: 'Rooms' }).click();
    await expect(page).toHaveURL(/\/rooms/);

    // Click Add Room
    await page.click('#add-room-btn');

    // Fill Room Details
    await page.selectOption('#room-property', 'prop-1');
    await page.fill('#room-number', '101');
    await page.selectOption('#room-type', 'Studio');
    await page.fill('#room-price', '5000');
    await page.fill('#room-amenities', 'WiFi, Aircon');

    // Submit
    await page.click('button:has-text("Save Room")');

    // Verify Success Toast
    await expect(page.getByText('Room created')).toBeVisible();
  });
});
