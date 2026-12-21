/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { expect, test } from '@playwright/test';

test('under construction page loads', async ({ page }) => {
  await page.goto('/under-construction');

  await expect(page.getByRole('main').getByRole('heading', { name: 'Page Under Construction' })).toBeVisible();
});
