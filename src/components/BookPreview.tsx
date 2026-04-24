import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Book, BookElement, BookPage } from '../models/book';

const PAGE_WIDTH = 2.45;
const PAGE_HEIGHT = 3.45;
const SEGMENTS_X = 36;
const SEGMENTS_Y = 20;
const TEXTURE_WIDTH = 900;
const TEXTURE_HEIGHT = 1260;

interface BookPreviewProps {
  book: Book;
  selectedPageId: string;
}

interface BookScene {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  leftPage: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
  rightPage: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
  turningPage: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
  turningBack: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
  bookBlock: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  rafId: number;
}

type TurnDirection = 'next' | 'prev';

export function BookPreview({ book, selectedPageId }: BookPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<BookScene | null>(null);
  const dragRef = useRef({
    active: false,
    startX: 0,
    target: 0,
    progress: 0,
    direction: 'next' as TurnDirection,
    animating: false,
  });

  const selectedIndex = Math.max(
    0,
    book.pages.findIndex((page) => page.id === selectedPageId),
  );
  const initialSpread = Math.floor(selectedIndex / 2) * 2;
  const [spreadStart, setSpreadStart] = useState(initialSpread);

  const leftPage = book.pages[spreadStart];
  const rightPage = book.pages[spreadStart + 1];
  const canPrev = spreadStart > 0;
  const canNext = spreadStart + 2 < book.pages.length;
  const pageLabel = useMemo(() => {
    const end = Math.min(spreadStart + 2, book.pages.length);
    return `${spreadStart + 1}-${end} / ${book.pages.length}`;
  }, [book.pages.length, spreadStart]);

  useEffect(() => {
    setSpreadStart(initialSpread);
  }, [initialSpread]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const shell = shellRef.current;
    if (!canvas || !shell) {
      return;
    }

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0.2, 7.6);
    camera.lookAt(0, 0, 0);

    const ambient = new THREE.HemisphereLight(0xffffff, 0x65726b, 2.5);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xffffff, 3.8);
    key.position.set(-3, 4, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    scene.add(key);

    const fill = new THREE.PointLight(0xf7e7c4, 2.3, 12);
    fill.position.set(3.2, -1.4, 3.8);
    scene.add(fill);

    const leftPageMesh = createFlatPageMesh();
    leftPageMesh.position.x = -PAGE_WIDTH / 2;
    leftPageMesh.rotation.y = -0.015;
    scene.add(leftPageMesh);

    const rightPageMesh = createFlatPageMesh();
    rightPageMesh.position.x = PAGE_WIDTH / 2;
    rightPageMesh.rotation.y = 0.015;
    scene.add(rightPageMesh);

    const turningPageMesh = createTurningPageMesh(THREE.FrontSide);
    turningPageMesh.position.set(0, 0, 0.025);
    turningPageMesh.visible = false;
    scene.add(turningPageMesh);

    const turningBackMesh = createTurningPageMesh(THREE.BackSide);
    turningBackMesh.position.set(0, 0, 0.024);
    turningBackMesh.visible = false;
    scene.add(turningBackMesh);

    const bookBlock = new THREE.Mesh(
      new THREE.BoxGeometry(PAGE_WIDTH * 2.08, PAGE_HEIGHT * 1.04, 0.18),
      new THREE.MeshStandardMaterial({
        color: 0xd6ddd2,
        roughness: 0.8,
        metalness: 0,
      }),
    );
    bookBlock.position.set(0, -0.03, -0.15);
    bookBlock.receiveShadow = true;
    scene.add(bookBlock);

    const table = new THREE.Mesh(
      new THREE.PlaneGeometry(8.5, 5.8),
      new THREE.ShadowMaterial({ color: 0x1d2925, opacity: 0.18 }),
    );
    table.position.set(0, -0.08, -0.34);
    table.receiveShadow = true;
    scene.add(table);

    function resize() {
      const rect = shell.getBoundingClientRect();
      const width = Math.max(rect.width, 320);
      const height = Math.max(rect.height, 360);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }

    function tick() {
      const drag = dragRef.current;
      drag.progress += (drag.target - drag.progress) * 0.17;
      updateTurningGeometry(turningPageMesh.geometry, drag.progress, drag.direction);
      updateTurningGeometry(turningBackMesh.geometry, drag.progress, drag.direction);
      turningPageMesh.visible = drag.progress > 0.012 || drag.animating || drag.active;
      turningBackMesh.visible = turningPageMesh.visible;
      turningPageMesh.material.opacity = Math.min(1, drag.progress * 3);
      turningBackMesh.material.opacity = turningPageMesh.material.opacity;

      const lift = Math.sin(drag.progress * Math.PI) * 0.18;
      turningPageMesh.position.z = 0.035 + lift;
      turningPageMesh.rotation.z = drag.direction === 'next' ? lift * -0.08 : lift * 0.08;
      turningBackMesh.position.z = turningPageMesh.position.z - 0.002;
      turningBackMesh.rotation.z = turningPageMesh.rotation.z;

      renderer.render(scene, camera);
      sceneRef.current!.rafId = window.requestAnimationFrame(tick);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(shell);
    resize();

    sceneRef.current = {
      renderer,
      scene,
      camera,
      leftPage: leftPageMesh,
      rightPage: rightPageMesh,
      turningPage: turningPageMesh,
      turningBack: turningBackMesh,
      bookBlock,
      rafId: window.requestAnimationFrame(tick),
    };

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(sceneRef.current?.rafId ?? 0);
      disposeScene(sceneRef.current);
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function updateTextures() {
      const scene = sceneRef.current;
      if (!scene) {
        return;
      }

      const leftTexture = await createPageTexture(leftPage, 'left', spreadStart + 1);
      const rightTexture = await createPageTexture(rightPage, 'right', spreadStart + 2);
      if (cancelled) {
        leftTexture.dispose();
        rightTexture.dispose();
        return;
      }

      setMeshTexture(scene.leftPage, leftTexture);
      setMeshTexture(scene.rightPage, rightTexture);
      setMeshTexture(scene.turningPage, rightTexture.clone());
      const backTexture = await createPageTexture(book.pages[spreadStart + 2], 'left', spreadStart + 3);
      if (cancelled) {
        backTexture.dispose();
        return;
      }
      setMeshTexture(scene.turningBack, backTexture);
      resetDrag();
    }

    updateTextures();

    return () => {
      cancelled = true;
    };
  }, [leftPage, rightPage, spreadStart]);

  function resetDrag() {
    dragRef.current.active = false;
    dragRef.current.animating = false;
    dragRef.current.progress = 0;
    dragRef.current.target = 0;
  }

  async function prepareTurningTextures(direction: TurnDirection) {
    const scene = sceneRef.current;
    if (!scene) {
      return;
    }

    const frontPage = direction === 'next' ? rightPage : leftPage;
    const backPage = direction === 'next' ? book.pages[spreadStart + 2] : book.pages[spreadStart - 1];
    const frontNumber = direction === 'next' ? spreadStart + 2 : spreadStart + 1;
    const backNumber = direction === 'next' ? spreadStart + 3 : spreadStart;
    const frontTexture = await createPageTexture(frontPage, direction === 'next' ? 'right' : 'left', frontNumber);
    const backTexture = await createPageTexture(backPage, direction === 'next' ? 'left' : 'right', backNumber);
    setMeshTexture(scene.turningPage, frontTexture);
    setMeshTexture(scene.turningBack, backTexture);
  }

  function animateTurn(direction: TurnDirection) {
    const allowed = direction === 'next' ? canNext : canPrev;
    if (!allowed || dragRef.current.animating) {
      return;
    }

    void prepareTurningTextures(direction);
    dragRef.current.direction = direction;
    dragRef.current.active = false;
    dragRef.current.animating = true;
    dragRef.current.target = 1;

    window.setTimeout(() => {
      setSpreadStart((current) => (direction === 'next' ? current + 2 : current - 2));
      resetDrag();
    }, 760);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const direction: TurnDirection = x > rect.width / 2 ? 'next' : 'prev';
    const allowed = direction === 'next' ? canNext : canPrev;
    if (!allowed) {
      return;
    }

    void prepareTurningTextures(direction);
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current.active = true;
    dragRef.current.animating = false;
    dragRef.current.direction = direction;
    dragRef.current.startX = event.clientX;
    dragRef.current.progress = Math.max(dragRef.current.progress, 0.02);
    dragRef.current.target = dragRef.current.progress;
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag.active) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const distance =
      drag.direction === 'next' ? drag.startX - event.clientX : event.clientX - drag.startX;
    const progress = clamp(distance / (rect.width * 0.42), 0.03, 1);
    drag.target = progress;
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag.active) {
      return;
    }

    event.currentTarget.releasePointerCapture(event.pointerId);
    drag.active = false;
    if (drag.target > 0.45) {
      animateTurn(drag.direction);
    } else {
      drag.target = 0;
    }
  }

  return (
    <section className="preview-band super-preview" aria-label="Vista previa 3D del libro">
      <div className="preview-heading">
        <div>
          <h2>Vista previa 3D</h2>
          <p>Arrastra una esquina o el borde de la hoja para doblarla.</p>
        </div>
        <div className="preview-controls">
          <button type="button" onClick={() => animateTurn('prev')} disabled={!canPrev}>
            Anterior
          </button>
          <span>{pageLabel}</span>
          <button type="button" onClick={() => animateTurn('next')} disabled={!canNext}>
            Siguiente
          </button>
        </div>
      </div>

      <div
        ref={shellRef}
        className="three-book-shell"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <canvas ref={canvasRef} className="three-book-canvas" />
        <div className="drag-hints" aria-hidden="true">
          <span />
          <span />
        </div>
      </div>
    </section>
  );
}

