export const TYPES = Object.freeze([
  { id: 'reminder', label: 'Напоминание' },
  { id: 'failed', label: 'Неуспешная оплата' },
  { id: 'cancelled', label: 'Отмена' },
  { id: 'receipt', label: 'Квитанция' },
].map(Object.freeze));

export const FIELDS = Object.freeze({
  senderName: { label: 'Имя отправителя', kind: 'text', maxLength: 80 },
  senderEmail: { label: 'Email отправителя', kind: 'email', maxLength: 254 },
  title: { label: 'Заголовок', kind: 'text', maxLength: 120 },
  subtitle: { label: 'Подзаголовок', kind: 'textarea', maxLength: 600 },
  support: { label: 'Текст поддержки', kind: 'textarea', maxLength: 600 },
  footer: { label: 'Текст футера', kind: 'textarea', maxLength: 600 },
  merchantLogo: { label: 'Логотип мерчанта', kind: 'image' },
  providerLogo: { label: 'Логотип платёжной системы', kind: 'image' },
  canvasColor: { label: 'Фон письма', kind: 'color' },
  frameColor: { label: 'Фон блока с текстом', kind: 'color' },
  unsubscribeText: { label: 'Текст отписки', kind: 'text', maxLength: 120 },
  unsubscribeUrl: { label: 'Ссылка для отписки', kind: 'url', maxLength: 2048 },
  buttonText: { label: 'Текст кнопки', kind: 'text', maxLength: 100 },
  buttonColor: { label: 'Цвет кнопки', kind: 'color' },
});

const SHARED_CONFIG = Object.freeze({
  senderName: 'ТЕСТ',
  senderEmail: 'hello@test.example',
  support: 'Если у вас есть вопросы, напишите нам на support@test.example.',
  footer: 'Вы получили это письмо, потому что оформили подписку в ТЕСТ.',
  merchantLogo: '',
  providerLogo: '',
  canvasColor: '#f0f3f8',
  frameColor: '#ffffff',
});

export const THEMES = Object.freeze([
  { id: 'light', label: 'Светлая', canvasColor: '#f0f3f8', frameColor: '#ffffff', accent: '#4055e7' },
  { id: 'lavender', label: 'Лавандовая', canvasColor: '#f2effa', frameColor: '#fdfcff', accent: '#6544b3' },
  { id: 'warm', label: 'Тёплая', canvasColor: '#fbf1e7', frameColor: '#fffdf9', accent: '#a94b26' },
].map(Object.freeze));

export const PROVIDER_LOGO_MODES = Object.freeze([
  { id: 'default', label: 'CloudPayments' },
  { id: 'hidden', label: 'Без логотипа' },
  { id: 'custom', label: 'Свой логотип' },
].map(Object.freeze));

export const BRAND_FIELDS = Object.freeze({
  senderName: FIELDS.senderName,
  merchantLogo: FIELDS.merchantLogo,
  providerLogoMode: { label: 'Логотип платёжной системы', kind: 'select' },
  providerLogo: FIELDS.providerLogo,
  theme: { label: 'Тема оформления', kind: 'theme' },
  canvasColor: FIELDS.canvasColor,
  frameColor: FIELDS.frameColor,
  accent: { label: 'Акцентный цвет', kind: 'color' },
  supportContact: { label: 'Контакт поддержки', kind: 'text', maxLength: 2048 },
  signature: { label: 'Подпись', kind: 'textarea', maxLength: 600 },
});

export function defaultBrand() {
  return {
    senderName: SHARED_CONFIG.senderName,
    merchantLogo: SHARED_CONFIG.merchantLogo,
    providerLogoMode: PROVIDER_LOGO_MODES[0].id,
    providerLogo: SHARED_CONFIG.providerLogo,
    theme: THEMES[0].id,
    canvasColor: '',
    frameColor: '',
    accent: THEMES[0].accent,
    supportContact: 'support@test.example',
    signature: SHARED_CONFIG.footer,
  };
}

const UNSUBSCRIBE = Object.freeze({
  unsubscribeText: 'Отключить регулярные платежи',
  unsubscribeUrl: '',
});

