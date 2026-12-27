import { test, expect } from '@playwright/test';

test.describe('NMIET On Campus Portal E2E', () => {
  test('renders lock gate and authenticates Director with remarks flow', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /NUTAN MAHARASHTRA INSTITUTE OF ENGINEERING AND TECHNOLOGY/i })).toBeVisible();
    await page.getByRole('button', { name: /Enter Portal Passcode/i }).click();

    await page.getByRole('button', { name: 'Director', exact: true }).click();
    await page.getByPlaceholder('Enter username').fill('director.nmiet');
    await page.getByPlaceholder('Enter password').fill('director@123');
    await page.getByRole('button', { name: /Sign In to Director Portal/i }).click();

    await expect(page.getByText('Director Overview & Department Progress')).toBeVisible();
  });

  test('student registration -> coordinator approval -> event creation -> HOD approval -> student booking', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Enter Portal Passcode/i }).click();

    // 1. Register a student
    await page.getByRole('button', { name: 'Student', exact: true }).click();
    await page.getByRole('button', { name: /Register your account/i }).click();

    await page.getByPlaceholder('e.g. Rahul').fill('Aarav');
    await page.getByPlaceholder('e.g. Patil').fill('Sharma');
    await page.getByPlaceholder('rahul.patil@nmiet.edu.in').fill('aarav.sharma@nmiet.edu.in');
    await page.getByPlaceholder('e.g. 2024NMIET01948').fill('2026NMIET0042');
    await page.getByPlaceholder('Minimum 6 characters').fill('aarav@123');
    await page.getByPlaceholder('Repeat password').fill('aarav@123');
    await page.getByRole('button', { name: /Submit Registration/i }).click();

    await expect(page.getByText(/Registration submitted!/i)).toBeVisible();
    await page.getByRole('button', { name: /Back to Login/i }).click();

    // 2. Coordinator approves student & proposes event
    await page.getByRole('button', { name: 'Coordinator', exact: true }).click();
    await page.getByPlaceholder('Enter username').fill('ce.cord.nmiet');
    await page.getByPlaceholder('Enter password').fill('cordinator@123');
    await page.getByRole('button', { name: /Sign In to Coordinator Portal/i }).click();

    await page.getByRole('button', { name: /Student Approvals/i }).click();
    await expect(page.getByText('Aarav Sharma')).toBeVisible();
    await page.getByRole('button', { name: 'Approve', exact: true }).click();

    await page.getByRole('button', { name: /Events \(/i }).click();
    await page.getByRole('button', { name: /Propose New Event/i }).click();
    await page.getByPlaceholder(/Advanced Embedded/i).fill('AI Systems Hackathon 2026');
    await page.locator('input[type="date"]').fill('2026-12-30');
    await page.getByPlaceholder(/Block B, Lab 204/i).fill('Main Auditorium');
    await page.getByPlaceholder(/Describe the agenda/i).fill('Build real-time campus AI tools.');
    await page.getByRole('button', { name: /Submit for HOD Verification/i }).click();

    // 3. Switch to HOD & approve event
    await page.getByTitle(/Click to Switch Portal/i).click();
    await page.getByRole('button', { name: 'HOD', exact: true }).click();
    await page.getByPlaceholder('Enter username').fill('ce.hod.nmiet');
    await page.getByPlaceholder('Enter password').fill('ce@123');
    await page.getByRole('button', { name: /Sign In to Hod Portal/i }).click();

    await expect(page.getByText('AI Systems Hackathon 2026')).toBeVisible();
    await page.getByRole('button', { name: /Approve & Publish/i }).click();

    // 4. Switch to approved Student & book slot
    await page.getByTitle(/Click to Switch Portal/i).click();
    await page.getByRole('button', { name: 'Student', exact: true }).click();
    await page.getByPlaceholder('name.surname@nmiet.edu.in').fill('aarav.sharma@nmiet.edu.in');
    await page.getByPlaceholder('Enter password').fill('aarav@123');
    await page.getByRole('button', { name: /Sign In to Student Portal/i }).click();

    await expect(page.getByText('AI Systems Hackathon 2026')).toBeVisible();
    await page.getByRole('button', { name: /Book Your Slot/i }).click();
    await expect(page.getByText(/Digital Entry Pass/i)).toBeVisible();
  });
});
