/**
 * CodeSync Isolated Content Script
 * Listens for interceptor events, shows toast notifications, and dispatches to background service worker.
 */
import { MESSAGE_ACTIONS } from '../utils/constants.js';
import { LeetCodeAdapter } from '../adapters/leetcode-adapter.js';
import { SubmissionDetector } from './submission-detector.js';

(() => {
  // Prevent duplicate execution
  if (window.__codesync_content_loaded) return;
  window.__codesync_content_loaded = true;

  const leetcodeAdapter = new LeetCodeAdapter(window.fetch.bind(window));
  const detector = new SubmissionDetector({ leetcodeAdapter });

  // Floating Toast Notification System
  function showToast({ title, message, type = 'info', link = null, duration = 6000 }) {
    let container = document.getElementById('codesync-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'codesync-toast-container';
      Object.assign(container.style, {
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: '999999',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        maxWidth: '380px',
        pointerEvents: 'none',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      });
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `codesync-toast codesync-${type}`;
    Object.assign(toast.style, {
      background: type === 'error' ? '#1f1315' : type === 'success' ? '#0d1f17' : '#111827',
      border: `1px solid ${type === 'error' ? '#ef4444' : type === 'success' ? '#10b981' : '#374151'}`,
      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.4), 0 8px 10px -6px rgba(0, 0, 0, 0.3)',
      borderRadius: '8px',
      padding: '14px 16px',
      color: '#f9fafb',
      fontSize: '13px',
      lineHeight: '1.4',
      pointerEvents: 'auto',
      transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
      opacity: '0',
      transform: 'translateY(12px)'
    });

    const header = document.createElement('div');
    Object.assign(header.style, {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '4px',
      fontWeight: '600'
    });

    const titleEl = document.createElement('div');
    titleEl.textContent = title;
    titleEl.style.color = type === 'error' ? '#f87171' : type === 'success' ? '#34d399' : '#60a5fa';

    const closeBtn = document.createElement('span');
    closeBtn.textContent = '✕';
    Object.assign(closeBtn.style, {
      cursor: 'pointer',
      opacity: '0.6',
      fontSize: '12px',
      marginLeft: '8px'
    });
    closeBtn.onclick = () => removeToast(toast);

    header.appendChild(titleEl);
    header.appendChild(closeBtn);
    toast.appendChild(header);

    const msgEl = document.createElement('div');
    msgEl.textContent = message;
    msgEl.style.color = '#d1d5db';
    toast.appendChild(msgEl);

    if (link) {
      const linkEl = document.createElement('a');
      linkEl.href = link.url;
      linkEl.textContent = link.label || 'View on GitHub ↗';
      linkEl.target = '_blank';
      linkEl.rel = 'noopener noreferrer';
      Object.assign(linkEl.style, {
        display: 'inline-block',
        marginTop: '8px',
        color: '#34d399',
        textDecoration: 'none',
        fontWeight: '500',
        fontSize: '12px'
      });
      toast.appendChild(linkEl);
    }

    container.appendChild(toast);

    // Animate in
    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateY(0)';
    });

    const timer = setTimeout(() => {
      removeToast(toast);
    }, duration);

    function removeToast(el) {
      clearTimeout(timer);
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      setTimeout(() => el.remove(), 300);
    }
  }

  // Handle Accepted Submissions
  window.addEventListener('codesync:submission_accepted', async (event) => {
    const detail = event.detail;
    if (!detector.isEligibleSubmission(detail)) {
      return;
    }

    showToast({
      title: 'CodeSync: Accepted Submission Detected',
      message: `Detected Accepted ${detail.lang || 'Java'} submission. Preparing upload...`,
      type: 'info',
      duration: 4000
    });

    try {
      // Enrich with metadata
      const enriched = await detector.enrichSubmission(detail);

      // Send to background service worker
      chrome.runtime.sendMessage(
        {
          action: MESSAGE_ACTIONS.SUBMISSION_DETECTED,
          submission: enriched
        },
        (response) => {
          if (chrome.runtime.lastError) {
            showToast({
              title: 'CodeSync Sync Failed',
              message: chrome.runtime.lastError.message,
              type: 'error',
              duration: 8000
            });
            return;
          }

          if (response && response.success) {
            const shaShort = response.commitSha ? response.commitSha.substring(0, 7) : '';
            showToast({
              title: 'CodeSync: Successfully Committed! 🎉',
              message: `Uploaded ${response.path} to GitHub (${shaShort}).`,
              type: 'success',
              duration: 8000,
              link: response.commitSha
                ? {
                    url: `https://github.com/shriyash2006/Leetcode-Solutions/commit/${response.commitSha}`,
                    label: `View Commit (${shaShort}) ↗`
                  }
                : null
            });
          } else if (response && response.skipped) {
            showToast({
              title: 'CodeSync: Upload Skipped',
              message: response.reason || 'Submission already synchronized.',
              type: 'info',
              duration: 5000
            });
          } else {
            showToast({
              title: 'CodeSync: Upload Error',
              message: response?.error || 'Unknown upload error occurred.',
              type: 'error',
              duration: 8000
            });
          }
        }
      );
    } catch (err) {
      showToast({
        title: 'CodeSync Error',
        message: err.message,
        type: 'error',
        duration: 8000
      });
    }
  });
})();
