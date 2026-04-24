import type { BookElement } from '../models/book';

interface ElementInspectorProps {
  element: BookElement | null;
  onUpdate: (patch: Partial<BookElement>) => void;
}

export function ElementInspector({ element, onUpdate }: ElementInspectorProps) {
  if (!element) {
    return (
      <section className="tool-section empty-inspector">
        <h2>Elemento</h2>
        <p>Selecciona texto o imagen en la pagina para editar sus detalles.</p>
      </section>
    );
  }

  return (
    <section className="tool-section inspector">
      <div className="panel-heading compact">
        <div>
          <h2>Elemento</h2>
          <p>{element.type === 'text' ? 'Bloque de texto' : 'Imagen'}</p>
        </div>
      </div>

      {element.type === 'image' && (
        <>
          <label>
            URL de imagen
            <input
              value={element.imageUrl ?? ''}
              onChange={(event) => onUpdate({ imageUrl: event.target.value })}
            />
          </label>
          <label>
            Texto alternativo
            <input value={element.alt ?? ''} onChange={(event) => onUpdate({ alt: event.target.value })} />
          </label>
        </>
      )}

      <div className="frame-grid">
        {(['x', 'y', 'width', 'height'] as const).map((field) => (
          <label key={field}>
            {field}
            <input
              type="number"
              min="0"
              max="100"
              value={Math.round(element.frame[field])}
              onChange={(event) =>
                onUpdate({
                  frame: { ...element.frame, [field]: Number(event.target.value) },
                })
              }
            />
          </label>
        ))}
      </div>
    </section>
  );
}