function createFlatPageMesh() {
  const geometry = new THREE.PlaneGeometry(PAGE_WIDTH, PAGE_HEIGHT, 1, 1);
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.68,
    metalness: 0,
    side: THREE.FrontSide,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createTurningPageMesh(side: THREE.Side) {
  const geometry = new THREE.PlaneGeometry(PAGE_WIDTH, PAGE_HEIGHT, SEGMENTS_X, SEGMENTS_Y);
  geometry.translate(PAGE_WIDTH / 2, 0, 0);
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.58,
    metalness: 0,
    side,
    transparent: true,
    opacity: 0,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function updateTurningGeometry(
  geometry: THREE.PlaneGeometry,
  progress: number,
  direction: TurnDirection,
) {
  const positions = geometry.attributes.position as THREE.BufferAttribute;
  const sign = direction === 'next' ? -1 : 1;
  const fullTurn = progress * Math.PI;
  const curl = 0.28 + progress * 0.42;

  for (let i = 0; i < positions.count; i += 1) {
    const baseX = (i % (SEGMENTS_X + 1)) / SEGMENTS_X;
    const row = Math.floor(i / (SEGMENTS_X + 1));
    const baseY = row / SEGMENTS_Y - 0.5;
    const t = direction === 'next' ? baseX : 1 - baseX;
    const theta = fullTurn * t;
    const radius = PAGE_WIDTH * (1.02 - progress * 0.36);
    const wave = Math.sin(t * Math.PI) * curl;
    const x = sign * Math.sin(theta) * radius * t + (direction === 'next' ? 0 : -PAGE_WIDTH);
    const y = baseY * PAGE_HEIGHT + Math.sin(t * Math.PI) * progress * 0.08;
    const z = (1 - Math.cos(theta)) * 0.86 + wave * Math.sin(baseY * Math.PI) * 0.08;

    positions.setXYZ(i, x, y, z);
  }

  positions.needsUpdate = true;
  geometry.computeVertexNormals();
}

async function createPageTexture(page: BookPage | undefined, side: 'left' | 'right', number: number) {
  const canvas = document.createElement('canvas');
  canvas.width = TEXTURE_WIDTH;
  canvas.height = TEXTURE_HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) {
    return new THREE.CanvasTexture(canvas);
  }

  context.fillStyle = page?.background ?? '#f8f6ee';
  context.fillRect(0, 0, canvas.width, canvas.height);
  drawPaperGrain(context);

  if (page) {
    for (const element of page.elements) {
      await drawElement(context, element);
    }
  } else {
    context.fillStyle = '#8b958f';
    context.font = '600 28px Inter, Arial, sans-serif';
    context.textAlign = 'center';
    context.fillText('Pagina en blanco', canvas.width / 2, canvas.height / 2);
  }

  context.fillStyle = 'rgba(31, 42, 37, 0.38)';
  context.font = '700 22px Inter, Arial, sans-serif';
  context.textAlign = side === 'left' ? 'left' : 'right';
  context.fillText(String(number), side === 'left' ? 48 : canvas.width - 48, canvas.height - 38);

  const gradient = context.createLinearGradient(0, 0, canvas.width, 0);
  if (side === 'left') {
    gradient.addColorStop(0, 'rgba(0,0,0,0.04)');
    gradient.addColorStop(0.86, 'rgba(0,0,0,0)');
    gradient.addColorStop(1, 'rgba(0,0,0,0.16)');
  } else {
    gradient.addColorStop(0, 'rgba(0,0,0,0.16)');
    gradient.addColorStop(0.14, 'rgba(0,0,0,0)');
    gradient.addColorStop(1, 'rgba(0,0,0,0.04)');
  }
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

async function drawElement(context: CanvasRenderingContext2D, element: BookElement) {
  const x = (element.frame.x / 100) * TEXTURE_WIDTH;
  const y = (element.frame.y / 100) * TEXTURE_HEIGHT;
  const width = (element.frame.width / 100) * TEXTURE_WIDTH;
  const height = (element.frame.height / 100) * TEXTURE_HEIGHT;

  if (element.type === 'image' && element.imageUrl) {
    try {
      const image = await loadImage(element.imageUrl);
      drawCoverImage(context, image, x, y, width, height);
    } catch {
      drawImagePlaceholder(context, x, y, width, height, element.alt ?? 'Imagen');
    }
    return;
  }

  const style = element.style;
  context.save();
  context.fillStyle = style?.color ?? '#26312d';
  context.font = `${style?.italic ? 'italic ' : ''}${style?.bold ? '700' : '400'} ${
    (style?.fontSize ?? 22) * 1.85
  }px ${style?.fontFamily ?? 'Georgia, serif'}`;
  context.textAlign = style?.align ?? 'left';
  context.textBaseline = 'top';
  drawWrappedText(context, element.text ?? '', x, y, width, height, style?.align ?? 'left');
  context.restore();
}

function drawWrappedText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  width: number,
  height: number,
  align: 'left' | 'center' | 'right',
) {
  const words = text.split(/\s+/).filter(Boolean);
  const fontSize = Number(context.font.match(/(\d+(?:\.\d+)?)px/)?.[1] ?? 34);
  const lineHeight = fontSize * 1.25;
  let line = '';
  let cursorY = y;
  const textX = align === 'center' ? x + width / 2 : align === 'right' ? x + width : x;

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (context.measureText(test).width > width && line) {
      context.fillText(line, textX, cursorY);
      line = word;
      cursorY += lineHeight;
      if (cursorY + lineHeight > y + height) {
        return;
      }
    } else {
      line = test;
    }
  }

  if (line && cursorY + lineHeight <= y + height) {
    context.fillText(line, textX, cursorY);
  }
}

