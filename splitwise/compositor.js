/**
 * compositor.js — Canvas text overlay engine
 * Composites text onto images using HTML5 Canvas.
 * Based on the articles' recommendations:
 *   - Bottom-third text placement (highest readability)
 *   - Semi-transparent dark gradient behind text
 *   - Text stroke/outline for readability on any background
 *   - Supports TikTok (1080×1920) and Instagram (1080×1350)
 */

const Compositor = (() => {

  const FORMATS = {
    tiktok:    { width: 1080, height: 1920 },
    instagram: { width: 1080, height: 1350 }
  };

  /**
   * Composite text onto an image and return a canvas.
   * @param {HTMLImageElement} img - The background image
   * @param {string} text - The text to overlay
   * @param {object} opts - Styling options
   * @param {string} opts.format - 'tiktok' or 'instagram'
   * @param {string} opts.fontFamily - Font name
   * @param {number} opts.fontSize - Font size in px
   * @param {string} opts.textColor - CSS color
   * @param {string} opts.strokeColor - CSS color
   * @param {number} opts.strokeWidth - Stroke width in px
   * @param {string} opts.position - 'bottom', 'center', 'top'
   * @param {boolean} opts.gradientBg - Show dark gradient behind text
   * @returns {HTMLCanvasElement}
   */
  function composite(img, text, opts = {}) {
    const format = FORMATS[opts.format] || FORMATS.tiktok;
    const canvas = document.createElement('canvas');
    canvas.width = format.width;
    canvas.height = format.height;
    const ctx = canvas.getContext('2d');

    // Draw background image (cover-fit)
    _drawImageCover(ctx, img, format.width, format.height);

    // Optional: semi-transparent gradient behind text area
    if (opts.gradientBg !== false) {
      _drawTextGradient(ctx, format.width, format.height, opts.position || 'bottom');
    }

    // Draw text
    _drawText(ctx, text, {
      width: format.width,
      height: format.height,
      fontFamily: opts.fontFamily || 'Impact',
      fontSize: opts.fontSize || 42,
      textColor: opts.textColor || '#ffffff',
      strokeColor: opts.strokeColor || '#000000',
      strokeWidth: opts.strokeWidth ?? 3,
      position: opts.position || 'bottom',
      maxWidth: format.width * 0.85,
      lineHeight: 1.3
    });

    return canvas;
  }

  /**
   * Draw image covering the entire canvas (object-fit: cover equivalent).
   */
  function _drawImageCover(ctx, img, cw, ch) {
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = cw / ch;
    let sx, sy, sw, sh;

    if (imgRatio > canvasRatio) {
      sh = img.naturalHeight;
      sw = sh * canvasRatio;
      sx = (img.naturalWidth - sw) / 2;
      sy = 0;
    } else {
      sw = img.naturalWidth;
      sh = sw / canvasRatio;
      sx = 0;
      sy = (img.naturalHeight - sh) / 2;
    }

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
  }

  /**
   * Draw a semi-transparent dark gradient behind the text area.
   * As recommended by Adrian Solarz: improves legibility without obscuring visuals.
   */
  function _drawTextGradient(ctx, w, h, position) {
    const gradientHeight = h * 0.35;
    let yStart;

    switch (position) {
      case 'top':
        yStart = 0;
        break;
      case 'center':
        yStart = (h - gradientHeight) / 2;
        break;
      case 'bottom':
      default:
        yStart = h - gradientHeight;
        break;
    }

    const grad = ctx.createLinearGradient(0, yStart, 0, yStart + gradientHeight);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.3, 'rgba(0,0,0,0.3)');
    grad.addColorStop(0.7, 'rgba(0,0,0,0.55)');
    grad.addColorStop(1, 'rgba(0,0,0,0.75)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, yStart, w, gradientHeight);
  }

  /**
   * Draw wrapped, stroked text on the canvas.
   * Stroke is rendered BEFORE fill so outline doesn't overlap glyphs
   * (as noted in the articles' gotchas section).
   */
  function _drawText(ctx, text, opts) {
    const { width, height, fontFamily, fontSize, textColor, strokeColor, strokeWidth, position, maxWidth, lineHeight } = opts;

    ctx.font = `bold ${fontSize}px "${fontFamily}", "Arial Black", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Word-wrap the text
    const lines = _wrapText(ctx, text, maxWidth);
    const totalHeight = lines.length * fontSize * lineHeight;

    // Calculate Y position based on placement
    let baseY;
    switch (position) {
      case 'top':
        baseY = height * 0.15;
        break;
      case 'center':
        baseY = (height - totalHeight) / 2 + fontSize / 2;
        break;
      case 'bottom':
      default:
        // Bottom third — the recommended position from the articles
        baseY = height * 0.78 - totalHeight / 2 + fontSize / 2;
        break;
    }

    const centerX = width / 2;

    lines.forEach((line, i) => {
      const y = baseY + i * fontSize * lineHeight;

      // Stroke first (so it doesn't overlap the fill)
      if (strokeWidth > 0) {
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth * 2;
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;
        ctx.strokeText(line, centerX, y);
      }

      // Fill on top
      ctx.fillStyle = textColor;
      ctx.fillText(line, centerX, y);
    });
  }

  /**
   * Word-wrap text to fit within maxWidth.
   * Returns an array of lines.
   */
  function _wrapText(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const metrics = ctx.measureText(testLine);

      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }

    return lines;
  }

  /**
   * Batch composite: generate all slides for a slideshow.
   * @param {HTMLImageElement[]} images - Array of images (one per slide)
   * @param {string[]} texts - Array of text strings (one per slide)
   * @param {object} opts - Style options (same as composite())
   * @returns {HTMLCanvasElement[]} - Array of composited canvases
   */
  function compositeBatch(images, texts, opts = {}) {
    const results = [];
    for (let i = 0; i < images.length && i < texts.length; i++) {
      results.push(composite(images[i], texts[i], opts));
    }
    return results;
  }

  /**
   * Convert a canvas to a Blob (PNG).
   * @param {HTMLCanvasElement} canvas
   * @returns {Promise<Blob>}
   */
  function canvasToBlob(canvas) {
    return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  }

  /**
   * Get format dimensions.
   * @param {string} format - 'tiktok' or 'instagram'
   * @returns {{width: number, height: number}}
   */
  function getFormatDimensions(format) {
    return FORMATS[format] || FORMATS.tiktok;
  }

  return {
    composite,
    compositeBatch,
    canvasToBlob,
    getFormatDimensions,
    FORMATS
  };

})();
