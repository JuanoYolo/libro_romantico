import type { BookElement, TextAlign, TextStyle } from '../models/book';

interface TextToolbarProps {
  selectedElement: BookElement | null;
  onAddText: () => void;
  onAddImage: () => void;
  onStyleChange: (patch: Partial<TextStyle>) => void;
  onAlignChange: (align: TextAlign) => void;
  onRemove: () => void;
}

export function TextToolbar({
  selectedElement,
  onAddText,
  onAddImage,
  onStyleChange,
  onAlignChange,
  onRemove,
}: TextToolbarProps) {
  const style = selectedElement?.style;
  const isText = selectedElement?.type === 'text';

  return (
    <div className="toolbar" aria-label="Formato de texto">
      <div className="toolbar-group">
        <button type="button" onClick={onAddText}>
          + Texto
        </button>
        <button type="button" onClick={onAddImage}>
          + Imagen
        </button>
      </div>

      <div className="toolbar-group">
        <button
          type="button"
          disabled={!isText}
          className={style?.bold ? 'is-active' : ''}
          onClick={() => onStyleChange({ bold: !style?.bold })}
          title="Negrita"
        >
          B
        </button>
        <button
          type="button"
          disabled={!isText}
          className={style?.italic ? 'is-active' : ''}
          onClick={() => onStyleChange({ italic: !style?.italic })}
          title="Cursiva"
        >
          I
        </button>
        <input
          type="color"
          disabled={!isText}
          value={style?.color ?? '#26312d'}
          onChange={(event) => onStyleChange({ color: event.target.value })}
          title="Color"
        />
        <input
          type="range"
          min="14"
          max="46"
          disabled={!isText}
          value={style?.fontSize ?? 24}
          onChange={(event) => onStyleChange({ fontSize: Number(event.target.value) })}
          title="Tamano de fuente"
        />
      </div>

      <div className="toolbar-group segmented">
        {(['left', 'center', 'right'] as TextAlign[]).map((align) => (
          <button
            key={align}
            type="button"
            disabled={!isText}
            className={style?.align === align ? 'is-active' : ''}
            onClick={() => onAlignChange(align)}
          >
            {align === 'left' ? 'L' : align === 'center' ? 'C' : 'R'}
          </button>
        ))}
      </div>

      <button type="button" className="danger-button" disabled={!selectedElement} onClick={onRemove}>
        Eliminar
      </button>
    </div>
  );
}
