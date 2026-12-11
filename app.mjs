import {
  TYPES, THEMES, PROVIDER_LOGO_MODES, FIELDS, BRAND_FIELDS, applyBrand, defaultBrand, defaultConfig,
  fieldsFor, lockedFields, migrateBrand, renderEmail, resolvedTheme, sanitizeBrand, sanitizeConfig,
} from './email.mjs';

const icons = {
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  upload: '<path d="M12 15V3m-5 5 5-5 5 5M4 16v4h16v-4"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16"/>',
  eye: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 6-3 7-3 8h18c0-1-3-2-3-8m-8 12a2.5 2.5 0 0 0 4 0"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5m0 4h.01"/>',
  cancel: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/>',
  receipt: '<path d="M6 3h12v18l-3-1.6-3 1.6-3-1.6L6 21V3Zm3 5h6m-6 4h6m-6 4h4"/>',
  sliders: '<path d="M4 7h3m4 0h9M4 17h9m4 0h3"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
  reset: '<path d="M4 12a8 8 0 1 1 2.3 5.7M4 5v7h7"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>',
  monitor: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4m-4 0h8"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
};

const typeInfo = {
  reminder: { icon: 'bell', description: 'Перед продлением' },
  failed: { icon: 'alert', description: 'Если списание не прошло' },
  cancelled: { icon: 'cancel', description: 'После отключения' },
  receipt: { icon: 'receipt', description: 'После оплаты' },
};

const storageKey = 'subscription-email-builder.v2';
const previousStorageKey = 'subscription-email-builder.v1';
const templateFields = ['title', 'subtitle', 'buttonText', 'unsubscribeText'];
const byId = id => document.getElementById(id);
const templates = byId('templates');
const editor = byId('editor');
const tabs = byId('editor-tabs');
const frame = byId('mail-preview');
const letter = byId('letter');
const previewArea = byId('preview-area');
const menu = byId('export-menu');
const dialog = byId('replace-dialog');
const fileInput = byId('import');

function escape(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}

function readSaved(key) {
  try { return JSON.parse(localStorage.getItem(key)); }
  catch { return null; }
}

function cleanTemplates(candidate) {
  return Object.fromEntries(TYPES.map(({ id }) => [id, sanitizeConfig(id, candidate?.[id])]));
}

const previous = readSaved(storageKey) ?? readSaved(previousStorageKey);
let activeType = TYPES.find(({ id }) => id === previous?.activeType)?.id ?? TYPES[0].id;
let activeTab = 'brand';
let configs = cleanTemplates(previous?.templates);
let brand = previous?.version === 1
  ? migrateBrand(configs, activeType)
  : sanitizeBrand(previous?.brand, { legacyConfigs: configs, activeType });
let saved = settingsState();
let previewTimer;
let frameMarkup;
let frameObserver;
let toastTimer;
const logoRequests = new Map();
const backgroundFields = ['canvasColor', 'frameColor'];

function notice(message) {
  const toast = byId('notice');
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3500);
}

function settingsState() {
  return JSON.stringify({ brand, configs });
}

function updateStatus() {
  const dirty = settingsState() !== saved;
  const status = byId('save-status');
  status.dataset.dirty = dirty;
  status.textContent = dirty ? 'Есть изменения' : '';
}

function selectType(type) {
  activeType = type;
  for (const button of templates.querySelectorAll('button')) {
    const selected = button.dataset.type === type;
    button.setAttribute('aria-selected', selected);
    button.tabIndex = selected ? 0 : -1;
  }
  byId('workspace').setAttribute('aria-labelledby', `template-${type}`);
  renderEditor();
  editor.scrollTop = 0;
  previewArea.scrollTop = 0;
  renderPreview();
}

function selectTab(tab) {
  if (activeTab === tab) return;
  activeTab = tab;
  for (const button of tabs.querySelectorAll('button')) {
    const selected = button.dataset.tab === tab;
    button.setAttribute('aria-selected', selected);
    button.tabIndex = selected ? 0 : -1;
  }
  editor.setAttribute('aria-labelledby', `tab-${tab}`);
  renderEditor();
  editor.scrollTop = 0;
}

