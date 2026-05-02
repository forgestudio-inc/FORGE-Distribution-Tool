/**
 * exporter.js — ZIP packaging + download
 * Uses JSZip and FileSaver to package composited slides into
 * downloadable ZIP files organized by slideshow.
 */

const Exporter = (() => {

  /**
   * Export a single slideshow as a ZIP.
   * @param {HTMLCanvasElement[]} canvases - Composited slide canvases
   * @param {string} folderName - e.g. "slideshow_001"
   * @param {object} opts
   * @param {string[]} opts.formats - ['tiktok', 'instagram'] which formats to include
   * @returns {Promise<void>}
   */
  async function exportSlideshow(canvases, folderName, opts = {}) {
    const zip = new JSZip();
    const formats = opts.formats || ['tiktok'];

    for (const format of formats) {
      const formatFolder = zip.folder(format);
      for (let i = 0; i < canvases.length; i++) {
        const blob = await Compositor.canvasToBlob(canvases[i]);
        const filename = `slide_${String(i + 1).padStart(2, '0')}.png`;
        formatFolder.folder(folderName).file(filename, blob);
      }
    }

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, `${folderName}.zip`);
  }

  /**
   * Export multiple slideshows as a single ZIP.
   * @param {Array<{canvases: HTMLCanvasElement[], name: string}>} slideshows
   * @param {object} opts
   * @param {string[]} opts.formats - ['tiktok', 'instagram']
   * @param {function} opts.onProgress - Callback(current, total)
   * @returns {Promise<void>}
   */
  async function exportBatch(slideshows, opts = {}) {
    const zip = new JSZip();
    const formats = opts.formats || ['tiktok'];
    const totalSlides = slideshows.reduce((sum, s) => sum + s.canvases.length, 0);
    let processed = 0;

    for (const format of formats) {
      const formatFolder = zip.folder(format);

      for (const slideshow of slideshows) {
        const slideFolder = formatFolder.folder(slideshow.name);

        for (let i = 0; i < slideshow.canvases.length; i++) {
          const blob = await Compositor.canvasToBlob(slideshow.canvases[i]);
          const filename = `slide_${String(i + 1).padStart(2, '0')}.png`;
          slideFolder.file(filename, blob);
          processed++;
          if (opts.onProgress) opts.onProgress(processed, totalSlides);
        }
      }
    }

    const content = await zip.generateAsync({
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 }
    });

    saveAs(content, `slideshow_batch_${Date.now()}.zip`);
  }

  return {
    exportSlideshow,
    exportBatch
  };

})();