const TEMPLATE_CONFIG = Object.freeze({
  reminder: Object.freeze({
    title: 'Скоро продлим подписку',
    subtitle: 'Оплата пройдёт автоматически. Пожалуйста, убедитесь, что на карте достаточно средств.',
    ...UNSUBSCRIBE,
  }),
  failed: Object.freeze({
    title: 'Не удалось оплатить подписку',
    subtitle: 'Проверьте баланс карты или попробуйте оплатить подписку ещё раз.',
    ...UNSUBSCRIBE,
    buttonText: 'Оплатить сейчас',
    buttonColor: '#4055e7',
  }),
  cancelled: Object.freeze({
    title: 'Подписка отменена',
    subtitle: 'Автоматическое продление отключено. Новых списаний по этой подписке не будет.',
  }),
  receipt: Object.freeze({
    title: 'Квитанция об оплате',
    subtitle: 'Спасибо за оплату. Сохраняем для вас детали платежа.',
  }),
});

const COMMON_RECORD = Object.freeze({
  description: 'Подписка ТЕСТ',
  amount: '990,00 ₽',
  card: '•••• 4829',
  paymentSystem: 'Мир',
});

export const DEMO_DATA = Object.freeze({
  reminder: Object.freeze({
    ...COMMON_RECORD,
    scheduledDate: '15 декабря 2026',
    unsubscribeUrl: 'https://test.example/subscriptions',
  }),
  failed: Object.freeze({
    ...COMMON_RECORD,
    error: 'Недостаточно средств',
    retryDate: '18 декабря 2026',
    paymentUrl: 'https://test.example/pay/retry',
    unsubscribeUrl: 'https://test.example/subscriptions',
  }),
  cancelled: Object.freeze({
    ...COMMON_RECORD,
  }),
  receipt: Object.freeze({
    ...COMMON_RECORD,
    paymentDate: '8 декабря 2026, 12:45',
    orderNumber: 'LM-10432',
    authCode: '523701',
    affiliationId: '62103647',
    transactionId: '2301786421',
    subscriptionId: 'sub_690315',
    reference: '617603480215',
    installment: '',
  }),
});

const COMMON_ROWS = Object.freeze([
  { key: 'description', label: 'Назначение платежа' },
  { key: 'amount', label: 'Сумма' },
  { key: 'card', label: 'Карта' },
]);

const TEMPLATE_ROWS = Object.freeze({
  reminder: Object.freeze([...COMMON_ROWS, { key: 'scheduledDate', label: 'Дата списания' }]),
  failed: Object.freeze([...COMMON_ROWS, { key: 'error', label: 'Причина отказа' }]),
  cancelled: COMMON_ROWS,
  receipt: Object.freeze([
    ...COMMON_ROWS,
    { key: 'installment', label: 'Платёж по рассрочке', optional: true },
    { key: 'paymentDate', label: 'Дата оплаты' },
    { key: 'orderNumber', label: 'Номер заказа' },
    { key: 'transactionId', label: 'Номер транзакции' },
    { key: 'authCode', label: 'Код авторизации' },
    { key: 'affiliationId', label: 'Идентификатор точки' },
    { key: 'subscriptionId', label: 'Номер подписки' },
    { key: 'reference', label: 'Номер ссылки (RRN)' },
  ]),
});

const COMMON_COLORS = Object.freeze([
  { key: 'merchantName', label: 'Название мерчанта', default: '#28324c' },
  { key: 'providerName', label: 'Название платёжной системы', default: '#243754' },
  { key: 'title', label: 'Заголовок', default: '#17243a' },
  { key: 'subtitle', label: 'Подзаголовок', default: '#4b5e86' },
  { key: 'support', label: 'Текст поддержки', default: '#56647b' },
  { key: 'footer', label: 'Текст футера', default: '#61708a' },
]);

function templateType(type) {
  return Object.hasOwn(TEMPLATE_ROWS, type) ? type : TYPES[0].id;
}

export function fieldsFor(type) {
  return [...Object.keys(SHARED_CONFIG), ...Object.keys(TEMPLATE_CONFIG[templateType(type)])];
}

