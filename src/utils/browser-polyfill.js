/**
 * Cross-Browser API Compatibility Layer
 * Provides unified API access for Chrome and Firefox
 * 
 * Usage:
 *   import { runtime, storage, tabs } from './browser-polyfill.js';
 *   runtime.sendMessage(...);  // Works in both Chrome and Firefox
 */

// Detect browser environment
const isFirefox = typeof browser !== 'undefined' && typeof browser.runtime !== 'undefined';
const isChrome = typeof chrome !== 'undefined' && typeof chrome.runtime !== 'undefined';

// Use browser namespace if available (Firefox), otherwise chrome (Chrome/Edge)
const browserAPI = isFirefox ? browser : (isChrome ? chrome : null);

if (!browserAPI) {
  throw new Error('Browser API not available. This extension requires Chrome or Firefox.');
}

// Export browser detection
export { isFirefox, isChrome };

// Export commonly used APIs with cross-browser support
export const runtime = browserAPI.runtime;
export const storage = browserAPI.storage;
export const tabs = browserAPI.tabs;
export const scripting = browserAPI.scripting;
export const notifications = browserAPI.notifications;
export const alarms = browserAPI.alarms;

// Export the full browser API for advanced usage
export const browser = browserAPI;

// Default export for convenience
export default browserAPI;
