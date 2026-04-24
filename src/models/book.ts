export type LayoutId = 'cover' | 'blank' | 'text-image' | 'image-text' | 'gallery';

export type PageElementType = 'text' | 'image';

export type TextAlign = 'left' | 'center' | 'right';

export interface TextStyle {
  fontSize: number;
  fontFamily: string;
  color: string;
  bold: boolean;
  italic: boolean;
  align: TextAlign;
}

export interface ElementFrame {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BookElement {
  id: string;
  type: PageElementType;
  frame: ElementFrame;
  text?: string;
  imageUrl?: string;
  alt?: string;
  style?: TextStyle;
}

export interface BookPage {
  id: string;
  title: string;
  layout: LayoutId;
  background: string;
  notes?: string;
  elements: BookElement[];
}

export interface BookCreativeBrief {
  theme: string;
  recipient: string;
  tone: 'romantico' | 'poetico' | 'divertido' | 'intimo' | 'narrativo';
  visualStyle: 'acuarela' | 'editorial' | 'ilustracion calida' | 'cinematico' | 'minimal';
  importantDetails: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  updatedAt: string;
  brief: BookCreativeBrief;
  pages: BookPage[];
}