export function textColors(type) {
  const id = templateType(type);
  const rows = TEMPLATE_ROWS[id].flatMap(({ key, label }) => {
    const fields = [
      { key: `${key}Label`, label: `${label} · подпись`, default: '#52617a' },
      { key, label: `${label} · значение`, default: key === 'error' ? '#ba3947' : '#17243a' },
    ];
    if (key === 'card') fields.push({ key: 'paymentSystem', label: 'Карта · платёжная система', default: '#17243a' });
    return fields;
  });
  if (id === 'failed') rows.push(
    { key: 'buttonText', label: 'Текст кнопки', default: '#ffffff' },
    { key: 'retryLabel', label: 'Следующая попытка · подпись', default: '#56647b' },
    { key: 'retryDate', label: 'Следующая попытка · дата', default: '#17243a' },
  );
  if (id === 'reminder' || id === 'failed') rows.push(
    { key: 'unsubscribeText', label: 'Ссылка для отписки', default: '#364dc9' },
  );
  return [...COMMON_COLORS, ...rows].map(field => ({ ...field }));
}

export function defaultConfig(type) {
  const id = templateType(type);
  return {
    ...SHARED_CONFIG,
    ...TEMPLATE_CONFIG[id],
    colors: Object.fromEntries(textColors(id).map(({ key, default: color }) => [key, color])),
  };
}

function cleanText(value, fallback, maxLength) {
  if (typeof value !== 'string') return fallback;
  return value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').slice(0, maxLength);
}

function cleanColor(value, fallback) {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : fallback;
}

