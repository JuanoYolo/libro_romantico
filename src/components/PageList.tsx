import type { BookPage } from '../models/book';

interface PageListProps {
  pages: BookPage[];
  selectedPageId: string;
  onSelect: (pageId: string) => void;
  onAdd: () => void;
  onDuplicate: (pageId: string) => void;
  onRemove: (pageId: string) => void;
}

export function PageList({
  pages,
  selectedPageId,
  onSelect,
  onAdd,
  onDuplicate,
  onRemove,
}: PageListProps) {
  return (
    <div className="page-list">
      <div className="panel-heading">
        <div>
          <h2>Paginas</h2>
          <p>{pages.length} en el libro</p>
        </div>
        <button type="button" className="icon-button" title="Agregar pagina" onClick={onAdd}>
          +
        </button>
      </div>

      <div className="page-stack">
        {pages.map((page, index) => (
          <article
            key={page.id}
            className={`page-card ${page.id === selectedPageId ? 'is-active' : ''}`}
            onClick={() => onSelect(page.id)}
          >
            <button type="button" className="page-card-main">
              <span>{String(index + 1).padStart(2, '0')}</span>
              <strong>{page.title}</strong>
              <small>{page.layout}</small>
            </button>
            <div className="mini-actions">
              <button
                type="button"
                title="Duplicar"
                onClick={(event) => {
                  event.stopPropagation();
                  onDuplicate(page.id);
                }}
              >
                Copiar
              </button>
              <button
                type="button"
                title="Eliminar"
                disabled={pages.length <= 1}
                onClick={(event) => {
                  event.stopPropagation();
                  onRemove(page.id);
                }}
              >
                Borrar
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