function keyboardTabs(event, root, key, select) {
  const buttons = Array.from(root.querySelectorAll('button[role="tab"]'));
  const index = buttons.indexOf(event.target);
  if (index < 0) return;
  const target = { ArrowRight: (index + 1) % buttons.length, ArrowLeft: (index - 1 + buttons.length) % buttons.length, Home: 0, End: buttons.length - 1 }[event.key];
  if (target === undefined) return;
  event.preventDefault();
  buttons[target].focus();
  select(buttons[target].dataset[key]);
}

function fieldError(key, value) {
  if (key !== 'supportContact' || !value.trim() || sanitizeBrand({ supportContact: value }).supportContact) return '';
  return 'Укажите email или HTTPS-ссылку на поддержку.';
}

const fieldHints = { supportContact: 'Email или HTTPS-ссылка.', signature: 'Короткий текст внизу письма.' };

function field(key, shared = false) {
  if (!shared && !fieldsFor(activeType).includes(key)) return '';
  const { label, kind, maxLength } = (shared ? BRAND_FIELDS : FIELDS)[key];
  const value = (shared ? brand : configs[activeType])[key];
  const attrs = `id="field-${key}" data-field="${key}" maxlength="${maxLength}" aria-describedby="hint-${key}"${shared ? ' data-shared' : ''}`;
  const error = fieldError(key, value);
  const hint = error || fieldHints[key] || '';
  const control = kind === 'textarea'
    ? `<textarea rows="2" ${attrs}>\n${escape(value)}</textarea>`
    : `<input ${attrs} type="text" value="${escape(value)}" ${key === 'supportContact' ? 'spellcheck="false"' : ''} ${error ? 'aria-invalid="true"' : ''}>`;
  return `<div class="field"><label for="field-${key}">${escape(label)}</label>${control}<span id="hint-${key}" class="field-hint ${error ? 'field-error' : ''}" ${hint ? '' : 'hidden'}>${escape(hint)}</span></div>`;
}

function colorField(key, label, color, canReset = false) {
  return `<div class="field" data-brand-color="${key}">
    <div class="color-label"><label for="field-${key}">${label}</label>
      ${canReset ? `<button type="button" class="link-button" data-reset-color="${key}" aria-label="${label} — вернуть цвет темы" ${brand[key] ? '' : 'hidden'}>Цвет темы</button>` : ''}
    </div>
    <span class="color-pair"><input id="field-${key}" type="color" value="${color}" data-picker><input type="text" spellcheck="false" maxlength="7" value="${color.toUpperCase()}" data-hex aria-label="${label} в HEX"></span>
  </div>`;
}

function themeField() {
  return `<fieldset class="theme-field"><legend>Тема</legend><div class="theme-options">${THEMES.map(({ id, label, canvasColor, frameColor }) => `
    <label class="theme-option">
      <input type="radio" name="theme" value="${id}" ${id === brand.theme ? 'checked' : ''}>
      <span class="theme-tile"><span class="theme-swatch" style="background:${canvasColor};--theme-frame:${frameColor}" aria-hidden="true"></span>${label}</span>
    </label>`).join('')}</div></fieldset>`;
}

function backgroundControls(open) {
  const { canvasColor, frameColor } = resolvedTheme(brand);
  return `<details class="advanced-background" id="advanced-background" ${open ? 'open' : ''}>
    <summary>Настроить фон вручную</summary>
    <p class="field-hint">Свои цвета применяются поверх темы.</p>
    ${colorField('canvasColor', 'Фон письма', canvasColor, true)}
    ${colorField('frameColor', 'Фон блока с текстом', frameColor, true)}
  </details>`;
}

const logoInputId = key => key === 'merchantLogo' ? 'logo-file' : 'provider-logo-file';

