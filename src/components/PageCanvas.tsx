import type { BookElement, BookPage } from '../models/book';

interface PageCanvasProps {
  page: BookPage;
  selectedElementId: string | null;
  onSelectElement: (elementId: string | null) => void;
  onUpdateElement: (elementId: string, patch: Partial<BookElement>) => void;
}

export function PageCanvas({
  page,
  selectedElementId,
  onSelectElement,
  onUpdateElement,
}: PageCanvasProps) {
  return (
    <div className="canvas-wrap">
      <div
        className={`page-canvas layout-${page.layout}`}
        style={{ background: page.background }}
        onClick={() => onSelectElement(null)}
      >
        {page.elements.map((element) => (
          <div
            key={element.id}
            className={`canvas-element ${element.type} ${
              selectedElementId === element.id ? 'is-selected' : ''
            }`}
            style={{
              left: `${element.frame.x}%`,
              top: `${element.frame.y}%`,
              width: `${element.frame.width}%`,
              height: `${element.frame.height}%`,
            }}
            onClick={(event) => {
              event.stopPropagation();
              onSelectElement(element.id);
            }}
          >
            {element.type === 'text' ? (
              <div
                className="editable-text"
                contentEditable
                suppressContentEditableWarning
                style={{
                  fontFamily: element.style?.fontFamily,
                  fontSize: element.style?.fontSize,
                  color: element.style?.color,
                  fontWeight: element.style?.bold ? 700 : 400,
                  fontStyle: element.style?.italic ? 'italic' : 'normal',
                  textAlign: element.style?.align,
                }}
                onInput={(event) =>
                  onUpdateElement(element.id, {
                    text: event.currentTarget.textContent ?? '',
                  })
                }
              >
                {element.text}
              </div>
            ) : (
              <img src={element.imageUrl} alt={element.alt ?? ''} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
