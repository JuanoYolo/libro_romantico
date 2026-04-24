import { AssistantPanel } from './components/AssistantPanel';
import { BookPreview } from './components/BookPreview';
import { ElementInspector } from './components/ElementInspector';
import { Header } from './components/Header';
import { LayoutSelector } from './components/LayoutSelector';
import { PageCanvas } from './components/PageCanvas';
import { PageList } from './components/PageList';
import { TextToolbar } from './components/TextToolbar';
import { useBook } from './hooks/useBook';
import type {
  ApplyTonePayload,
  AssistantAction,
  BookOutlinePayload,
  ImagePromptPayload,
  MockImagePayload,
  RewriteTextPayload,
  SuggestPagePayload,
} from './models/assistant';

export default function App() {
  const editor = useBook();
  const selectedPage = editor.selectedPage;
  const selectedText =
    editor.selectedElement?.type === 'text' ? editor.selectedElement.text ?? '' : undefined;

  function handleAssistantAction(action: AssistantAction) {
    if (!selectedPage) {
      return;
    }

    if (action.type === 'rewriteSelectedText' && editor.selectedElement?.type === 'text') {
      const payload = action.payload as RewriteTextPayload;
      editor.updateElement(selectedPage.id, editor.selectedElement.id, { text: payload.text });
      return;
    }

    if (action.type === 'suggestPage') {
      const payload = action.payload as SuggestPagePayload;
      editor.createPageFromAssistant(payload);
      return;
    }

    if (action.type === 'suggestImagePrompt') {
      const payload = action.payload as ImagePromptPayload;
      editor.updatePage(selectedPage.id, { notes: payload.prompt });
      return;
    }

    if (action.type === 'insertMockImage') {
      const payload = action.payload as MockImagePayload;
      editor.insertImageFromAssistant(selectedPage.id, payload.imageUrl, payload.alt);
      return;
    }

    if (action.type === 'createBookOutline') {
      const payload = action.payload as BookOutlinePayload;
      payload.titles.slice(1).forEach((title) => {
        editor.createPageFromAssistant({
          title,
          text: `Borrador para "${title}". Cuéntame mas detalles y lo convierto en una pagina mas personal.`,
          imagePrompt: `Imagen para ${title}, estilo ${editor.book.brief.visualStyle}`,
        });
      });
      return;
    }

    if (action.type === 'applyTone') {
      const payload = action.payload as ApplyTonePayload;
      editor.updateBookBrief({ tone: payload.tone });
    }
  }

  return (
    <div className="app-shell">
      <Header
        book={editor.book}
        onMetaChange={editor.updateBookMeta}
        onReset={editor.resetBook}
      />

      <main className="workspace">
        <aside className="panel page-panel" aria-label="Paginas del libro">
          <PageList
            pages={editor.book.pages}
            selectedPageId={editor.selectedPageId}
            onSelect={(pageId) => {
              editor.setSelectedPageId(pageId);
              const page = editor.book.pages.find((item) => item.id === pageId);
              editor.setSelectedElementId(page?.elements[0]?.id ?? null);
            }}
            onAdd={editor.addPage}
            onDuplicate={editor.duplicatePage}
            onRemove={editor.removePage}
          />
        </aside>

        <section className="editor-stage" aria-label="Editor de pagina">
          {selectedPage && (
            <>
              <div className="stage-topbar">
                <div>
                  <label htmlFor="page-title">Titulo de pagina</label>
                  <input
                    id="page-title"
                    value={selectedPage.title}
                    onChange={(event) =>
                      editor.updatePage(selectedPage.id, { title: event.target.value })
                    }
                  />
                </div>
                <div>
                  <label htmlFor="page-bg">Fondo</label>
                  <input
                    id="page-bg"
                    type="color"
                    value={selectedPage.background}
                    onChange={(event) =>
                      editor.updatePage(selectedPage.id, { background: event.target.value })
                    }
                  />
                </div>
              </div>

              <TextToolbar
                selectedElement={editor.selectedElement}
                onAddText={() => editor.addTextElement(selectedPage.id)}
                onAddImage={() => editor.addImageElement(selectedPage.id)}
                onStyleChange={(patch) =>
                  editor.selectedElement &&
                  editor.updateTextStyle(selectedPage.id, editor.selectedElement.id, patch)
                }
                onAlignChange={(align) =>
                  editor.selectedElement &&
                  editor.setTextAlign(selectedPage.id, editor.selectedElement.id, align)
                }
                onRemove={() =>
                  editor.selectedElement &&
                  editor.removeElement(selectedPage.id, editor.selectedElement.id)
                }
              />

              <PageCanvas
                page={selectedPage}
                selectedElementId={editor.selectedElementId}
                onSelectElement={editor.setSelectedElementId}
                onUpdateElement={(elementId, patch) =>
                  editor.updateElement(selectedPage.id, elementId, patch)
                }
              />
            </>
          )}
        </section>

        <aside className="panel tools-panel" aria-label="Configuracion">
          {selectedPage && (
            <>
              <LayoutSelector
                layout={selectedPage.layout}
                onChange={(layout) => editor.applyLayout(selectedPage.id, layout)}
              />
              <ElementInspector
                element={editor.selectedElement}
                onUpdate={(patch) =>
                  editor.selectedElement &&
                  editor.updateElement(selectedPage.id, editor.selectedElement.id, patch)
                }
              />
            </>
          )}
        </aside>

        <AssistantPanel
          context={{
            book: editor.book,
            selectedPage,
            selectedText,
          }}
          onApplyAction={handleAssistantAction}
        />
      </main>

      <BookPreview book={editor.book} selectedPageId={editor.selectedPageId} />
    </div>
  );
}