function logoField(key, label, linkOpen = false) {
  const value = brand[key];
  const uploaded = value.startsWith('data:');
  return `<div class="field" data-logo-field="${key}">
    ${label ? `<span class="field-title">${label}</span>` : ''}
    <div class="logo-actions">
      <button class="button secondary" id="field-${key}" data-upload="${key}" type="button">${icon('upload')}${uploaded ? 'Заменить файл' : 'Загрузить файл'}</button>
      <button class="button secondary" data-clear-logo="${key}" type="button" ${value ? '' : 'hidden'}>Убрать логотип</button>
      <input type="file" id="${logoInputId(key)}" data-logo-file="${key}" accept="image/png,image/jpeg,image/gif,image/webp" hidden>
      <span class="field-hint">${uploaded ? 'Файл загружен.' : 'PNG, JPG, GIF или WebP до 450 КБ.'}</span>
    </div>
    <details class="logo-link" ${linkOpen || (value && !uploaded) ? 'open' : ''}>
      <summary>Указать ссылку на логотип</summary>
      <input type="url" maxlength="2048" value="${uploaded ? '' : escape(value)}" placeholder="https://…" data-logo-url="${key}" aria-label="HTTPS-ссылка на логотип" aria-describedby="logo-error-${key}">
      <span class="field-hint field-error" id="logo-error-${key}" hidden></span>
    </details>
  </div>`;
}

function providerLogoField(linkOpen) {
  return `<div class="field">
    <label for="provider-logo-mode">Логотип платёжного сервиса</label>
    <select id="provider-logo-mode">${PROVIDER_LOGO_MODES.map(({ id, label }) => `<option value="${id}" ${id === brand.providerLogoMode ? 'selected' : ''}>${label}</option>`).join('')}</select>
  </div>${brand.providerLogoMode === 'custom' ? logoField('providerLogo', '', linkOpen) : ''}`;
}

function section(title, content) {
  return `<section class="editor-group"><h3>${title}</h3>${content}</section>`;
}

function renderEditor() {
  const reset = byId('reset');
  const resetLabel = activeTab === 'brand' ? 'Восстановить исходные настройки бренда' : 'Восстановить исходный текст письма';
  reset.hidden = activeTab === 'data';
  reset.title = resetLabel;
  reset.setAttribute('aria-label', resetLabel);
  if (activeTab === 'brand') {
    const detailsOpen = key => editor.querySelector(`[data-logo-field="${key}"] details`)?.open;
    editor.innerHTML = `<p class="editor-note">Эти настройки применяются ко всем письмам.</p>`
      + section('Отправитель и логотипы', field('senderName', true) + logoField('merchantLogo', 'Логотип мерчанта', detailsOpen('merchantLogo')) + providerLogoField(detailsOpen('providerLogo')))
      + section('Оформление', themeField() + colorField('accent', 'Акцентный цвет', brand.accent) + backgroundControls(byId('advanced-background')?.open))
      + section('Контакты и подпись', field('supportContact', true) + field('signature', true));
    return;
  }
  if (activeTab === 'content') {
    const name = TYPES.find(({ id }) => id === activeType).label;
    editor.innerHTML = `<p class="editor-note">Изменения применяются к выбранному письму.</p>`
      + section(escape(name), field('title') + field('subtitle'));
    const links = field('buttonText') + field('unsubscribeText');
    if (links) editor.insertAdjacentHTML('beforeend', section('Ссылки и кнопки', links));
    return;
  }
  editor.innerHTML = `<p class="data-note">${icon('lock')}<span>Данные подставляются из системы. Здесь показан пример операции.</span></p>
    <dl class="data-list">${lockedFields(activeType).map(({ key, label, value }) => `<div class="data-row" data-record="${escape(key)}"><dt>${escape(label)}</dt><dd>${escape(value || '—')}</dd></div>`).join('')}</dl>`;
}

function renderPreview() {
  clearTimeout(previewTimer);
  const config = applyBrand(activeType, configs[activeType], brand);
  byId('envelope-subject').textContent = config.title || 'Без темы';
  byId('envelope-from').textContent = [config.senderName, config.senderEmail].filter(Boolean).join(' · ') || 'Отправитель не указан';
  const markup = renderEmail(activeType, configs[activeType], { preview: true, brand });
  if (markup !== frameMarkup) {
    frameMarkup = markup;
    frame.srcdoc = markup;
  }
}

function changed() {
  updateStatus();
  clearTimeout(previewTimer);
  previewTimer = setTimeout(renderPreview, 70);
}

