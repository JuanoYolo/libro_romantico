import type { ElementFrame, LayoutId } from '../models/book';

export interface LayoutPreset {
  id: LayoutId;
  name: string;
  description: string;
  textFrame: ElementFrame;
  imageFrame: ElementFrame;
}

export const layoutPresets: LayoutPreset[] = [
  {
    id: 'cover',
    name: 'Portada',
    description: 'Titulo amplio con imagen protagonista.',
    textFrame: { x: 10, y: 12, width: 80, height: 28 },
    imageFrame: { x: 10, y: 44, width: 80, height: 42 },
  },
  {
    id: 'blank',
    name: 'Libre',
    description: 'Lienzo abierto para componer sin reglas.',
    textFrame: { x: 12, y: 14, width: 76, height: 28 },
    imageFrame: { x: 16, y: 50, width: 68, height: 34 },
  },
  {
    id: 'text-image',
    name: 'Texto + imagen',
    description: 'Texto superior con imagen inferior.',
    textFrame: { x: 10, y: 9, width: 80, height: 38 },
    imageFrame: { x: 10, y: 53, width: 80, height: 36 },
  },
  {
    id: 'image-text',
    name: 'Imagen + texto',
    description: 'Imagen superior con texto editorial debajo.',
    textFrame: { x: 10, y: 58, width: 80, height: 32 },
    imageFrame: { x: 10, y: 10, width: 80, height: 40 },
  },
  {
    id: 'gallery',
    name: 'Galeria',
    description: 'Composicion visual con nota breve.',
    textFrame: { x: 12, y: 74, width: 76, height: 16 },
    imageFrame: { x: 10, y: 10, width: 80, height: 58 },
  },
];

export function getLayoutPreset(layoutId: LayoutId): LayoutPreset {
  return layoutPresets.find((layout) => layout.id === layoutId) ?? layoutPresets[1];
}
