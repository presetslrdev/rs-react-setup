import styles from './Pagination.module.css';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

type PageItem = number | 'ellipsis-left' | 'ellipsis-right';

function buildPageItems(currentPage: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const items: PageItem[] = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    items.push('ellipsis-left');
  }
  for (let page = windowStart; page <= windowEnd; page += 1) {
    items.push(page);
  }
  if (windowEnd < totalPages - 1) {
    items.push('ellipsis-right');
  }
  items.push(totalPages);
  return items;
}

interface PageItemButtonProps {
  item: PageItem;
  currentPage: number;
  onPageChange: (page: number) => void;
}

function PageItemButton({ item, currentPage, onPageChange }: PageItemButtonProps) {
  if (typeof item !== 'number') {
    return (
      <span className={styles.ellipsis} aria-hidden="true">
        …
      </span>
    );
  }

  const isCurrent = item === currentPage;
  return (
    <button
      type="button"
      className={isCurrent ? `${styles.button} ${styles.buttonActive}` : styles.button}
      aria-current={isCurrent ? 'page' : undefined}
      onClick={() => onPageChange(item)}
    >
      {item}
    </button>
  );
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 0) {
    return null;
  }

  const pageItems = buildPageItems(currentPage, totalPages);

  return (
    <nav className={styles.nav} aria-label="Pagination">
      <p className={styles.summary}>
        Page {currentPage} of {totalPages}
      </p>
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.button}
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          Previous
        </button>
        {pageItems.map((item) => (
          <PageItemButton
            key={item}
            item={item}
            currentPage={currentPage}
            onPageChange={onPageChange}
          />
        ))}
        <button
          type="button"
          className={styles.button}
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
        </button>
      </div>
    </nav>
  );
}
