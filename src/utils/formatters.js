/**
 * CodeSync Formatters
 * Formats file paths, folder names, commit messages, and encodings.
 * Generates root-level problem folders: "{questionNumber}. {problemTitle}/Solution.java"
 */
import { LANGUAGE_METADATA } from './constants.js';

export function padQuestionId(id, length = 4) {
  if (!id) return '0000';
  const numeric = String(id).replace(/[^0-9]/g, '');
  return numeric ? numeric.padStart(length, '0') : String(id);
}

/**
 * Sanitizes problem title strictly for filesystem and Git path safety.
 * Preserves original spacing, casing, punctuation, and wording.
 * Only removes characters invalid in git/filesystem paths (such as slashes / and \).
 */
export function sanitizeTitle(title) {
  if (!title || typeof title !== 'string') return '';
  return title
    .replace(/[\\/]/g, ' ')          // Forward/backward slashes would create unexpected subdirectories
    .replace(/[\x00-\x1f\x7f]/g, '') // Control characters
    .replace(/\s+/g, ' ')            // Normalize multiple consecutive spaces
    .trim();
}

/**
 * Generates folder name in the exact format:
 * "{questionFrontendId}. {problemTitle}"
 * e.g. "100. Same Tree", "1. Two Sum", "3. Longest Substring Without Repeating Characters"
 */
export function formatProblemFolderName(questionFrontendId, title, titleSlug) {
  const qNum = String(questionFrontendId !== undefined && questionFrontendId !== null ? questionFrontendId : '').trim();
  if (!qNum || qNum === '0') {
    throw new Error('Valid LeetCode question number is required for folder generation.');
  }

  let cleanTitle = sanitizeTitle(title);
  if (!cleanTitle && titleSlug) {
    // Derive from titleSlug if title is missing: "same-tree" -> "Same Tree"
    cleanTitle = titleSlug
      .split('-')
      .map(part => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }

  if (!cleanTitle) {
    throw new Error('Problem title is required for folder generation.');
  }

  return `${qNum}. ${cleanTitle}`;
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

/**
 * Generates root-level path: "{questionNumber}. {problemTitle}/Solution.java"
 * Does NOT create Easy/, Medium/, or Hard/ parent directories.
 */
export function generateProblemPath({ questionFrontendId, title, titleSlug, lang, customFilename = null }) {
  const folderName = formatProblemFolderName(questionFrontendId, title, titleSlug);
  const filename = getFilenameForLanguage(lang, customFilename);
  return `${folderName}/${filename}`;
}

/**
 * Legacy path generator for backward compatibility checks
 */
export function generateLegacyProblemPath({ questionFrontendId, title, titleSlug, difficulty, lang }) {
  const diffFolder = normalizeDifficulty(difficulty);
  const paddedId = padQuestionId(questionFrontendId);
  const slug = (titleSlug || title || 'problem')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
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