function focusField(key) {
  if (!Object.hasOwn(BRAND_FIELDS, key) && !templateFields.includes(key)) return;
  selectTab(Object.hasOwn(BRAND_FIELDS, key) ? 'brand' : 'content');
  const control = byId(`field-${key}`) ?? (key === 'providerLogo' ? byId('provider-logo-mode') : null);
  if (control) {
    control.focus({ preventScroll: true });
    control.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
}

frame.addEventListener('load', () => {
  const doc = frame.contentDocument;
  if (!doc?.body) return;
  frameObserver?.disconnect();
  const resize = () => {
    const height = `${Math.max(320, Math.ceil(doc.body.getBoundingClientRect().height))}px`;
    if (frame.style.height !== height) frame.style.height = height;
  };
  frameObserver = new ResizeObserver(resize);
  frameObserver.observe(doc.body);
  resize();
  doc.addEventListener('click', event => {
    if (event.target.closest('a')) event.preventDefault();
    const editable = event.target.closest('[data-edit]');
    const record = event.target.closest('[data-locked]');
    if (editable) focusField(editable.dataset.edit);
    else if (record) {
      selectTab('data');
      const row = Array.from(editor.querySelectorAll('[data-record]')).find(el => el.dataset.record === record.dataset.locked);
      if (row) {
        editor.querySelector('.is-highlighted')?.classList.remove('is-highlighted');
        row.classList.add('is-highlighted');
        row.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }
  });
});

editor.addEventListener('input', event => {
  const input = event.target;
  if (input.dataset.field) {
    const key = input.dataset.field;
    const target = input.hasAttribute('data-shared') ? brand : configs[activeType];
    target[key] = input.value;
    const error = fieldError(key, input.value);
    input.setAttribute('aria-invalid', Boolean(error));
    const hint = byId(`hint-${key}`);
    hint.textContent = error || fieldHints[key] || '';
    hint.hidden = !hint.textContent;
    hint.classList.toggle('field-error', Boolean(error));
    changed();
    return;
  }
  if (!input.matches('[data-picker], [data-hex]')) return;
  const field = input.closest('[data-brand-color]');
  const color = input.value;
  const isValid = /^#[0-9a-f]{6}$/i.test(color);
  input.setAttribute('aria-invalid', !isValid);
  if (!isValid) return;
  const key = field.dataset.brandColor;
  brand[key] = color.toLowerCase();
  syncColorField(key, color);
  changed();
});

function syncColorField(key, color) {
  const field = editor.querySelector(`[data-brand-color="${key}"]`);
  const picker = field.querySelector('[data-picker]');
  const hex = field.querySelector('[data-hex]');
  picker.value = color;
  hex.value = color.toUpperCase();
  hex.removeAttribute('aria-invalid');
  const reset = field.querySelector('[data-reset-color]');
  if (reset) reset.hidden = !brand[key];
}

editor.addEventListener('focusout', event => {
  const input = event.target;
  if (!input.matches('[data-hex]') || input.getAttribute('aria-invalid') !== 'true') return;
  input.value = input.closest('.color-pair').querySelector('[data-picker]').value.toUpperCase();
  input.removeAttribute('aria-invalid');
  notice('Введите цвет из шести HEX-цифр, например #6142D4.');
});

editor.addEventListener('change', event => {
  const input = event.target;
  if (input.name === 'theme') {
    brand.theme = input.value;
    const theme = resolvedTheme(brand);
    for (const key of backgroundFields) syncColorField(key, theme[key]);
    changed();
    return;
  }
  if (input.id === 'provider-logo-mode') {
    brand.providerLogoMode = input.value;
    renderEditor();
    byId('provider-logo-mode').focus({ preventScroll: true });
    changed();
    return;
  }
  const urlKey = input.dataset.logoUrl;
  if (urlKey) {
    const value = sanitizeBrand({ ...brand, [urlKey]: input.value.trim() })[urlKey];
    const hint = byId(`logo-error-${urlKey}`);
    if (input.value.trim() && !value) {
      hint.textContent = 'Для логотипа укажите корректный HTTPS-адрес.';
      hint.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      return;
    }
    logoRequests.delete(urlKey);
    brand[urlKey] = value;
    input.value = value;
    input.removeAttribute('aria-invalid');
    hint.hidden = true;
    editor.querySelector(`[data-clear-logo="${urlKey}"]`).hidden = !value;
    changed();
    return;
  }
  const fileKey = input.dataset.logoFile;
  if (!fileKey) return;
  const file = input.files?.[0];
  if (!file) return;
  if (!/^image\/(png|jpeg|gif|webp)$/.test(file.type) || file.size > 450 * 1024) {
    input.value = '';
    notice('Выберите PNG, JPG, GIF или WebP размером до 450 КБ.');
    return;
  }
  const request = Symbol(fileKey);
  logoRequests.set(fileKey, request);
  const reader = new FileReader();
  reader.addEventListener('loadend', () => {
    if (logoRequests.get(fileKey) !== request) return;
    logoRequests.delete(fileKey);
    const value = sanitizeBrand({ ...brand, [fileKey]: reader.result })[fileKey];
    if (!value) { notice('Не удалось загрузить логотип.'); return; }
    brand[fileKey] = value;
    if (activeTab === 'brand') renderEditor();
    changed();
  });
  reader.readAsDataURL(file);
});

editor.addEventListener('click', event => {
  const upload = event.target.closest('[data-upload]');
  const clear = event.target.closest('[data-clear-logo]');
  const reset = event.target.closest('[data-reset-color]');
  if (upload) byId(logoInputId(upload.dataset.upload)).click();
  if (clear) {
    const key = clear.dataset.clearLogo;
    logoRequests.delete(key);
    brand[key] = '';
    renderEditor();
    byId(`field-${key}`).focus({ preventScroll: true });
    changed();
  }
  if (reset) {
    const key = reset.dataset.resetColor;
    brand[key] = '';
    syncColorField(key, resolvedTheme(brand)[key]);
    byId(`field-${key}`).focus({ preventScroll: true });
    changed();
  }
});

function validate() {
  if (logoRequests.size) {
    notice('Дождитесь загрузки логотипа.');
    return false;
  }
  const badContact = fieldError('supportContact', brand.supportContact);
  if (badContact) {
    focusField('supportContact');
    notice(badContact);
    return false;
  }
  const invalidLogo = editor.querySelector('[data-logo-url][aria-invalid="true"]');
  if (invalidLogo) {
    invalidLogo.focus();
    notice('Исправьте адрес логотипа.');
    return false;
  }
  return true;
}

function backup() {
  return { version: 2, activeType, brand: sanitizeBrand(brand), templates: cleanTemplates(configs) };
}

function save() {
  if (!validate()) return;
  const snapshot = backup();
  try {
    localStorage.setItem(storageKey, JSON.stringify(snapshot));
    configs = snapshot.templates;
    brand = snapshot.brand;
    saved = settingsState();
    updateStatus();
    renderEditor();
    renderPreview();
    notice('Настройки сохранены в этом браузере.');
  } catch {
    notice('Хранилище браузера недоступно. Скачайте настройки через меню экспорта.');
  }
}

function download(name, content, mimeType) {
  const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

let onConfirm;
function confirmChange(title, description, label, action) {
  byId('dialog-title').textContent = title;
  byId('dialog-copy').textContent = description;
  byId('dialog-accept').textContent = label;
  onConfirm = action;
  dialog.returnValue = '';
  dialog.showModal();
}

dialog.addEventListener('close', () => {
  if (dialog.returnValue === 'confirm') onConfirm?.();
  onConfirm = undefined;
});

menu.addEventListener('click', event => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  menu.open = false;
  if (action === 'import-json') { fileInput.click(); return; }
  if (action === 'export-json') {
    if (!validate()) return;
    download('subscription-email-settings.json', JSON.stringify(backup(), null, 2), 'application/json;charset=utf-8');
    return;
  }
  if (!validate()) return;
  const template = action === 'export-html';
  const email = renderEmail(activeType, configs[activeType], { exportTemplate: template, brand });
  download(`${activeType}-${template ? 'template' : 'demo'}.html`, email, 'text/html;charset=utf-8');
});

document.addEventListener('click', event => {
  if (!menu.contains(event.target)) menu.open = false;
});
menu.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});

