import { test, expect } from '@playwright/test';

test.describe('Authentication E2E', () => {
  test.beforeEach(async ({ page }) => {
    // Mock the login API
    await page.route('**/api/auth/login', async (route) => {
      const body = route.request().postDataJSON();
      if (body.email === 'owner@hbms.ph' && body.password === 'Owner@1234') {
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
      } else {
        await route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({ success: false, error: 'Login failed' })
        });
      }
    });

    // Mock initial data fetch that dashboard might do
    await page.route('**/api/payments/summary', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, data: { totalRevenue: 10000, occupancyRate: 85 } })
      });
    });

    await page.route('**/api/payments?status=PENDING', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify({ success: true, data: [] }) });
    });

    await page.route('**/api/rooms', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify({ success: true, data: [] }) });
    });

    await page.route('**/api/tenants', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify({ success: true, data: [] }) });
    });

    await page.route('**/api/maintenance', async (route) => {
      await route.fulfill({ status: 200, body: JSON.stringify({ success: true, data: [] }) });
    });

    // Mock register API
    await page.route('**/api/auth/register', async (route) => {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            user: { id: '2', name: 'New Owner', role: 'OWNER', email: 'new@hbms.ph' },
            tokens: { accessToken: 'mock-access-new', refreshToken: 'mock-refresh-new' }
          }
        })
      });
    });
  });

  test('should login successfully as owner', async ({ page }) => {
    // Navigate to Login Page
    await page.goto('/login');

    // Fill credentials
    await page.fill('#email', 'owner@hbms.ph');
    await page.fill('#password', 'Owner@1234');

    // Click Sign In and wait for response
    await Promise.all([
      page.waitForResponse('**/api/auth/login'),
      page.click('button:has-text("Sign in")')
    ]);

    // Should redirect to dashboard
    await expect(page).toHaveURL(/\/dashboard/);

    // Verify Sidebar exists
    await expect(page.locator('aside')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Dashboard' })).toBeVisible();
  });

  test('should show error on invalid credentials', async ({ page }) => {
    await page.goto('/login');
    await page.fill('#email', 'wrong@hbms.ph');
    await page.fill('#password', 'WrongPass123');
    await page.click('button:has-text("Sign in")');

    // Should show error toast/text
    await expect(page.getByText('Login failed')).toBeVisible();
  });

  test('should register successfully as a new owner', async ({ page }) => {
    await page.goto('/login');
    
    // Navigate to register
    await page.locator("a[href=\"/register\"]").click();
    await expect(page).toHaveURL(/\/register/);

    // Fill registration form
    await page.fill('#name', 'New Owner');
    await page.fill('#reg-email', 'new@hbms.ph');
    await page.fill('#reg-password', 'NewPass1234');
    await page.selectOption('#role', 'OWNER');

    // Submit and wait for response
    await Promise.all([
      page.waitForResponse('**/api/auth/register'),
      page.click('button:has-text("Create account")')
    ]);

    // Should show success toast and redirect to dashboard
    await expect(page.getByText('Account created!')).toBeVisible();
    await expect(page).toHaveURL(/\/dashboard/);
  });
});