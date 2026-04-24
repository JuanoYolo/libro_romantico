# Libro romantico

App web en React + TypeScript para crear libros digitales editables con paginas, texto, imagenes, layouts configurables, persistencia local y vista previa tipo libro fisico.

## Ejecutar

```bash
npm install
npm run dev
```

En Windows PowerShell, si `npm` esta bloqueado por la politica de ejecucion, usa:

```bash
npm.cmd install
npm.cmd run dev
```

## Funcionalidades incluidas

- Editor de paginas con seleccion, creacion, duplicado y borrado.
- Elementos editables de texto e imagen.
- Controles basicos de formato: negrita, cursiva, color, tamano y alineacion.
- Layouts predefinidos para reacomodar texto e imagen.
- Vista previa de doble pagina con animacion 3D de page flip.
- Persistencia automatica en `localStorage`.
- Exportacion inicial del libro a JSON.
- Servicios mock en `src/services/aiMockService.ts` para futura generacion de texto e imagenes con IA.

## Estructura

```text
src/
  components/   UI del editor y preview
  data/         layouts y libro de ejemplo
  hooks/        estado principal del libro
  models/       tipos del dominio
  services/     persistencia, exportacion y mocks de IA
  utils/        utilidades pequenas
```
