import React, { useEffect, useRef, useCallback, useMemo, useState } from 'react';
import { cn } from '../lib/utils';

// 4x4 Bayer matrix for ordered dithering
const BAYER_MATRIX_4x4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

// 8x8 Bayer matrix for finer dithering
const BAYER_MATRIX_8x8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

function parseColor(color) {
  if (typeof color !== 'string') return [0, 0, 0];
  const trimmed = color.trim();
  if (trimmed.startsWith('#')) {
    const hex = trimmed.slice(1);
    if (hex.length === 3) {
      return [
        parseInt(hex[0] + hex[0], 16),
        parseInt(hex[1] + hex[1], 16),
        parseInt(hex[2] + hex[2], 16),
      ];
    }
    return [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
    ];
  }
  const match = trimmed.match(/rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)/i);
  if (match) {
    return [parseInt(match[1], 10), parseInt(match[2], 10), parseInt(match[3], 10)];
  }
  return [0, 0, 0];
}

function getLuminance(r, g, b) {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

const DEFAULT_PALETTE = ['#000000', '#ffffff'];

export function DitherShader({
  src,
  gridSize = 4,
  ditherMode = 'bayer',
  colorMode = 'original',
  invert = false,
  pixelRatio = 1,
  primaryColor = '#000000',
  secondaryColor = '#ffffff',
  customPalette = DEFAULT_PALETTE,
  brightness = 0,
  contrast = 1,
  backgroundColor = 'transparent',
  objectFit = 'cover',
  threshold = 0.5,
  animated = false,
  animationSpeed = 0.02,
  decorative = false,
  className,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const sampleCanvasRef = useRef(null);
  const outputCanvasRef = useRef(null);
  const animationRef = useRef(null);
  const timeRef = useRef(0);
  const imageRef = useRef(null);
  const loadedSrcRef = useRef(null);
  const imageDataRef = useRef(null);

  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  const paletteKey = customPalette.join(',');
  const parsedPrimaryColor = useMemo(() => parseColor(primaryColor), [primaryColor]);
  const parsedSecondaryColor = useMemo(() => parseColor(secondaryColor), [secondaryColor]);
  const parsedCustomPalette = useMemo(() => {
    const parsed = paletteKey
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean)
      .map(parseColor);
    return parsed.length > 0 ? parsed : [[0, 0, 0], [255, 255, 255]];
  }, [paletteKey]);

  const applyDithering = useCallback(
    (ctx, displayWidth, displayHeight, cols, rows, effectivePixelSize, time = 0) => {
      if (!canvasRef.current || !imageDataRef.current) return;

      if (backgroundColor !== 'transparent') {
        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, displayWidth, displayHeight);
      } else {
        ctx.clearRect(0, 0, displayWidth, displayHeight);
      }

      const sourceData = imageDataRef.current.data;
      const safeGridSize = Math.max(1, gridSize);
      const matrixSize = safeGridSize <= 4 ? 4 : 8;
      const bayerMatrix = safeGridSize <= 4 ? BAYER_MATRIX_4x4 : BAYER_MATRIX_8x8;
      const matrixScale = matrixSize === 4 ? 16 : 64;
      const paletteLen = parsedCustomPalette.length;
      const lastPaletteIdx = paletteLen - 1;
      const invThreshold = 1 - threshold;
      const thresholdBias = threshold * 0.5;
      const brightnessOffset = 128 + brightness * 255;

      if (!outputCanvasRef.current) {
        outputCanvasRef.current = document.createElement('canvas');
      }
      const outCanvas = outputCanvasRef.current;
      if (outCanvas.width !== cols || outCanvas.height !== rows) {
        outCanvas.width = cols;
        outCanvas.height = rows;
      }
      const outCtx = outCanvas.getContext('2d');
      if (!outCtx) return;

      const outImage = outCtx.createImageData(cols, rows);
      const outData = outImage.data;

      for (let row = 0; row < rows; row += 1) {
        const y = row * effectivePixelSize;
        const matrixY = Math.floor(y / safeGridSize) % matrixSize;
        const bayerRow = bayerMatrix[matrixY];
        const rowOffset = row * cols;

        for (let col = 0; col < cols; col += 1) {
          const idx = (rowOffset + col) * 4;
          const a = sourceData[idx + 3];
          if (a < 10) continue;

          const r = clamp((sourceData[idx] - 128) * contrast + brightnessOffset, 0, 255);
          const g = clamp((sourceData[idx + 1] - 128) * contrast + brightnessOffset, 0, 255);
          const b = clamp((sourceData[idx + 2] - 128) * contrast + brightnessOffset, 0, 255);
          const luminance = getLuminance(r, g, b) / 255;

          const x = col * effectivePixelSize;
          let ditherThreshold;
          if (ditherMode === 'bayer') {
            const matrixX = Math.floor(x / safeGridSize) % matrixSize;
            ditherThreshold = bayerRow[matrixX] / matrixScale;
          } else if (ditherMode === 'halftone') {
            const scale = safeGridSize * 2;
            const rotX = (x + y) * 0.70710678;
            const rotY = (y - x) * 0.70710678;
            ditherThreshold = (Math.sin(rotX / scale) + Math.sin(rotY / scale) + 2) * 0.25;
          } else if (ditherMode === 'noise') {
            const noiseVal = Math.sin(x * 12.9898 + y * 78.233 + time * 100) * 43758.5453;
            ditherThreshold = noiseVal - Math.floor(noiseVal);
          } else if (ditherMode === 'crosshatch') {
            const line1 = (x + y) % (safeGridSize * 2) < safeGridSize ? 1 : 0;
            const line2 = (x - y + safeGridSize * 4) % (safeGridSize * 2) < safeGridSize ? 1 : 0;
            ditherThreshold = (line1 + line2) * 0.5;
          } else {
            const matrixX = Math.floor(x / safeGridSize) % matrixSize;
            ditherThreshold = bayerRow[matrixX] / matrixScale;
          }

          ditherThreshold = ditherThreshold * invThreshold + thresholdBias;

          let outR;
          let outG;
          let outB;

          if (colorMode === 'grayscale') {
            const v = luminance < ditherThreshold ? 0 : 255;
            outR = v;
            outG = v;
            outB = v;
          } else if (colorMode === 'duotone') {
            const c = luminance < ditherThreshold ? parsedPrimaryColor : parsedSecondaryColor;
            outR = c[0];
            outG = c[1];
            outB = c[2];
          } else if (colorMode === 'custom') {
            if (paletteLen === 2) {
              const c = luminance < ditherThreshold ? parsedCustomPalette[0] : parsedCustomPalette[1];
              outR = c[0];
              outG = c[1];
              outB = c[2];
            } else {
              const adjusted = clamp(luminance + (ditherThreshold - 0.5) * 0.5, 0, 1);
              const c = parsedCustomPalette[Math.round(adjusted * lastPaletteIdx)];
              outR = c[0];
              outG = c[1];
              outB = c[2];
            }
          } else {
            const delta = (ditherThreshold - 0.5) * 64;
            const step = 63.75;
            outR = Math.round(clamp(r + delta, 0, 255) / step) * step;
            outG = Math.round(clamp(g + delta, 0, 255) / step) * step;
            outB = Math.round(clamp(b + delta, 0, 255) / step) * step;
          }

          if (invert) {
            outR = 255 - outR;
            outG = 255 - outG;
            outB = 255 - outB;
          }

          outData[idx] = outR;
          outData[idx + 1] = outG;
          outData[idx + 2] = outB;
          outData[idx + 3] = 255;
        }
      }

      outCtx.putImageData(outImage, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        outCanvas,
        0,
        0,
        cols * effectivePixelSize,
        rows * effectivePixelSize,
      );
    },
    [
      gridSize,
      ditherMode,
      colorMode,
      invert,
      parsedPrimaryColor,
      parsedSecondaryColor,
      parsedCustomPalette,
      brightness,
      contrast,
      backgroundColor,
      threshold,
    ],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const initial = container.getBoundingClientRect();
    const iw = Math.floor(initial.width);
    const ih = Math.floor(initial.height);
    if (iw > 0 && ih > 0) {
      setDimensions({ width: iw, height: ih });
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = Math.floor(entry.contentRect.width);
        const height = Math.floor(entry.contentRect.height);
        if (width > 0 && height > 0) {
          setDimensions((prev) =>
            prev.width === width && prev.height === height ? prev : { width, height },
          );
        }
      }
    });

    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || dimensions.width === 0 || dimensions.height === 0) return undefined;

    let isCancelled = false;

    const processImage = (img) => {
      if (isCancelled) return;

      const displayWidth = dimensions.width;
      const displayHeight = dimensions.height;
      const safeGridSize = Math.max(1, gridSize);
      const effectivePixelSize = Math.max(1, Math.floor(safeGridSize * pixelRatio));
      const cols = Math.max(1, Math.ceil(displayWidth / effectivePixelSize));
      const rows = Math.max(1, Math.ceil(displayHeight / effectivePixelSize));

      canvas.width = displayWidth;
      canvas.height = displayHeight;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (!sampleCanvasRef.current) {
        sampleCanvasRef.current = document.createElement('canvas');
      }
      const offscreen = sampleCanvasRef.current;
      offscreen.width = cols;
      offscreen.height = rows;
      const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
      if (!offCtx) return;

      const iw = img.naturalWidth || displayWidth;
      const ih = img.naturalHeight || displayHeight;

      let dw = cols;
      let dh = rows;
      let dx = 0;
      let dy = 0;

      if (objectFit === 'cover') {
        const scale = Math.max(cols / iw, rows / ih);
        dw = Math.ceil(iw * scale);
        dh = Math.ceil(ih * scale);
        dx = Math.floor((cols - dw) / 2);
        dy = Math.floor((rows - dh) / 2);
      } else if (objectFit === 'contain') {
        const scale = Math.min(cols / iw, rows / ih);
        dw = Math.ceil(iw * scale);
        dh = Math.ceil(ih * scale);
        dx = Math.floor((cols - dw) / 2);
        dy = Math.floor((rows - dh) / 2);
      } else if (objectFit === 'none') {
        dw = iw;
        dh = ih;
        dx = Math.floor((cols - dw) / 2);
        dy = Math.floor((rows - dh) / 2);
      }

      offCtx.clearRect(0, 0, cols, rows);
      offCtx.imageSmoothingEnabled = false;
      offCtx.drawImage(img, dx, dy, dw, dh);

      try {
        imageDataRef.current = offCtx.getImageData(0, 0, cols, rows);
      } catch {
        console.error('Could not get image data for DitherShader.');
        return;
      }

      applyDithering(ctx, displayWidth, displayHeight, cols, rows, effectivePixelSize, 0);

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (animated && ditherMode === 'noise' && !prefersReducedMotion) {
        const animate = () => {
          if (isCancelled) return;
          timeRef.current += animationSpeed;
          applyDithering(ctx, displayWidth, displayHeight, cols, rows, effectivePixelSize, timeRef.current);
          animationRef.current = requestAnimationFrame(animate);
        };
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    if (imageRef.current && imageRef.current.complete && loadedSrcRef.current === src) {
      processImage(imageRef.current);
    } else {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (isCancelled) return;
        imageRef.current = img;
        loadedSrcRef.current = src;
        processImage(img);
      };
      img.onerror = () => {
        console.error('Failed to load image for DitherShader:', src);
      };
      img.src = src;
    }

    return () => {
      isCancelled = true;
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };
  }, [src, dimensions, objectFit, gridSize, pixelRatio, animated, animationSpeed, ditherMode, applyDithering]);

  return (
    <div ref={containerRef} className={cn('relative h-full w-full', className)}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        style={{ imageRendering: 'pixelated' }}
        aria-hidden={decorative ? true : undefined}
        aria-label={decorative ? undefined : 'Dithered image'}
        role={decorative ? undefined : 'img'}
      />
    </div>
  );
}

export default DitherShader;
