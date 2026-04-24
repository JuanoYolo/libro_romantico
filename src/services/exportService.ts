import type { Book } from '../models/book';

export function exportBookAsJson(book: Book) {
  const payload = JSON.stringify(book, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${book.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'book'}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}
