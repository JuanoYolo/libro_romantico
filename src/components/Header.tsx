import type { Book } from '../models/book';
import { exportBookAsJson } from '../services/exportService';

interface HeaderProps {
  book: Book;
  onMetaChange: (field: 'title' | 'author', value: string) => void;
  onReset: () => void;
}

export function Header({ book, onMetaChange, onReset }: HeaderProps) {
  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-mark">DB</span>
        <div>
          <p>Libro romantico</p>
          <small>Editor visual de libros digitales</small>
        </div>
      </div>

      <div className="book-meta">
        <label>
          Libro
          <input value={book.title} onChange={(event) => onMetaChange('title', event.target.value)} />
        </label>
        <label>
          Autor
          <input
            value={book.author}
            onChange={(event) => onMetaChange('author', event.target.value)}
          />
        </label>
      </div>

      <div className="header-actions">
        <button type="button" className="ghost-button" onClick={onReset}>
          Restaurar demo
        </button>
        <button type="button" className="primary-button" onClick={() => exportBookAsJson(book)}>
          Exportar JSON
        </button>
      </div>
    </header>
  );
}
