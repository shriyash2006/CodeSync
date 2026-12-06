/**
 * CodeSync Storage Abstraction
 * Handles browser.storage.local with in-memory fallback for testing.
 * Cross-browser compatible (Chrome & Firefox)
 */
import { storage as browserStorage } from './browser-polyfill.js';
import { DEFAULT_CONFIG, STORAGE_KEYS } from './constants.js';

// In-memory fallback map for unit tests / non-extension environments
const memoryStore = new Map();

const hasExtensionStorage = () =>
  typeof browserStorage !== 'undefined' && browserStorage && browserStorage.local;

export const storage = {
  async get(key, defaultValue = null) {
    if (hasExtensionStorage()) {
      return new Promise((resolve) => {
        browserStorage.local.get([key], (result) => {
          const lastErr = typeof chrome !== 'undefined' && chrome.runtime ? chrome.runtime.lastError : null;
          if (lastErr) {
            resolve(defaultValue);
          } else {
            resolve(result[key] !== undefined ? result[key] : defaultValue);
          }
        });
      });
    }
    return memoryStore.has(key) ? memoryStore.get(key) : defaultValue;
  },

  async set(key, value) {
    if (hasExtensionStorage()) {
      return new Promise((resolve, reject) => {
        browserStorage.local.set({ [key]: value }, () => {
          const lastErr = typeof chrome !== 'undefined' && chrome.runtime ? chrome.runtime.lastError : null;
          if (lastErr) {
            reject(new Error(lastErr.message));
          } else {
            resolve();
          }
        });
      });
    }
    memoryStore.set(key, value);
  },

  async remove(key) {
    if (hasExtensionStorage()) {
      return new Promise((resolve, reject) => {
        browserStorage.local.remove([key], () => {
          const lastErr = typeof chrome !== 'undefined' && chrome.runtime ? chrome.runtime.lastError : null;
          if (lastErr) {
            reject(new Error(lastErr.message));
          } else {
            resolve();
          }
        });
      });
    }
    memoryStore.delete(key);
  },

  async clear() {
    if (hasExtensionStorage()) {
      return new Promise((resolve, reject) => {
        browserStorage.local.clear(() => {
          const lastErr = typeof chrome !== 'undefined' && chrome.runtime ? chrome.runtime.lastError : null;
          if (lastErr) {
            reject(new Error(lastErr.message));
          } else {
            resolve();
          }
        });
      });
    }
    memoryStore.clear();
  },

  // High-level Domain Helpers

  async getConfig() {
    const config = await this.get(STORAGE_KEYS.CONFIG, DEFAULT_CONFIG);
    return { ...DEFAULT_CONFIG, ...config };
  },

  async saveConfig(partial) {
    const current = await this.getConfig();
    const updated = { ...current, ...partial };
    await this.set(STORAGE_KEYS.CONFIG, updated);
    return updated;
  },

  async getAuthToken() {
    return this.get(STORAGE_KEYS.AUTH_TOKEN, null);
  },

  async getAuthType() {
    return this.get(STORAGE_KEYS.AUTH_TYPE, null);
  },

  async saveAuth(token, type = 'device_flow') {
    await this.set(STORAGE_KEYS.AUTH_TOKEN, token);
    await this.set(STORAGE_KEYS.AUTH_TYPE, type);
  },

  async clearAuth() {
    await this.remove(STORAGE_KEYS.AUTH_TOKEN);
    await this.remove(STORAGE_KEYS.AUTH_TYPE);
    await this.remove(STORAGE_KEYS.USER_PROFILE);
  },

  async getUserProfile() {
    return this.get(STORAGE_KEYS.USER_PROFILE, null);
  },

  async saveUserProfile(profile) {
    await this.set(STORAGE_KEYS.USER_PROFILE, profile);
  },

  async getSyncHistory() {
    return this.get(STORAGE_KEYS.SYNC_HISTORY, []);
  },

  async isSubmissionSynced(submissionId) {
    if (!submissionId) return false;
    const history = await this.getSyncHistory();
    return history.some((item) => String(item.submissionId) === String(submissionId));
  },

  async recordSync(record) {
    const history = await this.getSyncHistory();
    // Prepend to show latest first
    const updated = [record, ...history.filter(h => String(h.submissionId) !== String(record.submissionId))];
    // Keep last 100 entries
    if (updated.length > 100) updated.length = 100;
    await this.set(STORAGE_KEYS.SYNC_HISTORY, updated);

    // Update stats
    await this.updateStats(record);
    return updated;
  },

  async getSyncStats() {
    return this.get(STORAGE_KEYS.SYNC_STATS, {
      total: 0,
      easy: 0,
      medium: 0,
      hard: 0,
      lastSync: null
    });
  },

  async updateStats(record) {
    const history = await this.getSyncHistory();
    // Unique problems by questionFrontendId
    const uniqueProblems = new Map();
    for (const item of history) {
      if (item.questionFrontendId && !uniqueProblems.has(item.questionFrontendId)) {
        uniqueProblems.set(item.questionFrontendId, item.difficulty);
      }
    }

    let easy = 0;
    let medium = 0;
    let hard = 0;

    for (const diff of uniqueProblems.values()) {
      const lower = String(diff).toLowerCase();
      if (lower === 'easy') easy++;
      else if (lower === 'medium') medium++;
      else if (lower === 'hard') hard++;
    }

    const stats = {
      total: uniqueProblems.size,
      easy,
      medium,
      hard,
      lastSync: record ? record.timestamp || new Date().toISOString() : null
    };

    await this.set(STORAGE_KEYS.SYNC_STATS, stats);
    return stats;
  }
};
