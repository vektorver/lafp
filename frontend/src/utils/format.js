const UNITS = ['Б', 'КБ', 'МБ', 'ГБ'];

export function formatSize(bytes) {
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit++;
  }
  const digits = unit === 0 || value >= 10 ? 0 : 1;
  return `${value.toFixed(digits).replace('.', ',')} ${UNITS[unit]}`;
}

const dateTime = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatDateTime(value) {
  return dateTime.format(new Date(value));
}

export const ACCEPTED_EXT = ['.pdf', '.docx'];
export const MAX_FILE_SIZE = 25 * 1024 * 1024;

// Проверка файла до отправки
export function validateFile(file) {
  const name = file.name.toLowerCase();
  if (!ACCEPTED_EXT.some((ext) => name.endsWith(ext))) return 'Поддерживаются только файлы PDF и DOCX';
  if (file.size > MAX_FILE_SIZE) return 'Файл больше 25 МБ';
  return '';
}

const integer = new Intl.NumberFormat('ru-RU');

export function formatNumber(value) {
  return integer.format(value ?? 0);
}

export function formatRub(value) {
  if (value === null || value === undefined) return '—';
  const amount = Number(value);
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

// Цена тарифа: копейки только если есть
export function formatPrice(value) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value));
}
