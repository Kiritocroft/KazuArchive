interface CachedAlphaMask {
  width: number;
  height: number;
  naturalWidth: number;
  naturalHeight: number;
  alpha: Uint8Array;
}

const maskCache = new Map<string, CachedAlphaMask | 'loading' | 'failed'>();
const MASK_MAX_EDGE = 128;

function primeAlphaMask(src: string, imgEl?: HTMLImageElement | null) {
  if (!src || maskCache.has(src)) return;

  const extract = (img: HTMLImageElement) => {
    try {
      const nw = img.naturalWidth;
      const nh = img.naturalHeight;
      if (!nw || !nh) {
        maskCache.set(src, 'failed');
        return;
      }
      const scale = Math.min(1, MASK_MAX_EDGE / Math.max(nw, nh));
      const w = Math.max(1, Math.round(nw * scale));
      const h = Math.max(1, Math.round(nh * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        maskCache.set(src, 'failed');
        return;
      }
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h).data;
      const alpha = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i += 1) {
        alpha[i] = data[i * 4 + 3];
      }
      maskCache.set(src, { width: w, height: h, naturalWidth: nw, naturalHeight: nh, alpha });
    } catch {
      maskCache.set(src, 'failed');
    }
  };

  if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
    extract(imgEl);
    return;
  }

  maskCache.set(src, 'loading');
  const loader = new Image();
  loader.crossOrigin = 'anonymous';
  loader.onload = () => extract(loader);
  loader.onerror = () => maskCache.set(src, 'failed');
  loader.src = src;
}

/**
 * Checks whether viewport coordinate (clientX, clientY) lands on an opaque pixel
 * of an object-contain object-bottom transparent PNG inside its container.
 */
export function isOpaqueCharacterPixel(
  imgEl: HTMLImageElement | null,
  src: string,
  clientX: number,
  clientY: number,
  alphaThreshold = 22
): boolean {
  if (!imgEl) return false;
  const rect = imgEl.getBoundingClientRect();
  if (
    rect.width <= 0 ||
    rect.height <= 0 ||
    clientX < rect.left ||
    clientX > rect.right ||
    clientY < rect.top ||
    clientY > rect.bottom
  ) {
    return false;
  }

  const cached = maskCache.get(src);
  if (!cached) {
    primeAlphaMask(src, imgEl);
    return true;
  }
  if (cached === 'loading' || cached === 'failed') {
    // Fallback to tighter inner core bounding check so transparent side margins do not block neighbors
    const rx = (clientX - rect.left) / rect.width;
    const ry = (clientY - rect.top) / rect.height;
    return rx >= 0.16 && rx <= 0.84 && ry >= 0.04 && ry <= 0.98;
  }

  // Compute exact rendered bitmap rectangle under CSS object-contain + object-bottom
  const boxRatio = rect.width / rect.height;
  const imgRatio = cached.naturalWidth / cached.naturalHeight;

  let drawW: number;
  let drawH: number;
  if (imgRatio > boxRatio) {
    drawW = rect.width;
    drawH = rect.width / imgRatio;
  } else {
    drawH = rect.height;
    drawW = rect.height * imgRatio;
  }

  const drawLeft = rect.left + (rect.width - drawW) / 2;
  const drawTop = rect.bottom - drawH;

  if (
    clientX < drawLeft ||
    clientX > drawLeft + drawW ||
    clientY < drawTop ||
    clientY > drawTop + drawH
  ) {
    return false;
  }

  const u = (clientX - drawLeft) / drawW;
  const v = (clientY - drawTop) / drawH;
  const px = Math.min(cached.width - 1, Math.max(0, Math.floor(u * cached.width)));
  const py = Math.min(cached.height - 1, Math.max(0, Math.floor(v * cached.height)));

  // Sample a tiny 3x3 neighborhood for forgiving edge hover around hair/weapons
  for (let dy = -1; dy <= 1; dy += 1) {
    const ny = py + dy;
    if (ny < 0 || ny >= cached.height) continue;
    for (let dx = -1; dx <= 1; dx += 1) {
      const nx = px + dx;
      if (nx < 0 || nx >= cached.width) continue;
      if (cached.alpha[ny * cached.width + nx] >= alphaThreshold) {
        return true;
      }
    }
  }

  return false;
}

export function warmCharacterAlphaMask(src: string, imgEl?: HTMLImageElement | null) {
  primeAlphaMask(src, imgEl);
}
