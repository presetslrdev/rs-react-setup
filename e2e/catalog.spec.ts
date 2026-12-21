import { expect, test } from '@playwright/test';
import { mockRickAndMortyApi } from './fixtures/mockApi.ts';
import { CatalogPage } from './pages/catalog.page.ts';

test.beforeEach(async ({ page }) => {
  await mockRickAndMortyApi(page);
});

test('loads catalog with default ?page=1 and paginates via URL', async ({ page }) => {
  const catalog = new CatalogPage(page);
  await catalog.gotoHome();

  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(catalog.detailPanel).toBeHidden();

  await catalog.nextButton.click();
  await expect(page).toHaveURL(/\/characters\?page=2$/u);
  await expect(page.getByRole('heading', { name: 'Summer Smith' })).toBeVisible();

  await catalog.previousButton.click();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
});

test('opens and closes master-detail view via Outlet while preserving page', async ({ page }) => {
  const catalog = new CatalogPage(page);
  await page.goto('/characters?page=2');

  await expect(page.getByRole('heading', { name: 'Summer Smith' })).toBeVisible();
  await catalog.openCharacter('Summer Smith');

  await expect(page).toHaveURL(/\/characters\/3\?page=2$/u);
  await expect(catalog.detailPanel).toBeVisible();
  await expect(
    catalog.detailPanel.getByText('Earth (Replacement Dimension)').first(),
  ).toBeVisible();

  await catalog.closeDetailsButton.click();
  await expect(page).toHaveURL(/\/characters\?page=2$/u);
  await expect(catalog.detailPanel).toBeHidden();
});

test('syncs search to URL, resets page to 1, and clears query', async ({ page }) => {
  const catalog = new CatalogPage(page);
  await page.goto('/characters?page=2');

  await expect(page.getByRole('heading', { name: 'Summer Smith' })).toBeVisible();
  await catalog.searchFor('Rick');

  await expect(page).toHaveURL(/\/characters\?page=1&search=Rick$/u);
  await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(page.getByText('1 character found')).toBeVisible();

  await catalog.clearButton.click();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByRole('heading', { name: 'Morty Smith' })).toBeVisible();
});

test('navigates to About page and handles unknown routes with 404 page', async ({ page }) => {
  const catalog = new CatalogPage(page);
  await catalog.gotoHome();
  await catalog.openAbout();

  await expect(page).toHaveURL(/\/about$/u);
  await expect(page.getByRole('heading', { name: 'About Character Catalog' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'RS School React Course' })).toBeVisible();

  await page.goto('/unknown/dimension');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await page.getByRole('link', { name: 'Back to Character Catalog' }).click();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
});
