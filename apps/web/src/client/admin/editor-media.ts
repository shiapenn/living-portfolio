import { closeHistory } from '@tiptap/pm/history';
import { attachModalController, updateStatusLine } from '../containers.js';
import type { MountedTiptapController } from './tiptap-editor.js';
import {
  getCsrfToken,
  isAllowedClientEmbedUrl,
  mapUploadErrorMessage,
  setMediaFieldError,
  type MediaUploadResponse,
} from './editor-media-helpers.js';

export interface MediaEditTarget {
  pos: number;
  nodeType: 'mediaImage' | 'mediaVideo';
  attrs: Record<string, unknown>;
}

const SPINNER_HTML =
  '<span class="lp-btn-spinner" data-busy-spinner="true" aria-hidden="true"><svg class="lp-icon lp-icon-16 lp-icon-spin lp-btn-spinner-ring" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v4"/><path d="m16.2 7.8 2.9-2.9"/><path d="M18 12h4"/><path d="m16.2 16.2 2.9 2.9"/><path d="M12 18v4"/><path d="m4.9 19.1 2.9-2.9"/><path d="M2 12h4"/><path d="m4.9 4.9 2.9 2.9"/></svg><span class="lp-btn-spinner-static">...</span></span>';

export function initEditorMedia(tiptapCtrl: MountedTiptapController): {
  openAddDialog: (kind: 'image' | 'video', triggerEl?: HTMLElement | null) => void;
  openEditDialog: (target: MediaEditTarget, triggerEl?: HTMLElement | null) => void;
  handleDroppedOrPastedFile: (file: File) => void;
} {
  const dlgEl = document.getElementById('ref-media-dialog');
  if (!dlgEl) return { openAddDialog: () => {}, openEditDialog: () => {}, handleDroppedOrPastedFile: () => {} };

  const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;
  const formWrap = dlgEl.querySelector<HTMLElement>('[data-media-dialog-form]');
  const titleEl = byId('ref-media-dialog-title');
  const previewWrap = byId('ref-media-preview-wrap');
  const previewImg = byId<HTMLImageElement>('ref-media-preview-img');
  const previewVideo = byId<HTMLVideoElement>('ref-media-preview-video');
  const previewName = byId('ref-media-preview-name');
  const replaceBtn = byId<HTMLButtonElement>('ref-media-replace-btn');
  const removeInlineBtn = byId<HTMLButtonElement>('ref-media-remove-inline');
  const videoModeWrap = byId('ref-media-video-mode-wrap');
  const modeUploadRadio = byId<HTMLInputElement>('ref-media-mode-upload');
  const modeEmbedRadio = byId<HTMLInputElement>('ref-media-mode-embed');
  const fileWrap = byId('ref-media-file-wrap');
  const fileInput = byId<HTMLInputElement>('ref-media-file');
  const fileNameEl = byId('ref-media-file-filename');
  const embedWrap = byId('ref-media-embed-wrap');
  const embedInput = byId<HTMLInputElement>('ref-media-embed-url');
  const altWrap = byId('ref-media-alt-wrap');
  const altInput = byId<HTMLInputElement>('ref-media-alt');
  const decWrap = byId('ref-media-decorative-wrap');
  const decCheck = byId<HTMLInputElement>('ref-media-decorative');
  const descWrap = byId('ref-media-description-wrap');
  const descInput = byId<HTMLInputElement>('ref-media-description');
  const captionInput = byId<HTMLInputElement>('ref-media-caption');
  const consequenceEl = byId('ref-media-consequence');
  const submitBtn = byId<HTMLButtonElement>('ref-media-submit');
  const statusEl = byId('ref-media-status');
  const editorStatusLine = byId('ref-status-line');

  const allowedHosts = (formWrap?.getAttribute('data-embed-hosts') || 'youtube-nocookie.com,player.vimeo.com')
    .split(',').map((h) => h.trim().toLowerCase()).filter(Boolean);

  let activeKind: 'image' | 'video' = 'image';
  let videoMode: 'upload' | 'embed' = 'upload';
  let editTarget: MediaEditTarget | null = null;
  let uploadedUri = '';
  let uploading = false;
  let uploadAbort: AbortController | null = null;
  let slowTimer = 0;

  const setSubmitButtonVisual = (busy: boolean, label: string) => {
    if (!submitBtn) return;
    submitBtn.removeAttribute('disabled');
    if (busy) {
      submitBtn.setAttribute('aria-busy', 'true');
      submitBtn.innerHTML = `${SPINNER_HTML}<span>${label}</span>`;
    } else {
      submitBtn.removeAttribute('aria-busy');
      submitBtn.innerHTML = `<span>${label}</span>`;
    }
  };

  const setFieldsReadOnly = (ro: boolean) => {
    for (const inp of [embedInput, altInput, descInput, captionInput]) {
      if (inp) inp.readOnly = ro;
    }
    if (decCheck) decCheck.setAttribute('aria-disabled', ro ? 'true' : 'false');
  };

  const modalCtrl = attachModalController(dlgEl, {
    onClose: () => {
      if (uploadAbort) { uploadAbort.abort(); uploadAbort = null; }
      if (slowTimer) { window.clearTimeout(slowTimer); slowTimer = 0; }
      uploading = false;
      setFieldsReadOnly(false);
      setSubmitButtonVisual(false, editTarget ? 'Save' : 'Insert');
      dlgEl.removeAttribute('data-media-state');
    },
  });

  const showFileError = (msg: string | null) => {
    setMediaFieldError(fileInput, msg, 'file-validation');
    if (msg) {
      dlgEl.setAttribute('data-media-state', 'error');
    }
  };

  const setUploadingState = (isBusy: boolean) => {
    uploading = isBusy;
    if (slowTimer) {
      window.clearTimeout(slowTimer);
      slowTimer = 0;
    }
    setFieldsReadOnly(isBusy);
    if (isBusy) {
      dlgEl.setAttribute('data-media-state', 'uploading');
      setSubmitButtonVisual(true, 'Uploading...');
      slowTimer = window.setTimeout(() => {
        if (uploading && statusEl) {
          statusEl.classList.remove('lp-is-hidden');
          updateStatusLine(statusEl, { message: 'Uploading...', tone: 'info' });
        }
      }, 1000);
    } else {
      setSubmitButtonVisual(false, editTarget ? 'Save' : 'Insert');
      if (statusEl) {
        statusEl.classList.add('lp-is-hidden');
        updateStatusLine(statusEl, { message: '', tone: 'info' });
      }
    }
  };

  const syncDecorativeUi = () => {
    const isDec = Boolean(decCheck?.checked);
    decCheck?.closest('.lp-choice')?.classList.toggle('is-selected', isDec);
    const reqStar = altWrap?.querySelector<HTMLElement>('.lp-field-required, [aria-hidden="true"]');
    if (reqStar && reqStar.textContent?.trim() === '*') {
      reqStar.classList.toggle('lp-is-hidden', isDec);
    }
    if (altInput) {
      altInput.disabled = isDec;
      altInput.required = !isDec;
      if (isDec) {
        altInput.value = '';
        setMediaFieldError(altInput, null);
      }
    }
  };

  const syncPreview = (src: string, filename?: string) => {
    const isEdit = Boolean(editTarget);
    const isImage = activeKind === 'image';
    const showPreview = isEdit && Boolean(src) && (isImage || videoMode === 'upload');
    previewWrap?.classList.toggle('lp-is-hidden', !showPreview);
    if (!showPreview) return;
    if (previewImg && previewVideo) {
      if (isImage) {
        previewImg.src = src;
        previewImg.classList.remove('lp-is-hidden');
        previewVideo.classList.add('lp-is-hidden');
      } else {
        previewVideo.src = src.includes('#') ? src : `${src}#t=0.001`;
        previewVideo.classList.remove('lp-is-hidden');
        previewImg.classList.add('lp-is-hidden');
      }
    }
    if (previewName) {
      const fallbackName = src.split('/').pop()?.split('#')[0] || 'media';
      previewName.textContent = filename || fallbackName;
    }
  };

  const syncFormLayout = () => {
    const isImage = activeKind === 'image';
    const isEdit = Boolean(editTarget);
    if (titleEl) {
      titleEl.textContent = isEdit
        ? (isImage ? 'Edit image' : 'Edit video')
        : (isImage ? 'Insert image' : 'Insert video');
    }
    setSubmitButtonVisual(false, isEdit ? 'Save' : 'Insert');
    dlgEl.setAttribute('data-media-kind', activeKind);
    dlgEl.setAttribute('data-media-mode', isEdit ? 'edit' : 'add');

    videoModeWrap?.classList.toggle('lp-is-hidden', isImage);
    altWrap?.classList.toggle('lp-is-hidden', !isImage);
    decWrap?.classList.toggle('lp-is-hidden', !isImage);
    descWrap?.classList.toggle('lp-is-hidden', isImage);

    if (fileInput) {
      fileInput.accept = isImage ? 'image/png,image/jpeg,image/webp,image/gif' : 'video/mp4,video/webm';
    }
    const showPreview = isEdit && Boolean(uploadedUri) && (isImage || videoMode === 'upload');
    const showFile = !showPreview && (isImage || videoMode === 'upload');
    const showEmbed = !isImage && videoMode === 'embed';
    fileWrap?.classList.toggle('lp-is-hidden', !showFile);
    embedWrap?.classList.toggle('lp-is-hidden', !showEmbed);
    syncPreview(uploadedUri);

    modeUploadRadio?.closest('.lp-choice')?.classList.toggle('is-selected', videoMode === 'upload');
    modeEmbedRadio?.closest('.lp-choice')?.classList.toggle('is-selected', videoMode === 'embed');

    if (consequenceEl) {
      if (!isImage && videoMode === 'embed') {
        consequenceEl.textContent = 'Visitors must click to load this video.';
        consequenceEl.classList.remove('lp-is-hidden');
      } else if (!isImage && videoMode === 'upload') {
        consequenceEl.textContent = "Video metadata isn't removed on upload.";
        consequenceEl.classList.remove('lp-is-hidden');
      } else {
        consequenceEl.classList.add('lp-is-hidden');
      }
    }
    syncDecorativeUi();
  };

  const resetErrors = () => {
    setMediaFieldError(fileInput, null, 'file-validation');
    setMediaFieldError(embedInput, null);
    setMediaFieldError(altInput, null);
    setMediaFieldError(descInput, null);
  };

  const uploadMediaFile = async (file: File): Promise<string | null> => {
    showFileError(null);
    if (uploadAbort) uploadAbort.abort();
    uploadAbort = new AbortController();
    const signal = uploadAbort.signal;
    setUploadingState(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (activeKind === 'image' && altInput?.value.trim()) {
        formData.append('alt_text', altInput.value.trim());
      } else if (activeKind === 'video' && descInput?.value.trim()) {
        formData.append('alt_text', descInput.value.trim());
      }
      if (captionInput?.value.trim()) {
        formData.append('caption', captionInput.value.trim());
      }
      const csrf = getCsrfToken();
      const res = await fetch('/api/media', {
        method: 'POST',
        credentials: 'same-origin',
        headers: csrf ? { 'X-CSRF-Token': csrf } : undefined,
        body: formData,
        signal,
      });
      let data: MediaUploadResponse | null = null;
      try {
        data = (await res.json()) as MediaUploadResponse;
      } catch {
        data = null;
      }
      setUploadingState(false);
      uploadAbort = null;
      const returnedUri = data?.uri || data?.asset?.uri;
      if (!res.ok || !returnedUri) {
        showFileError(mapUploadErrorMessage(res.status, data));
        return null;
      }
      dlgEl.setAttribute('data-media-state', editTarget ? 'edit' : 'idle');
      return returnedUri;
    } catch (err) {
      setUploadingState(false);
      uploadAbort = null;
      if ((err as { name?: string })?.name === 'AbortError') return null;
      showFileError(mapUploadErrorMessage(0, null));
      return null;
    }
  };

  const openAddDialog = (kind: 'image' | 'video', triggerEl?: HTMLElement | null) => {
    activeKind = kind;
    videoMode = 'upload';
    editTarget = null;
    uploadedUri = '';
    if (modeUploadRadio) modeUploadRadio.checked = true;
    if (modeEmbedRadio) modeEmbedRadio.checked = false;
    if (fileInput) fileInput.value = '';
    if (fileNameEl) fileNameEl.textContent = 'No file chosen';
    if (embedInput) embedInput.value = '';
    if (altInput) altInput.value = '';
    if (decCheck) decCheck.checked = false;
    if (descInput) descInput.value = '';
    if (captionInput) captionInput.value = '';
    resetErrors();
    syncFormLayout();
    dlgEl.setAttribute('data-media-state', 'idle');
    modalCtrl.open(triggerEl);
  };

  const openEditDialog = (target: MediaEditTarget, triggerEl?: HTMLElement | null) => {
    editTarget = target;
    activeKind = target.nodeType === 'mediaVideo' ? 'video' : 'image';
    videoMode = target.attrs.mode === 'embed' ? 'embed' : 'upload';
    uploadedUri = String(target.attrs.src || '');
    if (modeUploadRadio) modeUploadRadio.checked = videoMode === 'upload';
    if (modeEmbedRadio) modeEmbedRadio.checked = videoMode === 'embed';
    if (fileInput) fileInput.value = '';
    if (fileNameEl) fileNameEl.textContent = 'No file chosen';
    if (embedInput) embedInput.value = String(target.attrs.embedUrl || '');
    if (altInput) altInput.value = String(target.attrs.alt || '');
    if (decCheck) decCheck.checked = Boolean(target.attrs.decorative);
    if (descInput) descInput.value = String(target.attrs.description || '');
    if (captionInput) captionInput.value = String(target.attrs.caption || '');
    resetErrors();
    syncFormLayout();
    dlgEl.setAttribute('data-media-state', 'edit');
    modalCtrl.open(triggerEl);
  };

  const handleDroppedOrPastedFile = (file: File) => {
    const isVideo = file.type.startsWith('video/');
    openAddDialog(isVideo ? 'video' : 'image');
    if (fileNameEl) fileNameEl.textContent = file.name || 'Dropped file';
    void uploadMediaFile(file).then((uri) => {
      if (uri) {
        uploadedUri = uri;
        if (fileNameEl) fileNameEl.textContent = file.name || 'Uploaded';
        (isVideo ? descInput : altInput)?.focus();
      }
    });
  };

  replaceBtn?.addEventListener('click', () => {
    fileInput?.click();
  });

  modeUploadRadio?.addEventListener('change', () => {
    if (modeUploadRadio.checked) {
      videoMode = 'upload';
      resetErrors();
      syncFormLayout();
    }
  });
  modeEmbedRadio?.addEventListener('change', () => {
    if (modeEmbedRadio.checked) {
      videoMode = 'embed';
      resetErrors();
      syncFormLayout();
    }
  });
  decCheck?.addEventListener('change', syncDecorativeUi);
  fileInput?.addEventListener('change', () => {
    const f = fileInput.files?.[0];
    if (fileNameEl) fileNameEl.textContent = f ? f.name : 'No file chosen';
    if (f && editTarget) {
      if (previewName) previewName.textContent = f.name;
      if (previewImg && activeKind === 'image' && /^image\/(png|jpeg|webp|gif)$/i.test(f.type)) {
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = reader.result;
          if (typeof dataUrl === 'string' && /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(dataUrl)) {
            previewImg.setAttribute('src', dataUrl);
          }
        };
        reader.readAsDataURL(f);
      }
    }
    setMediaFieldError(fileInput, null, 'file-validation');
  });

  const applyNodeAttrs = (nodeType: 'mediaImage' | 'mediaVideo', attrs: Record<string, unknown>) => {
    tiptapCtrl.editor.view.dispatch(closeHistory(tiptapCtrl.editor.state.tr));
    if (editTarget) {
      const { state, dispatch } = tiptapCtrl.editor.view;
      dispatch(state.tr.setNodeMarkup(editTarget.pos, undefined, attrs));
    } else {
      const sel = tiptapCtrl.editor.state.selection as { node?: unknown; to: number };
      const chain = tiptapCtrl.editor.chain().focus();
      if (sel.node) chain.setTextSelection(sel.to);
      chain.insertContent([{ type: nodeType, attrs }, { type: 'paragraph' }]).run();
    }
    modalCtrl.close();
  };

  const handleSubmit = async () => {
    if (uploading) return;
    resetErrors();

    const caption = captionInput?.value.trim() || '';
    if (activeKind === 'image') {
      const decorative = Boolean(decCheck?.checked);
      const alt = decorative ? '' : (altInput?.value.trim() || '');
      if (!decorative && !alt) { setMediaFieldError(altInput, 'Enter alt text, or mark this image as decorative.'); altInput?.focus(); return; }
      let uri = uploadedUri;
      const picked = fileInput?.files?.[0];
      if (picked) { const resUri = await uploadMediaFile(picked); if (!resUri) return; uri = resUri; }
      if (!uri) { setMediaFieldError(fileInput, 'Choose an image file to insert.', 'file-validation'); fileInput?.focus(); return; }
      applyNodeAttrs('mediaImage', { src: uri, alt, caption, decorative });
      return;
    }

    const description = descInput?.value.trim() || '';
    if (!description) { setMediaFieldError(descInput, 'Enter a description for this video.'); descInput?.focus(); return; }
    if (videoMode === 'embed') {
      const check = isAllowedClientEmbedUrl(embedInput?.value.trim() || '', allowedHosts);
      if (!check.ok) { setMediaFieldError(embedInput, `Use a URL from an allowed host (${allowedHosts.join(', ')}).`); embedInput?.focus(); return; }
      applyNodeAttrs('mediaVideo', { mode: 'embed', src: '', embedUrl: check.url, description, caption });
      return;
    }
    let uri = uploadedUri;
    const picked = fileInput?.files?.[0];
    if (picked) { const resUri = await uploadMediaFile(picked); if (!resUri) return; uri = resUri; }
    if (!uri) { setMediaFieldError(fileInput, 'Choose a video file to upload.', 'file-validation'); fileInput?.focus(); return; }
    applyNodeAttrs('mediaVideo', { mode: 'upload', src: uri, embedUrl: '', description, caption });
  };

  submitBtn?.addEventListener('click', () => {
    void handleSubmit();
  });

  dlgEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.target as HTMLElement)?.tagName === 'INPUT') {
      const inp = e.target as HTMLInputElement;
      if (inp.type === 'text' || inp.type === 'url') {
        e.preventDefault();
        void handleSubmit();
      }
    }
  });

  removeInlineBtn?.addEventListener('click', () => {
    if (!editTarget) return;
    const pos = editTarget.pos;
    const wasImage = activeKind === 'image';
    const node = tiptapCtrl.editor.state.doc.nodeAt(pos);
    modalCtrl.close();
    if (node) {
      tiptapCtrl.editor.view.dispatch(closeHistory(tiptapCtrl.editor.state.tr));
      tiptapCtrl.editor
        .chain()
        .focus()
        .deleteRange({ from: pos, to: pos + node.nodeSize })
        .run();
      if (editorStatusLine) {
        const msg = wasImage ? 'Image removed.' : 'Video removed.';
        editorStatusLine.innerHTML = `<span>${msg}</span> <button data-c="Button" type="button" class="lp-btn lp-btn-text lp-btn-sm" id="ref-media-undo-btn"><span>Undo</span></button>`;
        editorStatusLine.classList.remove('lp-is-hidden');
        editorStatusLine.removeAttribute('hidden');
        document.getElementById('ref-media-undo-btn')?.addEventListener('click', () => {
          tiptapCtrl.editor.chain().focus().undo().run();
          updateStatusLine(editorStatusLine, { message: 'Restored.', tone: 'ok' });
        });
      }
    }
  });

  const fmtImage = document.getElementById('ref-fmt-image');
  const fmtVideo = document.getElementById('ref-fmt-video');
  fmtImage?.addEventListener('mousedown', (e) => e.preventDefault());
  fmtVideo?.addEventListener('mousedown', (e) => e.preventDefault());
  fmtImage?.addEventListener('click', () => openAddDialog('image', fmtImage));
  fmtVideo?.addEventListener('click', () => openAddDialog('video', fmtVideo));

  return { openAddDialog, openEditDialog, handleDroppedOrPastedFile };
}
