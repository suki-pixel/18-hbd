import { useEffect, useState } from 'react';
import type { SpriteRect } from '../data/defaults';

const cropCache = new Map<string, string>();
const imagePromiseCache = new Map<string, Promise<HTMLImageElement>>();

function loadImage(src: string): Promise<HTMLImageElement> {
  const cached = imagePromiseCache.get(src);
  if (cached) return cached;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
  imagePromiseCache.set(src, promise);
  return promise;
}

/**
 * Flood-fill removes connected near-white outer background pixels from the 4 borders
 * so standalone storybook props (Gacha Machine, Envelope) float cleanly on blue sky.
 */
function removeOuterCreamBackground(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const isBackground = (idx: number) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const a = data[p + 3];
    if (a < 10) return true;
    // Matches the warm cream paper (#FCFBF6) around the props sheet without eating pastel blue/pink/gold ink
    return r >= 242 && g >= 239 && b >= 232 && Math.max(r, g, b) - Math.min(r, g, b) < 18;
  };

  const enqueue = (x: number, y: number) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const idx = y * w + x;
    if (visited[idx]) return;
    if (!isBackground(idx)) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < w; x++) {
    enqueue(x, 0);
    enqueue(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    enqueue(0, y);
    enqueue(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const p = idx * 4;
    data[p + 3] = 0;
    const x = idx % w;
    const y = (idx - x) / w;
    enqueue(x + 1, y);
    enqueue(x - 1, y);
    enqueue(x, y + 1);
    enqueue(x, y - 1);
  }

  // Soft 1px feather on pixels bordering transparent area
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (visited[idx]) continue;
      if (
        visited[idx - 1] ||
        visited[idx + 1] ||
        visited[idx - w] ||
        visited[idx + w]
      ) {
        const p = idx * 4;
        if (data[p] > 225 && data[p + 1] > 222 && data[p + 2] > 215) {
          data[p + 3] = Math.round(data[p + 3] * 0.45);
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

export function useCroppedSprite(
  src: string,
  rect: SpriteRect,
  transparentBg = false
): string | null {
  const key = `${src}:${rect.x},${rect.y},${rect.w},${rect.h}:${transparentBg ? 't' : 'o'}`;
  const [croppedUrl, setCroppedUrl] = useState<string | null>(() => cropCache.get(key) ?? null);

  useEffect(() => {
    const cached = cropCache.get(key);
    if (cached) {
      setCroppedUrl(cached);
      return;
    }

    let cancelled = false;
    loadImage(src)
      .then((img) => {
        if (cancelled) return;
        const canvas = document.createElement('canvas');
        canvas.width = rect.w;
        canvas.height = rect.h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h, 0, 0, rect.w, rect.h);
        if (transparentBg) {
          removeOuterCreamBackground(ctx, rect.w, rect.h);
        }
        const outUrl = canvas.toDataURL('image/png');
        cropCache.set(key, outUrl);
        setCroppedUrl(outUrl);
      })
      .catch(() => {
        // Ignore and let fallback render
      });

    return () => {
      cancelled = true;
    };
  }, [key, rect.h, rect.w, rect.x, rect.y, src, transparentBg]);

  return croppedUrl;
}
