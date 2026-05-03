import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('landing page loads correctly', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/EduFlow/);
    await expect(page.locator('text=Learn Skills That')).toBeVisible();
    await expect(page.locator('text=Get Started')).toBeVisible();
  });

  test('register page is accessible', async ({ page }) => {
    await page.goto('/auth/register');
    await expect(page.locator('text=Create your account')).toBeVisible();
    await expect(page.locator('input[placeholder*="Full Name"]')).toBeVisible();
  });

  test('login page is accessible', async ({ page }) => {
    await page.goto('/auth/login');
    await expect(page.locator('text=Welcome back')).toBeVisible();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('dashboard redirects unauthenticated users', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/auth\/login/);
  });

  test('can register a new student account', async ({ page }) => {
    const email = `test-${Date.now()}@example.com`;
    await page.goto('/auth/register');
    await page.fill('input[placeholder*="Arjun Singh"]', 'Test Student');
    await page.fill('input[type="email"]', email);
    await page.fill('input[type="password"]', 'Test1234!');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/dashboard/, { timeout: 10000 });
  });
});

test.describe('Courses', () => {
  test('courses page loads and shows filters', async ({ page }) => {
    await page.goto('/courses');
    await expect(page.locator('text=Explore Courses')).toBeVisible();
    await expect(page.locator('text=Filters')).toBeVisible();
  });

  test('filters work correctly', async ({ page }) => {
    await page.goto('/courses');
    await page.click('text=Machine Learning');
    await expect(page).toHaveURL(/category=Machine\+Learning/);
  });
});

test.describe('Navigation', () => {
  test('footer contains developer info', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('text=Arjun Singh Yadav')).toBeVisible();
  });

  test('mobile navigation works', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await expect(page.locator('nav')).toBeVisible();
  });
});
