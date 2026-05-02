/**
 * app.js — Core application logic, state management, and UI wiring
 * Orchestrates the full pipeline: image upload → script generation → compositing → export
 */

const App = (() => {

  // ─── STATE ────────────────────────────────────────────────────
  const state = {
    images: [],           // { id, file, dataUrl, img: HTMLImageElement }
    scripts: [],          // { id, texts: string[], hook, cta }
    slideshows: [],       // { id, name, images: HTMLImageElement[], texts: string[], scriptId, scriptIndex }
    imageRotationIndex: 0 // Tracks which image to use next (auto-rotation)
  };

  // ─── DOM REFS ─────────────────────────────────────────────────
  const $ = id => document.getElementById(id);

  // ─── INIT ─────────────────────────────────────────────────────
  function init() {
    _bindImageUpload();
    _bindGenerateScripts();
    _bindCompositeAll();
    _bindExportAll();
    _bindScriptEditor();
    _bindStyleChanges();
  }

  // ─── IMAGE UPLOAD ─────────────────────────────────────────────
  function _bindImageUpload() {
    const dropZone = $('dropZone');
    const fileInput = $('fileInput');

    dropZone.addEventListener('click', () => fileInput.click());

    dropZone.addEventListener('dragover', e => {
      e.preventDefault();
      dropZone.classList.add('border-accent');
    });

    dropZone.addEventListener('dragleave', () => {
      dropZone.classList.remove('border-accent');
    });

    dropZone.addEventListener('drop', e => {
      e.preventDefault();
      dropZone.classList.remove('border-accent');
      _handleFiles(e.dataTransfer.files);
    });

    fileInput.addEventListener('change', e => {
      _handleFiles(e.target.files);
    });
  }

  function _handleFiles(fileList) {
    const imageFiles = Array.from(fileList).filter(f => f.type.startsWith('image/'));
    if (imageFiles.length === 0) return;

    let loaded = 0;
    imageFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = e => {
        const img = new Image();
        img.onload = () => {
          state.images.push({
            id: state.images.length,
            file,
            dataUrl: e.target.result,
            img
          });
          loaded++;
          _updateImageUI();
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function _updateImageUI() {
    $('imageCount').textContent = `${state.images.length} images loaded`;

    const thumbs = $('imageThumbs');
    thumbs.innerHTML = '';
    state.images.forEach(item => {
      const div = document.createElement('div');
      div.className = 'aspect-square rounded overflow-hidden bg-dark-700';
      const img = document.createElement('img');
      img.src = item.dataUrl;
      img.className = 'w-full h-full object-cover';
      div.appendChild(img);
      thumbs.appendChild(div);
    });
  }

  /**
   * Get the next image from the library (auto-rotation).
   * Cycles through images so no image repeats in the same slideshow.
   */
  function _getNextImage() {
    if (state.images.length === 0) return null;
    const img = state.images[state.imageRotationIndex % state.images.length];
    state.imageRotationIndex++;
    return img.img;
  }

  /**
   * Assign images to slides for a slideshow.
   * Uses auto-rotation to pick different images for each slide.
   */
  function _assignImagesForSlideshow(slideCount) {
    const images = [];
    for (let i = 0; i < slideCount; i++) {
      const img = _getNextImage();
      if (!img) return null;
      images.push(img);
    }
    return images;
  }

  // ─── SCRIPT GENERATION ────────────────────────────────────────
  function _bindGenerateScripts() {
    $('btnGenerateScripts').addEventListener('click', async () => {
      const apiKey = $('apiKey').value.trim();
      const niche = $('nicheInput').value.trim();
      const formatStyle = $('formatStyle').value;
      const slideCount = parseInt($('slideCount').value) || 6;
      const batchSize = parseInt($('batchSize').value) || 5;

      if (!apiKey) { alert('Enter your Gemini API key (free at aistudio.google.com)'); return; }
      if (!niche) { alert('Enter a niche/topic'); return; }

      $('btnGenerateScripts').disabled = true;
      $('btnGenerateScripts').textContent = 'Generating...';

      try {
        const scripts = await Gemini.generateScripts(apiKey, niche, formatStyle, slideCount, batchSize);
        state.scripts = scripts;
        _updateScriptUI();
        _updateScriptSelector();
        $('btnCompositeAll').disabled = false;
      } catch (err) {
        alert(`Error: ${err.message}`);
      } finally {
        $('btnGenerateScripts').disabled = false;
        $('btnGenerateScripts').textContent = 'Generate Scripts';
      }
    });
  }

  function _updateScriptSelector() {
    const sel = $('scriptSelector');
    sel.innerHTML = '';
    state.scripts.forEach((s, i) => {
      const opt = document.createElement('option');
      opt.value = i;
      opt.textContent = `Script ${i + 1}: "${s.hook.slice(0, 30)}..."`;
      sel.appendChild(opt);
    });
  }

  function _updateScriptUI() {
    const editor = $('scriptEditor');
    editor.innerHTML = '';

    state.scripts.forEach((script, si) => {
      const container = document.createElement('div');
      container.className = 'bg-dark-700 rounded-lg p-3 border border-dark-600';

      const header = document.createElement('div');
      header.className = 'flex items-center justify-between mb-2';
      header.innerHTML = `<span class="text-xs font-semibold text-accent">Script ${si + 1}</span>`;
      container.appendChild(header);

      script.texts.forEach((text, ti) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'mb-2';

        const label = document.createElement('label');
        label.className = 'text-[10px] text-gray-500 block mb-0.5';
        if (ti === 0) label.textContent = 'HOOK';
        else if (ti === script.texts.length - 1) label.textContent = 'CTA';
        else label.textContent = `Slide ${ti + 1}`;
        wrapper.appendChild(label);

        const input = document.createElement('input');
        input.type = 'text';
        input.value = text;
        input.className = 'w-full bg-dark-800 border border-dark-600 rounded px-2 py-1 text-xs text-gray-200 focus:outline-none focus:border-accent';
        input.dataset.scriptIndex = si;
        input.dataset.textIndex = ti;
        input.addEventListener('input', e => {
          state.scripts[si].texts[ti] = e.target.value;
          if (ti === 0) state.scripts[si].hook = e.target.value;
          if (ti === script.texts.length - 1) state.scripts[si].cta = e.target.value;
        });
        wrapper.appendChild(input);
        container.appendChild(wrapper);
      });

      editor.appendChild(container);
    });

    $('btnApplyScript').disabled = false;
  }

  // ─── SCRIPT EDITOR ────────────────────────────────────────────
  function _bindScriptEditor() {
    $('btnApplyScript').addEventListener('click', () => {
      const idx = parseInt($('scriptSelector').value);
      if (isNaN(idx) || !state.scripts[idx]) return;
      _previewScript(idx);
    });
  }

  function _previewScript(scriptIndex) {
    const script = state.scripts[scriptIndex];
    if (!script) return;

    if (state.images.length === 0) {
      alert('Upload images first');
      return;
    }

    const opts = _getCompositorOpts();
    const slideCount = script.texts.length;

    // Reset rotation index for this preview
    const savedIndex = state.imageRotationIndex;
    state.imageRotationIndex = scriptIndex * slideCount;

    const images = _assignImagesForSlideshow(slideCount);
    state.imageRotationIndex = savedIndex;

    if (!images) {
      alert('Not enough images in library');
      return;
    }

    const canvases = Compositor.compositeBatch(images, script.texts, opts);
    _renderPreviews([{ name: `preview_${scriptIndex + 1}`, canvases, scriptId: script.id }]);
  }

  // ─── COMPOSITING ──────────────────────────────────────────────
  function _bindCompositeAll() {
    $('btnCompositeAll').addEventListener('click', () => {
      if (state.scripts.length === 0) { alert('Generate scripts first'); return; }
      if (state.images.length === 0) { alert('Upload images first'); return; }
      _compositeAll();
    });
  }

  function _compositeAll() {
    const opts = _getCompositorOpts();
    state.slideshows = [];

    // Reset rotation so assignment is deterministic
    state.imageRotationIndex = 0;

    state.scripts.forEach((script, i) => {
      const slideCount = script.texts.length;
      const images = _assignImagesForSlideshow(slideCount);
      if (!images) return;

      // Store images + texts (not canvases) so we can re-composite per format during export
      state.slideshows.push({
        id: i,
        name: `slideshow_${String(i + 1).padStart(3, '0')}`,
        images,
        texts: script.texts,
        scriptId: script.id,
        scriptIndex: i
      });
    });

    // Preview in TikTok format
    const previewSlideshows = state.slideshows.map(s => ({
      ...s,
      canvases: Compositor.compositeBatch(s.images, s.texts, { ...opts, format: 'tiktok' })
    }));

    _renderPreviews(previewSlideshows);
    _updateBatchCount();
    $('btnExportAll').disabled = false;
  }

  function _getCompositorOpts() {
    return {
      fontFamily: $('fontFamily').value,
      fontSize: parseInt($('fontSize').value) || 42,
      textColor: $('textColor').value,
      strokeColor: $('strokeColor').value,
      strokeWidth: parseInt($('strokeWidth').value) || 3,
      position: $('textPosition').value,
      gradientBg: true
    };
  }

  function _getSelectedFormats() {
    const formats = [];
    if ($('fmtTiktok').checked) formats.push('tiktok');
    if ($('fmtInstagram').checked) formats.push('instagram');
    return formats.length > 0 ? formats : ['tiktok'];
  }

  // ─── PREVIEW RENDERING ────────────────────────────────────────
  function _renderPreviews(slideshows) {
    const grid = $('previewGrid');
    const emptyState = $('emptyState');
    if (emptyState) emptyState.remove();

    grid.innerHTML = '';

    slideshows.forEach(slideshow => {
      const section = document.createElement('div');
      section.className = 'mb-6';

      const title = document.createElement('h3');
      title.className = 'text-sm font-semibold text-gray-400 mb-3';
      title.textContent = slideshow.name;
      section.appendChild(title);

      const slidesRow = document.createElement('div');
      slidesRow.className = 'flex gap-3 overflow-x-auto pb-2';

      slideshow.canvases.forEach((canvas, i) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'flex-shrink-0 group relative';

        // Scale down for preview (show at ~150px wide)
        const previewCanvas = document.createElement('canvas');
        const scale = 150 / canvas.width;
        previewCanvas.width = 150;
        previewCanvas.height = canvas.height * scale;
        const pctx = previewCanvas.getContext('2d');
        pctx.drawImage(canvas, 0, 0, previewCanvas.width, previewCanvas.height);

        previewCanvas.className = 'rounded-lg border border-dark-600 hover:border-accent transition cursor-pointer';
        previewCanvas.title = `Slide ${i + 1}`;

        // Click to view full size
        previewCanvas.addEventListener('click', () => {
          _showFullPreview(canvas);
        });

        const label = document.createElement('div');
        label.className = 'text-[10px] text-gray-600 text-center mt-1';
        label.textContent = i === 0 ? 'HOOK' : i === slideshow.canvases.length - 1 ? 'CTA' : `${i + 1}`;

        wrapper.appendChild(previewCanvas);
        wrapper.appendChild(label);
        slidesRow.appendChild(wrapper);
      });

      section.appendChild(slidesRow);

      // Export button for this slideshow
      const exportBtn = document.createElement('button');
      exportBtn.className = 'mt-2 bg-dark-700 hover:bg-dark-600 text-gray-300 px-3 py-1.5 rounded text-xs border border-dark-600 transition';
      exportBtn.textContent = 'Export This Slideshow';
      exportBtn.addEventListener('click', async () => {
        exportBtn.disabled = true;
        exportBtn.textContent = 'Exporting...';
        try {
          await _exportSingleSlideshow(slideshow);
        } catch (err) {
          alert(`Export error: ${err.message}`);
        } finally {
          exportBtn.disabled = false;
          exportBtn.textContent = 'Export This Slideshow';
        }
      });
      section.appendChild(exportBtn);

      grid.appendChild(section);
    });
  }

  /**
   * Export a single slideshow as a ZIP with all selected formats.
   * Re-composites per format to avoid distortion.
   */
  async function _exportSingleSlideshow(slideshow) {
    const formats = _getSelectedFormats();
    const opts = _getCompositorOpts();
    const zip = new JSZip();

    for (const fmt of formats) {
      const canvases = Compositor.compositeBatch(slideshow.images, slideshow.texts, { ...opts, format: fmt });
      const fmtFolder = zip.folder(fmt);
      for (let i = 0; i < canvases.length; i++) {
        const blob = await Compositor.canvasToBlob(canvases[i]);
        fmtFolder.file(`slide_${String(i + 1).padStart(2, '0')}.png`, blob);
      }
    }

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, `${slideshow.name}.zip`);
  }

  /**
   * Export all slideshows as a single ZIP with all selected formats.
   * Re-composites per format to avoid distortion.
   */
  async function _exportBatch(slideshows) {
    const formats = _getSelectedFormats();
    const opts = _getCompositorOpts();
    const zip = new JSZip();

    let totalSlides = 0;
    slideshows.forEach(s => { totalSlides += s.texts.length * formats.length; });
    let processed = 0;

    for (const fmt of formats) {
      const fmtFolder = zip.folder(fmt);

      for (const slideshow of slideshows) {
        const canvases = Compositor.compositeBatch(slideshow.images, slideshow.texts, { ...opts, format: fmt });
        const slideFolder = fmtFolder.folder(slideshow.name);

        for (let i = 0; i < canvases.length; i++) {
          const blob = await Compositor.canvasToBlob(canvases[i]);
          slideFolder.file(`slide_${String(i + 1).padStart(2, '0')}.png`, blob);
          processed++;
          const pct = Math.round((processed / totalSlides) * 100);
          $('progressFill').style.width = `${pct}%`;
          $('progressText').textContent = `${pct}%`;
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

  function _showFullPreview(canvas) {
    // Create a modal overlay with the full-size preview
    const overlay = document.createElement('div');
    overlay.className = 'fixed inset-0 bg-black/80 flex items-center justify-center z-50 cursor-pointer';
    overlay.addEventListener('click', () => overlay.remove());

    const img = document.createElement('img');
    img.src = canvas.toDataURL('image/png');
    img.className = 'max-h-[90vh] max-w-[90vw] rounded-lg shadow-2xl';
    overlay.appendChild(img);

    document.body.appendChild(overlay);
  }

  // ─── EXPORT ───────────────────────────────────────────────────
  function _bindExportAll() {
    $('btnExportAll').addEventListener('click', async () => {
      if (state.slideshows.length === 0) { alert('No slideshows to export'); return; }

      $('btnExportAll').disabled = true;
      $('btnExportAll').textContent = 'Exporting...';
      $('progressBar').classList.remove('hidden');

      try {
        await _exportBatch(state.slideshows);
      } catch (err) {
        alert(`Export error: ${err.message}`);
      } finally {
        $('btnExportAll').disabled = false;
        $('btnExportAll').textContent = 'Export All';
        $('progressBar').classList.add('hidden');
      }
    });
  }

  // ─── MISC ─────────────────────────────────────────────────────
  function _updateBatchCount() {
    $('batchCount').textContent = `${state.slideshows.length} slideshows queued`;
  }

  function _bindStyleChanges() {
    ['fontFamily', 'fontSize', 'textColor', 'strokeColor', 'strokeWidth', 'textPosition'].forEach(id => {
      $(id).addEventListener('change', () => {
        if (state.slideshows.length > 0) {
          _compositeAll();
        }
      });
    });
  }

  // ─── BOOT ──────────────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', init);

  return { state };

})();