function drawCoverImage(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const scaledWidth = image.naturalWidth * scale;
  const scaledHeight = image.naturalHeight * scale;
  const offsetX = x + (width - scaledWidth) / 2;
  const offsetY = y + (height - scaledHeight) / 2;

  context.save();
  roundRect(context, x, y, width, height, 22);
  context.clip();
  context.drawImage(image, offsetX, offsetY, scaledWidth, scaledHeight);
  context.restore();
}

function drawImagePlaceholder(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  label: string,
) {
  context.save();
  roundRect(context, x, y, width, height, 22);
  context.fillStyle = '#dbe5dd';
  context.fill();
  context.strokeStyle = '#9cafaa';
  context.lineWidth = 3;
  context.stroke();
  context.fillStyle = '#53635d';
  context.font = '700 28px Inter, Arial, sans-serif';
  context.textAlign = 'center';
  context.fillText(label, x + width / 2, y + height / 2);
  context.restore();
}

function drawPaperGrain(context: CanvasRenderingContext2D) {
  context.save();
  context.globalAlpha = 0.07;
  for (let i = 0; i < 700; i += 1) {
    const value = 190 + Math.random() * 45;
    context.fillStyle = `rgb(${value}, ${value}, ${value})`;
    context.fillRect(Math.random() * TEXTURE_WIDTH, Math.random() * TEXTURE_HEIGHT, 1, 1);
  }
  context.restore();
}

function roundRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function setMeshTexture(
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>,
  texture: THREE.Texture,
) {
  mesh.material.map?.dispose();
  mesh.material.map = texture;
  mesh.material.needsUpdate = true;
}

function disposeScene(scene: BookScene | null) {
  if (!scene) {
    return;
  }

  scene.scene.traverse((item) => {
    if (item instanceof THREE.Mesh) {
      item.geometry.dispose();
      const materials = Array.isArray(item.material) ? item.material : [item.material];
      materials.forEach((material) => {
        if ('map' in material && material.map instanceof THREE.Texture) {
          material.map.dispose();
        }
        material.dispose();
      });
    }
  });
  scene.renderer.dispose();
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
