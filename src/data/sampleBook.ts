import type { Book, TextStyle } from '../models/book';

export const defaultTextStyle: TextStyle = {
  fontSize: 24,
  fontFamily: 'Georgia, serif',
  color: '#26312d',
  bold: false,
  italic: false,
  align: 'left',
};

export const sampleBook: Book = {
  id: 'book-sample',
  title: 'Atlas de ideas tranquilas',
  author: 'Equipo editorial',
  updatedAt: new Date().toISOString(),
  brief: {
    theme: 'Un libro personal creado con calma',
    recipient: 'Alguien especial',
    tone: 'intimo',
    visualStyle: 'ilustracion calida',
    importantDetails:
      'El asistente puede convertir recuerdos, escenas y emociones en paginas editables.',
  },
  pages: [
    {
      id: 'page-cover',
      title: 'Portada',
      layout: 'cover',
      background: '#f4efe7',
      elements: [
        {
          id: 'cover-title',
          type: 'text',
          frame: { x: 10, y: 12, width: 80, height: 26 },
          text: 'Atlas de ideas tranquilas',
          style: { ...defaultTextStyle, fontSize: 34, bold: true, align: 'center' },
        },
        {
          id: 'cover-image',
          type: 'image',
          frame: { x: 12, y: 45, width: 76, height: 40 },
          imageUrl:
            'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80',
          alt: 'Paisaje natural para portada',
        },
      ],
    },
    {
      id: 'page-intro',
      title: 'Inicio',
      layout: 'text-image',
      background: '#fffaf1',
      elements: [
        {
          id: 'intro-text',
          type: 'text',
          frame: { x: 10, y: 10, width: 80, height: 36 },
          text:
            'Cada pagina puede mezclar texto, imagenes y layouts. Edita el contenido, cambia el diseno y mira el resultado como un libro fisico.',
          style: { ...defaultTextStyle, fontSize: 22 },
        },
        {
          id: 'intro-image',
          type: 'image',
          frame: { x: 10, y: 54, width: 80, height: 34 },
          imageUrl:
            'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=80',
          alt: 'Mesa de trabajo creativa',
        },
      ],
    },
    {
      id: 'page-gallery',
      title: 'Moodboard',
      layout: 'gallery',
      background: '#eef4f0',
      elements: [
        {
          id: 'gallery-image',
          type: 'image',
          frame: { x: 10, y: 10, width: 80, height: 58 },
          imageUrl:
            'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=900&q=80',
          alt: 'Composicion arquitectonica',
        },
        {
          id: 'gallery-text',
          type: 'text',
          frame: { x: 12, y: 74, width: 76, height: 16 },
          text: 'Una nota breve puede acompanar una imagen principal o una secuencia visual.',
          style: { ...defaultTextStyle, fontSize: 18, italic: true, align: 'center' },
        },
      ],
    },
  ],
};