fileInput.addEventListener('change', async () => {
  const file = fileInput.files?.[0];
  fileInput.value = '';
  if (!file) return;
  try {
    if (file.size > 8 * 1024 * 1024) throw new Error('size');
    const json = JSON.parse(await file.text());
    const isRecord = value => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
    if (![1, 2].includes(json?.version) || !TYPES.every(({ id }) => isRecord(json.templates?.[id])) || (json.version === 2 && !isRecord(json.brand))) throw new Error('format');
    const next = cleanTemplates(json.templates);
    const nextType = TYPES.find(({ id }) => id === json.activeType)?.id ?? TYPES[0].id;
    const nextBrand = json.version === 1
      ? migrateBrand(next, nextType)
      : sanitizeBrand(json.brand, { legacyConfigs: next, activeType: nextType });
    const copy = json.version === 1
      ? 'Возьмём общие настройки бренда из последнего открытого шаблона в файле. Тексты перенесём из каждого письма. Чтобы оставить изменения в браузере, нажмите «Сохранить».'
      : 'Настройки из файла заменят бренд и тексты в редакторе. Чтобы оставить их в браузере, нажмите «Сохранить».';
    confirmChange('Загрузить настройки?', copy, 'Загрузить', () => {
      logoRequests.clear();
      configs = next;
      brand = nextBrand;
      selectType(nextType);
      updateStatus();
      notice('Настройки загружены.');
    });
  } catch {
    notice('Не удалось открыть файл. Выберите JSON, скачанный из конструктора.');
  }
});

