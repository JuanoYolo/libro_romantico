import type {
  AiProvider,
  AssistantAction,
  AssistantContext,
  AssistantMessage,
} from '../models/assistant';
import type { Book } from '../models/book';
import { createId } from '../utils/id';

export interface TextGenerationRequest {
  topic: string;
  tone: Book['brief']['tone'];
}

export interface ImageGenerationRequest {
  prompt: string;
  style: Book['brief']['visualStyle'];
}

export const aiMockService: AiProvider = {
  async chat(input: string, context: AssistantContext): Promise<AssistantMessage> {
    await mockLatency();
    const normalized = input.toLowerCase();
    const tone = detectTone(normalized, context.book.brief.tone);
    const theme = extractTheme(input, context.book.brief.theme);
    const selectedTitle = context.selectedPage?.title ?? 'la pagina actual';

    const actions: AssistantAction[] = [];

    if (context.selectedText?.trim()) {
      actions.push({
        id: createId('action'),
        type: 'rewriteSelectedText',
        label: 'Aplicar texto mejorado',
        requiresConfirmation: false,
        payload: {
          text: polishText(context.selectedText, tone),
        },
      });
    }

    actions.push(
      {
        id: createId('action'),
        type: 'suggestPage',
        label: 'Crear pagina propuesta',
        requiresConfirmation: true,
        payload: {
          title: buildPageTitle(theme),
          text: buildStoryText(input, tone),
          imagePrompt: buildImagePrompt(input, context.book.brief.visualStyle),
        },
      },
      {
        id: createId('action'),
        type: 'suggestImagePrompt',
        label: 'Usar prompt de imagen',
        requiresConfirmation: false,
        payload: {
          prompt: buildImagePrompt(input, context.book.brief.visualStyle),
        },
      },
      {
        id: createId('action'),
        type: 'insertMockImage',
        label: 'Insertar imagen mock',
        requiresConfirmation: true,
        payload: {
          imageUrl:
            'https://images.unsplash.com/photo-1516585427167-9f4af9627e6c?auto=format&fit=crop&w=900&q=80',
          alt: `Imagen conceptual para ${theme}`,
        },
      },
      {
        id: createId('action'),
        type: 'applyTone',
        label: `Usar tono ${tone}`,
        requiresConfirmation: false,
        payload: { tone },
      },
    );

    if (normalized.includes('estructura') || normalized.includes('libro') || normalized.includes('paginas')) {
      actions.push({
        id: createId('action'),
        type: 'createBookOutline',
        label: 'Proponer estructura',
        requiresConfirmation: true,
        payload: {
          titles: [
            'Portada',
            'Como empezo todo',
            'Un detalle que lo cambio',
            'La escena que quiero recordar',
            'Lo que siento hoy',
            'Promesa final',
          ],
        },
      });
    }

    return {
      id: createId('message'),
      role: 'assistant',
      createdAt: new Date().toISOString(),
      content: `Puedo trabajar contigo sobre ${selectedTitle}. Tomaria tu idea y la convertiria en una escena ${tone}, con texto mas cuidado y una imagen en estilo ${context.book.brief.visualStyle}. Te dejo acciones listas para aplicar sin gastar IA real todavia.`,
      actions,
    };
  },

  async generateText(topic: string, tone: Book['brief']['tone']): Promise<string> {
    await mockLatency();
    return buildStoryText(topic, tone);
  },

  async generateImagePrompt(topic: string, context: AssistantContext): Promise<string> {
    await mockLatency();
    return buildImagePrompt(topic, context.book.brief.visualStyle);
  },

  async generateImage(prompt: string, visualStyle: string): Promise<string> {
    await mockLatency();
    const query = encodeURIComponent(`${prompt} ${visualStyle}`);
    return `https://source.unsplash.com/900x700/?${query}`;
  },
};

function detectTone(input: string, fallback: Book['brief']['tone']): Book['brief']['tone'] {
  if (input.includes('amor') || input.includes('novia') || input.includes('romantic')) {
    return 'romantico';
  }
  if (input.includes('risa') || input.includes('gracioso') || input.includes('divertid')) {
    return 'divertido';
  }
  if (input.includes('poema') || input.includes('poetic')) {
    return 'poetico';
  }
  if (input.includes('intimo') || input.includes('personal')) {
    return 'intimo';
  }
  return fallback;
}

function extractTheme(input: string, fallback: string) {
  const trimmed = input.trim();
  return trimmed.length > 8 ? trimmed.slice(0, 72) : fallback;
}

function buildPageTitle(theme: string) {
  const clean = theme.replace(/[.,;:!?]+$/g, '');
  return clean.length > 38 ? `${clean.slice(0, 35)}...` : clean;
}

function buildStoryText(topic: string, tone: Book['brief']['tone']) {
  const openers: Record<Book['brief']['tone'], string> = {
    romantico: 'Hay recuerdos que no hacen ruido, pero se quedan brillando por dentro.',
    poetico: 'La escena aparece despacio, como luz encontrando su lugar en la pagina.',
    divertido: 'Todo empezo con esa mezcla perfecta de nervios, risa y algo imposible de planear.',
    intimo: 'Quiero guardar este momento como se guardan las cosas que de verdad importan.',
    narrativo: 'La historia avanza desde un detalle pequeno hacia algo que cambia el sentido de todo.',
  };

  return `${openers[tone]} ${topic.trim()} La pagina puede pulirse contigo hasta que suene exactamente como quieres.`;
}

function polishText(text: string, tone: Book['brief']['tone']) {
  return buildStoryText(text, tone);
}

function buildImagePrompt(topic: string, style: Book['brief']['visualStyle']) {
  return `Escena emocional basada en: ${topic.trim()}. Estilo ${style}, composicion editorial, luz suave, detalles personales, acabado limpio para libro digital.`;
}

function mockLatency() {
  return new Promise((resolve) => window.setTimeout(resolve, 280));
}
