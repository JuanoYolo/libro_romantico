import type { Book } from '../models/book';
import { sampleBook } from '../data/sampleBook';

const STORAGE_KEY = 'libro-romantico:book';

export const storageService = {
  load(): Book | null {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw) as Book;
      return {
        ...parsed,
        brief: parsed.brief ?? sampleBook.brief,
        pages: parsed.pages.map((page) => ({ ...page, notes: page.notes ?? '' })),
      };
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  },

  save(book: Book) {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...book, updatedAt: new Date().toISOString() }),
    );
  },

  clear() {
    window.localStorage.removeItem(STORAGE_KEY);
  },
};