byId('save').addEventListener('click', save);
byId('reset').addEventListener('click', () => {
  const resetBrand = activeTab === 'brand';
  const title = resetBrand ? 'Восстановить исходные настройки бренда?' : 'Восстановить исходный текст письма?';
  const copy = resetBrand ? 'Применятся исходные настройки бренда для всех писем.' : 'Применится исходный текст выбранного письма.';
  confirmChange(title, copy, 'Восстановить', () => {
    if (resetBrand) {
      logoRequests.clear();
      brand = defaultBrand();
    } else {
      const defaults = defaultConfig(activeType);
      for (const key of templateFields.filter(key => fieldsFor(activeType).includes(key))) {
        configs[activeType][key] = defaults[key];
      }
    }
    renderEditor();
    renderPreview();
    updateStatus();
    notice('Исходные настройки восстановлены.');
  });
});

byId('devices').addEventListener('click', event => {
  const selected = event.target.closest('[data-device]');
  if (!selected) return;
  letter.dataset.device = selected.dataset.device;
  for (const button of byId('devices').querySelectorAll('button')) button.setAttribute('aria-pressed', button === selected);
});

templates.innerHTML = TYPES.map(({ id, label }) => `<button type="button" class="template" id="template-${id}" data-type="${id}" role="tab" aria-controls="workspace">
  <span class="template-icon" data-icon="${typeInfo[id].icon}" aria-hidden="true"></span><span><span class="template-name">${escape(label)}</span><span class="template-description">${escape(typeInfo[id].description)}</span></span><span class="template-indicator" aria-hidden="true"></span>
</button>`).join('');

for (const node of document.querySelectorAll('[data-icon]')) node.innerHTML = icon(node.dataset.icon);
templates.addEventListener('click', event => {
  const button = event.target.closest('[data-type]');
  if (button && button.dataset.type !== activeType) selectType(button.dataset.type);
});
templates.addEventListener('keydown', event => keyboardTabs(event, templates, 'type', selectType));
tabs.addEventListener('click', event => {
  const button = event.target.closest('[data-tab]');
  if (button) selectTab(button.dataset.tab);
});
tabs.addEventListener('keydown', event => keyboardTabs(event, tabs, 'tab', selectTab));
selectType(activeType);
updateStatus();
if (previous?.version === 1) notice('Общий бренд взят из последнего открытого шаблона. Тексты всех писем перенесены.');
