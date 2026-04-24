import { layoutPresets } from '../data/layouts';
import type { LayoutId } from '../models/book';

interface LayoutSelectorProps {
  layout: LayoutId;
  onChange: (layout: LayoutId) => void;
}

export function LayoutSelector({ layout, onChange }: LayoutSelectorProps) {
  return (
    <section className="tool-section">
      <div className="panel-heading compact">
        <div>
          <h2>Layout</h2>
          <p>Reacomoda texto e imagenes</p>
        </div>
      </div>
      <div className="layout-grid">
        {layoutPresets.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={`layout-option ${layout === preset.id ? 'is-selected' : ''}`}
            onClick={() => onChange(preset.id)}
            title={preset.description}
          >
            <span className={`layout-thumb ${preset.id}`}>
              <i />
              <b />
            </span>
            {preset.name}
          </button>
        ))}
      </div>
    </section>
  );
}
