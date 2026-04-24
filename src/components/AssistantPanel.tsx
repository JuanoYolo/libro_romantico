import { FormEvent, useMemo, useState } from 'react';
import type { AssistantAction, AssistantContext, AssistantMessage } from '../models/assistant';
import { aiMockService } from '../services/aiMockService';
import { createId } from '../utils/id';

interface AssistantPanelProps {
  context: AssistantContext;
  onApplyAction: (action: AssistantAction) => void;
}

export function AssistantPanel({ context, onApplyAction }: AssistantPanelProps) {
  const [input, setInput] = useState('');
  const [pending, setPending] = useState(false);
  const [messages, setMessages] = useState<AssistantMessage[]>(() => [
    {
      id: createId('message'),
      role: 'assistant',
      createdAt: new Date().toISOString(),
      content:
        'Cuéntame la historia como te salga. Yo la convierto en estructura, texto editable e ideas de imagen sin gastar IA real todavía.',
      actions: [
        {
          id: createId('action'),
          type: 'createBookOutline',
          label: 'Proponer estructura romantica',
          requiresConfirmation: true,
          payload: {
            titles: [
              'Portada',
              'Como nos encontramos',
              'El detalle que recuerdo',
              'Una escena solo nuestra',
              'Lo que siento contigo',
              'Final para guardar',
            ],
          },
        },
      ],
    },
  ]);

  const selectedSummary = useMemo(() => {
    if (!context.selectedPage) {
      return 'Sin pagina seleccionada';
    }
    return `${context.selectedPage.title} · ${context.selectedPage.elements.length} elementos`;
  }, [context.selectedPage]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || pending) {
      return;
    }

    const userMessage: AssistantMessage = {
      id: createId('message'),
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    setMessages((current) => [...current, userMessage]);
    setInput('');
    setPending(true);

    try {
      const response = await aiMockService.chat(trimmed, context);
      setMessages((current) => [...current, response]);
    } finally {
      setPending(false);
    }
  }

  function apply(action: AssistantAction) {
    onApplyAction(action);
    setMessages((current) => [
      ...current,
      {
        id: createId('message'),
        role: 'assistant',
        createdAt: new Date().toISOString(),
        content: action.requiresConfirmation
          ? `Listo, confirme y aplique: ${action.label}.`
          : `Aplique: ${action.label}.`,
      },
    ]);
  }

  return (
    <aside className="assistant-panel" aria-label="Asistente IA de creacion">
      <div className="assistant-header">
        <div>
          <h2>Asistente IA</h2>
          <p>Mock activo · sin gasto de API</p>
        </div>
        <span>{context.book.brief.tone}</span>
      </div>

      <div className="brief-card">
        <label>
          Proyecto
          <span>{context.book.brief.theme}</span>
        </label>
        <label>
          Pagina
          <span>{selectedSummary}</span>
        </label>
      </div>

      <div className="message-list">
        {messages.map((message) => (
          <article key={message.id} className={`message ${message.role}`}>
            <p>{message.content}</p>
            {message.actions && message.actions.length > 0 && (
              <div className="assistant-actions">
                {message.actions.map((action) => (
                  <button
                    key={action.id}
                    type="button"
                    className={action.requiresConfirmation ? 'confirm-action' : 'quick-action'}
                    onClick={() => apply(action)}
                  >
                    {action.requiresConfirmation ? 'Confirmar · ' : ''}
                    {action.label}
                  </button>
                ))}
              </div>
            )}
          </article>
        ))}
        {pending && <p className="assistant-thinking">Pensando propuesta...</p>}
      </div>

      <form className="assistant-input" onSubmit={handleSubmit}>
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ej: quiero un libro de amor para mi novia sobre como nos conocimos..."
          rows={4}
        />
        <button type="submit" className="primary-button" disabled={pending || !input.trim()}>
          Enviar al asistente
        </button>
      </form>
    </aside>
  );
}