function httpsUrl(value) {
  if (typeof value !== 'string' || value.length > 2048 || !/^https:\/\//i.test(value)) return '';
  try {
    const url = new URL(value);
    return url.hostname && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}

function imageSource(value) {
  if (typeof value !== 'string') return '';
  const source = value.trim();
  if (source.length < 1_500_000 && /^data:image\/(?:png|jpeg|gif|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(source)) {
    return source;
  }
  return httpsUrl(source);
}

export function sanitizeConfig(type, candidate) {
  const result = defaultConfig(type);
  if (!candidate || typeof candidate !== 'object') return result;
  for (const key of fieldsFor(type)) {
    const { kind, maxLength } = FIELDS[key];
    const value = candidate[key];
    if (kind === 'color') result[key] = cleanColor(value, result[key]);
    else if (kind === 'image') result[key] = imageSource(value);
    else if (kind === 'url') result[key] = httpsUrl(value);
    else {
      result[key] = cleanText(value, result[key], maxLength);
      if (kind === 'text' || kind === 'email') result[key] = result[key].replace(/[\r\n]/g, ' ');
    }
  }
  for (const key of Object.keys(result.colors)) {
    result.colors[key] = cleanColor(candidate.colors?.[key], result.colors[key]);
  }
  if (result.senderEmail === 'hello@lumi.example') result.senderEmail = SHARED_CONFIG.senderEmail;
  return result;
}

const EMAIL_ADDRESS = /^[a-z\d.!#$%&'*+/=?^_`{|}~-]+@[a-z\d-]+(?:\.[a-z\d-]+)+$/i;

function normalizedContact(value) {
  const contact = value.trim();
  return httpsUrl(contact) || (contact.length <= 254 && EMAIL_ADDRESS.test(contact) ? contact : '');
}

const LEGACY_DEMO_BRAND = Object.freeze({
  senderName: 'Луми',
  supportContact: 'support@lumi.example',
  signature: 'Вы получили это письмо, потому что оформили подписку в Луми.',
});

function inheritedProviderLogo(configs, activeType) {
  const activeLogo = imageSource(configs?.[templateType(activeType)]?.providerLogo);
  return activeLogo || TYPES.map(({ id }) => imageSource(configs?.[id]?.providerLogo)).find(Boolean) || '';
}

export function sanitizeBrand(candidate, { legacyConfigs, activeType } = {}) {
  const defaults = defaultBrand();
  const settings = candidate && typeof candidate === 'object' ? candidate : {};
  const theme = THEMES.find(({ id }) => id === settings.theme) ?? THEMES[0];
  const mode = PROVIDER_LOGO_MODES.find(({ id }) => id === settings.providerLogoMode)?.id;
  const providerLogo = imageSource(settings.providerLogo) || (mode ? '' : inheritedProviderLogo(legacyConfigs, activeType));
  const merchantLogo = imageSource(settings.merchantLogo);
  const stockIdentity = !Object.hasOwn(settings, 'providerLogoMode') && !merchantLogo
    && Object.entries(LEGACY_DEMO_BRAND).every(([key, value]) => settings[key] === value);
  const identity = stockIdentity ? defaults : settings;
  return {
    senderName: cleanText(identity.senderName, defaults.senderName, BRAND_FIELDS.senderName.maxLength).replace(/[\r\n]/g, ' '),
    merchantLogo,
    providerLogoMode: mode ?? (providerLogo ? 'custom' : defaults.providerLogoMode),
    providerLogo,
    theme: theme.id,
    canvasColor: cleanColor(settings.canvasColor, ''),
    frameColor: cleanColor(settings.frameColor, ''),
    accent: cleanColor(settings.accent, theme.accent),
    supportContact: normalizedContact(cleanText(identity.supportContact, defaults.supportContact, BRAND_FIELDS.supportContact.maxLength)),
    signature: cleanText(identity.signature, defaults.signature, BRAND_FIELDS.signature.maxLength),
  };
}

function themePalette(brand) {
  const preset = THEMES.find(({ id }) => id === brand.theme);
  return {
    ...preset,
    canvasColor: brand.canvasColor || preset.canvasColor,
    frameColor: brand.frameColor || preset.frameColor,
    accent: brand.accent,
  };
}

export function resolvedTheme(brand) {
  return themePalette(sanitizeBrand(brand));
}

function colorChannels(color) {
  return color.slice(1).match(/.{2}/g).map(channel => Number.parseInt(channel, 16));
}

function similarTheme(config) {
  const canvas = colorChannels(config.canvasColor);
  const frame = colorChannels(config.frameColor);
  const difference = (color, target) => colorChannels(color)
    .reduce((distance, channel, index) => distance + (channel - target[index]) ** 2, 0);
  return [...THEMES].sort((a, b) => (
    difference(a.canvasColor, canvas) + difference(a.frameColor, frame)
    - difference(b.canvasColor, canvas) - difference(b.frameColor, frame)
  ))[0];
}

function extractContact(message) {
  const url = message.match(/https:\/\/[^\s<>]+/i)?.[0].replace(/[.,;:!?)]*$/, '') ?? '';
  const email = message.match(/[a-z\d.!#$%&'*+/=?^_`{|}~-]+@[a-z\d-]+(?:\.[a-z\d-]+)+/i)?.[0] ?? '';
  return normalizedContact(url) || normalizedContact(email);
}

/** Use the active template to initialize shared settings from a v1 draft. */
export function migrateBrand(configs, fallbackType = TYPES[0].id) {
  if (!configs || typeof configs !== 'object') return defaultBrand();
  const type = templateType(fallbackType);
  const config = sanitizeConfig(type, configs[type]);
  const failed = sanitizeConfig('failed', configs.failed);
  const defaults = defaultConfig(type);
  const legacyLink = config.colors.unsubscribeText;
  const accent = legacyLink && legacyLink !== defaults.colors.unsubscribeText ? legacyLink : failed.buttonColor;
  const theme = similarTheme(config);
  return sanitizeBrand({
    senderName: config.senderName,
    merchantLogo: config.merchantLogo,
    theme: theme.id,
    canvasColor: config.canvasColor === theme.canvasColor ? '' : config.canvasColor,
    frameColor: config.frameColor === theme.frameColor ? '' : config.frameColor,
    accent,
    supportContact: extractContact(config.support),
    signature: config.footer,
  }, { legacyConfigs: configs, activeType: type });
}

function linearChannel(channel) {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function displayChannel(value, round) {
  const channel = value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055;
  return Math.max(0, Math.min(255, round(channel * 255))).toString(16).padStart(2, '0');
}

function luminance([red, green, blue]) {
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function colorLuminance(color) {
  return luminance(colorChannels(color).map(linearChannel));
}

const TEXT_CONTRAST = 4.5;

function readableColor(color, backgroundLuminance) {
  const channels = colorChannels(color).map(linearChannel);
  const foreground = luminance(channels);
  const maxDark = (backgroundLuminance + 0.05) / TEXT_CONTRAST - 0.05;
  const minLight = (backgroundLuminance + 0.05) * TEXT_CONTRAST - 0.05;
  if (foreground <= maxDark || foreground >= minLight) return color;

  const darken = maxDark >= 0 && (minLight > 1 || foreground - maxDark <= minLight - foreground);
  const change = darken
    ? channel => displayChannel(channel * (maxDark / foreground), Math.floor)
    : channel => displayChannel(channel + (1 - channel) * ((minLight - foreground) / (1 - foreground)), Math.ceil);
  return `#${channels.map(change).join('')}`;
}

function blendSurface(surface, foreground, weight) {
  const text = colorChannels(foreground);
  return `#${colorChannels(surface).map((value, index) => (
    Math.round(value * (1 - weight) + text[index] * weight).toString(16).padStart(2, '0')
  )).join('')}`;
}

function styledConfig(type, config, brand) {
  const theme = themePalette(brand);
  const colors = defaultConfig(type).colors;
  const frameLuminance = colorLuminance(theme.frameColor);
  const canvasLuminance = colorLuminance(theme.canvasColor);
  for (const [key, color] of Object.entries(colors)) {
    const outsideFrame = key === 'providerName' || key === 'footer';
    colors[key] = readableColor(color, outsideFrame ? canvasLuminance : frameLuminance);
  }
  const linkColor = readableColor(brand.accent, frameLuminance);
  colors.supportLink = linkColor;
  if (Object.hasOwn(colors, 'unsubscribeText')) colors.unsubscribeText = linkColor;
  if (Object.hasOwn(colors, 'buttonText')) {
    colors.buttonText = 1.05 / (colorLuminance(brand.accent) + 0.05) >= TEXT_CONTRAST ? '#ffffff' : '#000000';
  }
  return {
    ...config,
    senderName: brand.senderName.trim() || SHARED_CONFIG.senderName,
    merchantLogo: brand.merchantLogo,
    providerLogoMode: brand.providerLogoMode,
    providerLogo: brand.providerLogoMode === 'custom' ? brand.providerLogo : '',
    canvasColor: theme.canvasColor,
    frameColor: theme.frameColor,
    dividerColor: blendSurface(theme.frameColor, colors.title, 0.12),
    support: brand.supportContact ? `Поддержка · ${brand.supportContact}` : '',
    footer: brand.signature,
    ...(type === 'failed' ? { buttonColor: brand.accent } : {}),
    colors,
  };
}

/** Apply shared formatting to a template without changing its content settings. */
export function applyBrand(type, candidate, brand) {
  const id = templateType(type);
  return styledConfig(id, sanitizeConfig(id, candidate), sanitizeBrand(brand));
}

const OWNED_FIELDS = Object.freeze({
  reminder: Object.freeze([{ key: 'unsubscribeUrl', label: 'Системная ссылка для отписки' }]),
  failed: Object.freeze([
    { key: 'retryDate', label: 'Следующая попытка' },
    { key: 'paymentUrl', label: 'Ссылка повторной оплаты' },
    { key: 'unsubscribeUrl', label: 'Системная ссылка для отписки' },
  ]),
  cancelled: Object.freeze([]),
  receipt: Object.freeze([]),
});

function dataValue(record, key) {
  const value = record?.[key];
  return typeof value === 'string' || typeof value === 'number' ? String(value) : '';
}

export function lockedFields(type, data) {
  const id = templateType(type);
  const record = data === undefined ? DEMO_DATA[id] : data;
  return [
    ...TEMPLATE_ROWS[id],
    { key: 'paymentSystem', label: 'Платёжная система' },
    ...OWNED_FIELDS[id],
  ].filter(({ key, optional }) => !optional || dataValue(record, key))
    .map(({ key, label }) => ({ key, label, value: dataValue(record, key) }));
}

const CHARACTERS = Object.freeze({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' });

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, character => CHARACTERS[character]);
}

function escapeSettings(value) {
  return escapeHtml(value).replace(/\{/g, '&#123;').replace(/\}/g, '&#125;');
}

function lineBreaks(value, escape = escapeHtml) {
  return escape(value).replace(/\r\n|\r|\n/g, '<br>');
}

function previewTarget(preview, { edit, color, locked }) {
  if (!preview) return '';
  const attribute = (name, value) => (value ? ` data-${name}="${value}"` : '');
  return attribute('edit', edit) + attribute('color', color) + attribute('locked', locked)
    + (locked ? ' title="Данные из системы"' : '');
}

function coloredText(config, color, text, target, element = 'span', style = '') {
  return `<${element}${target} style="color:${config.colors[color]};${style}">${lineBreaks(text)}</${element}>`;
}

function logo({ kind, image, config, preview }) {
  const merchant = kind === 'merchant';
  const field = merchant ? 'merchantLogo' : 'providerLogo';
  const color = merchant ? 'merchantName' : 'providerName';
  const name = merchant ? config.senderName.trim() || SHARED_CONFIG.senderName : 'CloudPayments';
  const target = previewTarget(preview, { edit: field, color });
  if (image) {
    const fallback = merchant ? 'Логотип мерчанта' : 'Логотип платёжной системы';
    const height = merchant ? '52px' : '23px';
    return `<span${target}><img src="${escapeSettings(image)}" alt="${fallback}" style="display:inline-block;vertical-align:middle;border:0;width:auto;height:auto;max-height:${height};max-width:135px;color:${config.colors[color]};font-size:12px;"></span>`;
  }
  const accent = config.colors.supportLink ?? '#4055e7';
  const icon = merchant
    ? `<span aria-hidden="true" style="color:${accent};font-size:26px;margin-right:5px;vertical-align:-1px;">✦</span>`
    : '<span aria-hidden="true" style="display:inline-block;background:#638bd3;border-radius:50%;color:#fff;font-size:14px;font-weight:700;line-height:20px;text-align:center;width:20px;margin-right:6px;vertical-align:middle;">∕∕</span>';
  const size = merchant ? '25px' : '13px';
  return `<span${target} style="display:inline-block;color:${config.colors[color]};font-size:${size};font-weight:700;line-height:1.28;overflow-wrap:anywhere;">${icon}${escapeSettings(name)}</span>`;
}

function paymentValues({ key, label }, config, record, preview, exportTemplate, size) {
  const labelKey = `${key}Label`;
  const labelTarget = previewTarget(preview, { color: labelKey, locked: key });
  const valueTarget = previewTarget(preview, { color: key, locked: key });
  const valueStyle = `font-weight:700;font-size:${size};`;
  let value = coloredText(config, key, recordText(record, key, exportTemplate), valueTarget, 'span', valueStyle);
  if (key === 'card') {
    const paymentSystemTarget = previewTarget(preview, { color: 'paymentSystem', locked: 'paymentSystem' });
    const name = recordText(record, 'paymentSystem', exportTemplate, '');
    if (name) value = coloredText(config, 'paymentSystem', name, paymentSystemTarget, 'span', valueStyle) + ' ' + value;
  }
  return { label: coloredText(config, labelKey, label, labelTarget), value };
}

function paymentGrid(rows, config, record, preview, exportTemplate, size = '15px') {
  if (!rows.length) return '';
  const width = Math.floor(100 / rows.length);
  const cells = rows.map((row, index) => {
    const values = paymentValues(row, config, record, preview, exportTemplate, size);
    const right = index === rows.length - 1 ? '0' : '12px';
    return `<td width="${width}%" valign="top" style="padding:0 ${right} 0 0;overflow-wrap:anywhere;">
      <div style="font-size:12px;line-height:17px;margin:0 0 4px;">${values.label}</div>
      <div style="line-height:20px;">${values.value}</div>
    </td>`;
  }).join('');
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="width:100%;border-spacing:0;table-layout:fixed;"><tr>${cells}</tr></table>`;
}

function additionalDetails(id, config, record, preview, exportTemplate) {
  if (id !== 'receipt') return '';
  const excluded = ['description', 'amount', 'card', 'paymentDate', 'installment'];
  const receiptRows = TEMPLATE_ROWS[id].filter(({ key }) => !excluded.includes(key));
  const grids = [];
  for (let index = 0; index < receiptRows.length; index += 3) {
    const row = paymentGrid(receiptRows.slice(index, index + 3), config, record, preview, exportTemplate, '13px');
    grids.push(`<div style="margin-top:11px;">${row}</div>`);
  }
  if (exportTemplate || dataValue(record, 'installment')) {
    const row = TEMPLATE_ROWS.receipt.find(({ key }) => key === 'installment');
    const grid = paymentGrid([row], config, record, preview, exportTemplate, '13px');
    const markup = `<div style="margin-top:11px;">${grid}</div>`;
    grids.push(exportTemplate ? `{{#payment.installment}}${markup}{{/payment.installment}}` : markup);
  }
  return `<div style="margin-top:17px;border-top:1px solid ${config.dividerColor ?? '#e5eaf2'};">${grids.join('')}</div>`;
}

function recordText(record, key, exportTemplate, fallback = '—') {
  return exportTemplate ? `{{payment.${key}}}` : dataValue(record, key) || fallback;
}

function recordUrl(record, key, exportTemplate) {
  return exportTemplate ? `{{payment.${key}}}` : httpsUrl(dataValue(record, key));
}

function buttonBlock(config, record, preview, exportTemplate) {
  const paymentUrl = recordUrl(record, 'paymentUrl', exportTemplate);
  const tag = paymentUrl ? 'a' : 'span';
  const link = paymentUrl ? ` href="${escapeHtml(paymentUrl)}"` : '';
  const label = config.buttonText.trim() || TEMPLATE_CONFIG.failed.buttonText;
  const retryDate = recordText(record, 'retryDate', exportTemplate, '');
  const retryLabel = coloredText(config, 'retryLabel', 'Следующая попытка списания', previewTarget(preview, { color: 'retryLabel', locked: 'retryDate' }));
  const retryValue = coloredText(config, 'retryDate', retryDate, previewTarget(preview, { color: 'retryDate', locked: 'retryDate' }), 'strong');
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="width:100%;margin:16px 0 0;border-spacing:0;"><tr><td align="center" bgcolor="${config.buttonColor}" style="background-color:${config.buttonColor};border-radius:8px;">
          <${tag}${link}${previewTarget(preview, { edit: 'buttonText', color: 'buttonText' })} style="display:block;padding:11px 20px;color:${config.colors.buttonText};font-size:14px;line-height:20px;font-weight:700;text-decoration:none;overflow-wrap:anywhere;">${escapeSettings(label)}</${tag}>
        </td></tr></table>${retryDate ? `<p style="margin:14px 0 0;font-size:13px;line-height:20px;">${retryLabel} ${retryValue}</p>` : ''}`;
}

function unsubscribeBlock(config, record, preview, exportTemplate) {
  const url = config.unsubscribeUrl || recordUrl(record, 'unsubscribeUrl', exportTemplate);
  const tag = url ? 'a' : 'span';
  const link = url ? ` href="${config.unsubscribeUrl ? escapeSettings(url) : escapeHtml(url)}"` : '';
  const label = config.unsubscribeText.trim() || UNSUBSCRIBE.unsubscribeText;
  return `<p style="margin:15px 0 0;line-height:19px;"><${tag}${link}${previewTarget(preview, { edit: 'unsubscribeText', color: 'unsubscribeText' })} style="font-size:13px;color:${config.colors.unsubscribeText};text-decoration:underline;">${escapeSettings(label)}</${tag}></p>`;
}

function supportBlock(config, brand, preview) {
  const style = `margin:15px 0 0;font-size:13px;line-height:20px;color:${config.colors.support};`;
  if (!brand) {
    const target = previewTarget(preview, { edit: 'support', color: 'support' });
    return `<p${target} style="${style}">${lineBreaks(config.support, escapeSettings)}</p>`;
  }
  const contact = brand.supportContact;
  if (!contact) return '';
  const href = httpsUrl(contact) || `mailto:${encodeURIComponent(contact).replace('%40', '@')}`;
  const target = previewTarget(preview, { edit: 'supportContact' });
  return `<p${target} style="${style}">Поддержка · <a href="${escapeSettings(href)}" style="color:${config.colors.supportLink};text-decoration:underline;">${escapeSettings(contact)}</a></p>`;
}

/**
 * Renderer for a designer preview or downstream email service. Supply trusted, preformatted
 * payment fields separately as options.data. The default record is for a demo only.
 * options.brand applies one organization-wide appearance and support contact.
 * exportTemplate emits illustrative payment tokens for systems that use Mustache interpolation.
 */
export function renderEmail(type, candidate, { preview = false, data, exportTemplate = false, brand } = {}) {
  const id = templateType(type);
  const settings = sanitizeConfig(id, candidate);
  const branding = brand === undefined ? null : sanitizeBrand(brand);
  const config = branding ? styledConfig(id, settings, branding) : settings;
  const providerVisible = config.providerLogoMode !== 'hidden' && (config.providerLogoMode !== 'custom' || config.providerLogo);
  const record = data === undefined ? DEMO_DATA[id] : data;
  const target = (edit, color) => previewTarget(preview, { edit, color });
  const block = id === 'failed' ? buttonBlock(config, record, preview, exportTemplate) : '';
  const unsubscribe = id === 'reminder' || id === 'failed' ? unsubscribeBlock(config, record, preview, exportTemplate) : '';
  const rows = TEMPLATE_ROWS[id];
  const description = paymentGrid(rows.slice(0, 1), config, record, preview, exportTemplate, '14px');
  const summaryKeys = ['amount', 'card', 'error', 'paymentDate'];
  const summary = paymentGrid(rows.filter(({ key }) => summaryKeys.includes(key)), config, record, preview, exportTemplate);
  const scheduledDate = rows.find(row => row.key === 'scheduledDate');
  const schedule = scheduledDate && paymentValues(scheduledDate, config, record, preview, exportTemplate, '13px');
  const receiptDetails = additionalDetails(id, config, record, preview, exportTemplate);
  const baseFont = 'Arial,Helvetica,sans-serif';
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>${escapeSettings(config.title)}</title>
  <style>
    @media screen and (max-width: 430px) {
      .email-gutter { padding: 14px 10px !important; }
      .email-pad { padding-left: 20px !important; padding-right: 20px !important; }
      .email-title { font-size: 24px !important; }
    }${preview ? `
    [data-edit], [data-color] { cursor:pointer; }
    [data-edit]:hover, [data-locked]:hover { outline:1px dashed #5162e5;outline-offset:3px;border-radius:3px; }
    [data-locked] { cursor:help; }
    [data-color="descriptionLabel"][data-locked]::after { content:"🔒︎"; margin-left:5px; font-size:11px; }
    .email-gutter { padding-top: 16px !important; padding-bottom: 18px !important; }` : ''}
  </style>
</head>
<body style="margin:0;padding:0;background-color:${config.canvasColor};font-family:${baseFont};-webkit-text-size-adjust:100%;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="${config.canvasColor}" style="width:100%;background-color:${config.canvasColor};border-spacing:0;">
    <tr><td class="email-gutter" align="center" style="padding:28px 20px;">
      <!--[if mso]><table role="presentation" width="520" cellspacing="0" cellpadding="0"><tr><td><![endif]-->
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="width:100%;max-width:520px;border-spacing:0;font-family:${baseFont};overflow-wrap:anywhere;">
        ${providerVisible ? `<tr><td align="left" style="padding:0 2px 12px;">${logo({ kind: 'provider', image: config.providerLogo, config, preview })}</td></tr>` : ''}
        <tr><td bgcolor="${config.frameColor}" style="background-color:${config.frameColor};border:1px solid ${config.dividerColor ?? '#e6ebf3'};border-radius:12px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="width:100%;border-spacing:0;font-family:${baseFont};">
            <tr><td class="email-pad" style="padding:21px 28px 20px;">
              <div style="text-align:center;margin:0 0 12px;">${logo({ kind: 'merchant', image: config.merchantLogo, config, preview })}</div>
              <h1 class="email-title"${target('title', 'title')} style="margin:0;text-align:center;color:${config.colors.title};font-size:28px;font-weight:700;line-height:1.18;letter-spacing:-.65px;">${lineBreaks(config.title, escapeSettings)}</h1>
              <p${target('subtitle', 'subtitle')} style="margin:9px 0 ${schedule ? '11px' : '17px'};text-align:center;font-size:14px;line-height:20px;color:${config.colors.subtitle};">${lineBreaks(config.subtitle, escapeSettings)}</p>
              ${schedule ? `<p style="margin:0 0 15px;text-align:center;font-size:13px;line-height:19px;">${schedule.label} · ${schedule.value}</p>` : ''}
              <div style="padding:12px 0 13px;border-top:1px solid ${config.dividerColor ?? '#e5eaf2'};border-bottom:1px solid ${config.dividerColor ?? '#e5eaf2'};">
                ${description}
                <div style="margin-top:12px;">${summary}</div>
              </div>
              ${block}
              ${unsubscribe}
              ${supportBlock(config, branding, preview)}
              ${receiptDetails}
            </td></tr>
          </table>
        </td></tr>
        ${config.footer ? `<tr><td style="padding:11px 2px 0;"><p${target(branding ? 'signature' : 'footer', 'footer')} style="margin:0;font-size:11px;line-height:17px;color:${config.colors.footer};">${lineBreaks(config.footer, escapeSettings)}</p></td></tr>` : ''}
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td></tr>
  </table>
</body>
</html>`;
}
