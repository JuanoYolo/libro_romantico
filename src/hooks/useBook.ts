import { useEffect, useMemo, useState } from 'react';
import { defaultTextStyle, sampleBook } from '../data/sampleBook';
import { getLayoutPreset } from '../data/layouts';
import type {
  Book,
  BookCreativeBrief,
  BookElement,
  BookPage,
  LayoutId,
  TextAlign,
  TextStyle,
} from '../models/book';
import { storageService } from '../services/storageService';
import { createId } from '../utils/id';

export function useBook() {
  const [book, setBook] = useState<Book>(() => storageService.load() ?? sampleBook);
  const [selectedPageId, setSelectedPageId] = useState(book.pages[0]?.id ?? '');
  const [selectedElementId, setSelectedElementId] = useState<string | null>(
    book.pages[0]?.elements[0]?.id ?? null,
  );

  useEffect(() => {
    storageService.save(book);
  }, [book]);

  const selectedPage = useMemo(
    () => book.pages.find((page) => page.id === selectedPageId) ?? book.pages[0],
    [book.pages, selectedPageId],
  );

  const selectedElement = useMemo(
    () => selectedPage?.elements.find((element) => element.id === selectedElementId) ?? null,
    [selectedElementId, selectedPage],
  );

  function updateBookMeta(field: 'title' | 'author', value: string) {
    setBook((current) => ({ ...current, [field]: value }));
  }

  function updateBookBrief(patch: Partial<BookCreativeBrief>) {
    setBook((current) => ({ ...current, brief: { ...current.brief, ...patch } }));
  }

  function addPage() {
    const page: BookPage = {
      id: createId('page'),
      title: `Pagina ${book.pages.length + 1}`,
      layout: 'blank',
      background: '#fffaf1',
      elements: [
        {
          id: createId('text'),
          type: 'text',
          frame: getLayoutPreset('blank').textFrame,
          text: 'Nuevo bloque de texto editable.',
          style: defaultTextStyle,
        },
      ],
    };
    setBook((current) => ({ ...current, pages: [...current.pages, page] }));
    setSelectedPageId(page.id);
    setSelectedElementId(page.elements[0].id);
  }

  function createPageFromAssistant(input: { title: string; text: string; imagePrompt?: string }) {
    const preset = getLayoutPreset('text-image');
    const page: BookPage = {
      id: createId('page'),
      title: input.title,
      layout: 'text-image',
      background: '#fffaf1',
      notes: input.imagePrompt ?? '',
      elements: [
        {
          id: createId('text'),
          type: 'text',
          frame: preset.textFrame,
          text: input.text,
          style: { ...defaultTextStyle, fontSize: 22 },
        },
        {
          id: createId('image'),
          type: 'image',
          frame: preset.imageFrame,
          imageUrl:
            'https://images.unsplash.com/photo-1516585427167-9f4af9627e6c?auto=format&fit=crop&w=900&q=80',
          alt: input.imagePrompt ?? 'Imagen propuesta por el asistente',
        },
      ],
    };

    setBook((current) => ({ ...current, pages: [...current.pages, page] }));
    setSelectedPageId(page.id);
    setSelectedElementId(page.elements[0].id);
  }

  function duplicatePage(pageId: string) {
    const source = book.pages.find((page) => page.id === pageId);
    if (!source) {
      return;
    }

    const copy: BookPage = {
      ...source,
      id: createId('page'),
      title: `${source.title} copia`,
      elements: source.elements.map((element) => ({ ...element, id: createId(element.type) })),
    };

    setBook((current) => ({ ...current, pages: [...current.pages, copy] }));
    setSelectedPageId(copy.id);
    setSelectedElementId(copy.elements[0]?.id ?? null);
  }

  function removePage(pageId: string) {
    if (book.pages.length <= 1) {
      return;
    }

    setBook((current) => {
      const pages = current.pages.filter((page) => page.id !== pageId);
      return { ...current, pages };
    });

    if (selectedPageId === pageId) {
      const fallback = book.pages.find((page) => page.id !== pageId);
      setSelectedPageId(fallback?.id ?? '');
      setSelectedElementId(fallback?.elements[0]?.id ?? null);
    }
  }

  function updatePage(pageId: string, patch: Partial<BookPage>) {
    setBook((current) => ({
      ...current,
      pages: current.pages.map((page) => (page.id === pageId ? { ...page, ...patch } : page)),
    }));
  }

  function applyLayout(pageId: string, layout: LayoutId) {
    const preset = getLayoutPreset(layout);
    setBook((current) => ({
      ...current,
      pages: current.pages.map((page) => {
        if (page.id !== pageId) {
          return page;
        }

        return {
          ...page,
          layout,
          elements: page.elements.map((element) => {
            if (element.type === 'text') {
              return { ...element, frame: preset.textFrame };
            }
            return { ...element, frame: preset.imageFrame };
          }),
        };
      }),
    }));
  }

  function addTextElement(pageId: string) {
    const id = createId('text');
    const pageLayout = book.pages.find((page) => page.id === pageId)?.layout ?? 'blank';
    const element: BookElement = {
      id,
      type: 'text',
      frame: getLayoutPreset(pageLayout).textFrame,
      text: 'Escribe aqui...',
      style: defaultTextStyle,
    };
    appendElement(pageId, element);
    setSelectedElementId(id);
  }

  function addImageElement(pageId: string) {
    const id = createId('image');
    const pageLayout = book.pages.find((page) => page.id === pageId)?.layout ?? 'blank';
    const element: BookElement = {
      id,
      type: 'image',
      frame: getLayoutPreset(pageLayout).imageFrame,
      imageUrl:
        'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=900&q=80',
      alt: 'Imagen del libro',
    };
    appendElement(pageId, element);
    setSelectedElementId(id);
  }

  function appendElement(pageId: string, element: BookElement) {
    setBook((current) => ({
      ...current,
      pages: current.pages.map((page) =>
        page.id === pageId ? { ...page, elements: [...page.elements, element] } : page,
      ),
    }));
  }

  function insertImageFromAssistant(pageId: string, imageUrl: string, alt: string) {
    const id = createId('image');
    const pageLayout = book.pages.find((page) => page.id === pageId)?.layout ?? 'blank';
    const element: BookElement = {
      id,
      type: 'image',
      frame: getLayoutPreset(pageLayout).imageFrame,
      imageUrl,
      alt,
    };
    appendElement(pageId, element);
    setSelectedElementId(id);
  }

  function updateElement(pageId: string, elementId: string, patch: Partial<BookElement>) {
    setBook((current) => ({
      ...current,
      pages: current.pages.map((page) =>
        page.id === pageId
          ? {
              ...page,
              elements: page.elements.map((element) =>
                element.id === elementId ? { ...element, ...patch } : element,
              ),
            }
          : page,
      ),
    }));
  }

  function updateTextStyle(pageId: string, elementId: string, patch: Partial<TextStyle>) {
    setBook((current) => ({
      ...current,
      pages: current.pages.map((page) =>
        page.id === pageId
          ? {
              ...page,
              elements: page.elements.map((element) =>
                element.id === elementId
                  ? { ...element, style: { ...defaultTextStyle, ...element.style, ...patch } }
                  : element,
              ),
            }
          : page,
      ),
    }));
  }

  function setTextAlign(pageId: string, elementId: string, align: TextAlign) {
    updateTextStyle(pageId, elementId, { align });
  }

  function removeElement(pageId: string, elementId: string) {
    setBook((current) => ({
      ...current,
      pages: current.pages.map((page) =>
        page.id === pageId
          ? { ...page, elements: page.elements.filter((element) => element.id !== elementId) }
          : page,
      ),
    }));
    setSelectedElementId(null);
  }

  function resetBook() {
    storageService.clear();
    setBook(sampleBook);
    setSelectedPageId(sampleBook.pages[0].id);
    setSelectedElementId(sampleBook.pages[0].elements[0]?.id ?? null);
  }

  return {
    book,
    selectedPage,
    selectedElement,
    selectedPageId,
    selectedElementId,
    setSelectedPageId,
    setSelectedElementId,
    updateBookMeta,
    updateBookBrief,
    addPage,
    createPageFromAssistant,
    duplicatePage,
    removePage,
    updatePage,
    applyLayout,
    addTextElement,
    addImageElement,
    insertImageFromAssistant,
    updateElement,
    updateTextStyle,
    setTextAlign,
    removeElement,
    resetBook,
  };
}
