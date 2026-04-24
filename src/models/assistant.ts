import type { Book, BookPage } from './book';

export type AssistantRole = 'user' | 'assistant';

export type AssistantActionType =
  | 'rewriteSelectedText'
  | 'suggestPage'
  | 'suggestImagePrompt'
  | 'insertMockImage'
  | 'createBookOutline'
  | 'applyTone';

export interface AssistantAction {
  id: string;
  type: AssistantActionType;
  label: string;
  payload: unknown;
  requiresConfirmation: boolean;
}

export interface AssistantMessage {
  id: string;
  role: AssistantRole;
  content: string;
  createdAt: string;
  actions?: AssistantAction[];
}

export interface AssistantContext {
  book: Book;
  selectedPage?: BookPage;
  selectedText?: string;
}

export interface AiProvider {
  chat: (input: string, context: AssistantContext) => Promise<AssistantMessage>;
  generateText: (topic: string, tone: Book['brief']['tone']) => Promise<string>;
  generateImagePrompt: (topic: string, context: AssistantContext) => Promise<string>;
  generateImage: (prompt: string, visualStyle: string) => Promise<string>;
}

export interface RewriteTextPayload {
  text: string;
}

export interface SuggestPagePayload {
  title: string;
  text: string;
  imagePrompt: string;
}

export interface ImagePromptPayload {
  prompt: string;
}

export interface MockImagePayload {
  imageUrl: string;
  alt: string;
}

export interface BookOutlinePayload {
  titles: string[];
}

export interface ApplyTonePayload {
  tone: Book['brief']['tone'];
}
