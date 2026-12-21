import type { Locator, Page } from '@playwright/test';

export class CatalogPage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly clearButton: Locator;
  readonly nextButton: Locator;
  readonly previousButton: Locator;
  readonly detailPanel: Locator;
  readonly closeDetailsButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.getByLabel('Search characters');
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.clearButton = page.getByRole('button', { name: 'Clear' });
    this.nextButton = page.getByRole('button', { name: 'Next' });
    this.previousButton = page.getByRole('button', { name: 'Previous' });
    this.detailPanel = page.getByLabel('Character details');
    this.closeDetailsButton = page.getByRole('button', { name: 'Close details' });
  }

  async gotoHome(): Promise<void> {
    await this.page.goto('/');
  }

  async searchFor(query: string): Promise<void> {
    await this.searchInput.fill(query);
    await this.searchButton.click();
  }

  async openCharacter(name: string): Promise<void> {
    await this.page.getByRole('link', { name: new RegExp(name, 'iu') }).click();
  }

  async openAbout(): Promise<void> {
    await this.page.getByRole('link', { name: 'About' }).click();
  }
}
