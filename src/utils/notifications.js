/**
 * CodeSync Chrome Notifications Manager
 * Displays system notifications for sync events
 */
import { logger } from './logger.js';

export class NotificationManager {
  constructor() {
    this.notificationId = 0;
  }

  /**
   * Show success notification
   */
  async showSuccess({ title, filePath, commitSha, repository }) {
    const notifId = `codesync_success_${this.notificationId++}`;
    
    const options = {
      type: 'basic',
      iconUrl: chrome.runtime.getURL('assets/icons/icon128.png'),
      title: '🎉 CodeSync - Successfully Committed!',
      message: `Problem: ${title}\nFile: ${filePath}\nRepository: ${repository}`,
      priority: 1,
      requireInteraction: false
    };

    if (commitSha) {
      options.contextMessage = `Commit: ${commitSha.substring(0, 7)}`;
    }

    try {
      await chrome.notifications.create(notifId, options);
      
      // Auto-clear after 8 seconds
      setTimeout(() => {
        chrome.notifications.clear(notifId);
      }, 8000);
      
      logger.info(`Success notification shown for ${title}`);
    } catch (err) {
      logger.error('Failed to show notification', err);
    }
  }

  /**
   * Show upload in progress notification
   */
  async showUploading({ title }) {
    const notifId = `codesync_uploading_${this.notificationId++}`;
    
    const options = {
      type: 'basic',
      iconUrl: chrome.runtime.getURL('assets/icons/icon128.png'),
      title: '⏳ CodeSync - Syncing to GitHub...',
      message: `Uploading solution for: ${title}`,
      priority: 0,
      requireInteraction: false
    };

    try {
      await chrome.notifications.create(notifId, options);
      
      // Auto-clear after 4 seconds (will be replaced by success/error)
      setTimeout(() => {
        chrome.notifications.clear(notifId);
      }, 4000);
    } catch (err) {
      logger.error('Failed to show notification', err);
    }
  }

  /**
   * Show error notification
   */
  async showError({ title, error, willRetry = false }) {
    const notifId = `codesync_error_${this.notificationId++}`;
    
    const options = {
      type: 'basic',
      iconUrl: chrome.runtime.getURL('assets/icons/icon128.png'),
      title: willRetry ? '⚠️ CodeSync - Retry Scheduled' : '❌ CodeSync - Sync Failed',
      message: `Problem: ${title}\n${error}`,
      priority: 2,
      requireInteraction: false
    };

    try {
      await chrome.notifications.create(notifId, options);
      
      // Keep error notifications longer
      setTimeout(() => {
        chrome.notifications.clear(notifId);
      }, 12000);
      
      logger.error(`Error notification shown for ${title}: ${error}`);
    } catch (err) {
      logger.error('Failed to show notification', err);
    }
  }

  /**
   * Show authentication required notification
   */
  async showAuthRequired() {
    const notifId = `codesync_auth_${this.notificationId++}`;
    
    const options = {
      type: 'basic',
      iconUrl: chrome.runtime.getURL('assets/icons/icon128.png'),
      title: '🔐 CodeSync - Authentication Required',
      message: 'GitHub token expired or invalid. Click to reconnect.',
      priority: 2,
      requireInteraction: true,
      buttons: [
        { title: 'Open Settings' }
      ]
    };

    try {
      await chrome.notifications.create(notifId, options);
      
      // Listen for button click
      const listener = (clickedId, buttonIndex) => {
        if (clickedId === notifId && buttonIndex === 0) {
          chrome.runtime.openOptionsPage();
          chrome.notifications.onButtonClicked.removeListener(listener);
        }
      };
      
      chrome.notifications.onButtonClicked.addListener(listener);
      
      logger.warn('Authentication required notification shown');
    } catch (err) {
      logger.error('Failed to show notification', err);
    }
  }

  /**
   * Show auto-sync disabled notification
   */
  async showAutoSyncDisabled({ title }) {
    const notifId = `codesync_disabled_${this.notificationId++}`;
    
    const options = {
      type: 'basic',
      iconUrl: chrome.runtime.getURL('assets/icons/icon128.png'),
      title: 'ℹ️ CodeSync - Auto-Sync Disabled',
      message: `Submission detected for "${title}" but auto-sync is disabled. Enable in settings.`,
      priority: 0,
      requireInteraction: false
    };

    try {
      await chrome.notifications.create(notifId, options);
      
      setTimeout(() => {
        chrome.notifications.clear(notifId);
      }, 6000);
    } catch (err) {
      logger.error('Failed to show notification', err);
    }
  }

  /**
   * Show duplicate skipped notification
   */
  async showDuplicateSkipped({ title }) {
    const notifId = `codesync_dupe_${this.notificationId++}`;
    
    const options = {
      type: 'basic',
      iconUrl: chrome.runtime.getURL('assets/icons/icon128.png'),
      title: 'ℹ️ CodeSync - Already Synced',
      message: `"${title}" has already been synchronized to GitHub.`,
      priority: 0,
      requireInteraction: false
    };

    try {
      await chrome.notifications.create(notifId, options);
      
      setTimeout(() => {
        chrome.notifications.clear(notifId);
      }, 5000);
    } catch (err) {
      logger.error('Failed to show notification', err);
    }
  }

  /**
   * Clear all CodeSync notifications
   */
  async clearAll() {
    try {
      const notifications = await chrome.notifications.getAll();
      for (const id of Object.keys(notifications)) {
        if (id.startsWith('codesync_')) {
          await chrome.notifications.clear(id);
        }
      }
    } catch (err) {
      logger.error('Failed to clear notifications', err);
    }
  }
}
