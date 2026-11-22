/**
 * CodeSync Formatters
 */
import { LANGUAGE_METADATA } from './constants.js';

export function padQuestionId(id, length = 4) {
  if (!id) return '0000';
  const numeric = String(id).replace(/[^0-9]/g, '');
  return numeric ? numeric.padStart(length, '0') : String(id);
}

export function formatTitleSlug(title, titleSlug) {
  if (title) {
    return title
      .trim()
      .replace(/[^a-zA-Z0-9\s-]/g, '')
      .split(/[\s-]+/)
      .filter(Boolean)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join('-');
  }
  if (titleSlug) {
    return titleSlug
      .split('-')
      .map(part => part.charAt(0).toUpperCase() + part.slice(1))
      .join('-');
  }
  return 'Untitled-Problem';
}

export function normalizeDifficulty(diff) {
  if (!diff) return 'Unknown';
  const lower = String(diff).toLowerCase();
  if (lower.includes('easy')) return 'Easy';
  if (lower.includes('medium')) return 'Medium';
  if (lower.includes('hard')) return 'Hard';
  return diff.charAt(0).toUpperCase() + diff.slice(1);
}

export function getFilenameForLanguage(lang, customFilename = null) {
  if (customFilename) return customFilename;
  const normalized = String(lang || 'java').toLowerCase();
  const meta = LANGUAGE_METADATA[normalized];
  if (meta && meta.defaultFilename) {
    return meta.defaultFilename;
  }
  const ext = meta ? meta.extension : 'txt';
  return `Solution.${ext}`;
}

export function generateProblemPath({ questionFrontendId, title, titleSlug, difficulty, lang }) {
  const diffFolder = normalizeDifficulty(difficulty);
  const paddedId = padQuestionId(questionFrontendId);
  const slug = formatTitleSlug(title, titleSlug);
  const folderName = `${paddedId}-${slug}`;
  const filename = getFilenameForLanguage(lang);
  return `${diffFolder}/${folderName}/${filename}`;
}

export function generateCommitMessage({ title, isUpdate = false, questionFrontendId }) {
  const cleanTitle = title || `Problem #${questionFrontendId}`;
  const action = isUpdate ? 'fix' : 'feat';
  const verb = isUpdate ? 'update' : 'add';
  return `${action}(leetcode): ${verb} ${cleanTitle} solution`;
}

/**
 * Robust UTF-8 Base64 Encoder / Decoder safe for all Unicode characters
 */
export function utf8ToBase64(str) {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(str, 'utf-8').toString('base64');
  }
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function base64ToUtf8(base64) {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(base64, 'base64').toString('utf-8');
  }
  const clean = base64.replace(/\s/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}
