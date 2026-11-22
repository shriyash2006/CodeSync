/**
 * CodeSync Isolated Content Script
 * Listens for interceptor events, shows toast notifications, observes DOM for Accepted badges,
 * serves authenticated GraphQL queries from the LeetCode tab context, and adds a manual sync button.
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
  const processedSubmissions = new Set();
  let lastProcessedTime = 0;

  // Listen for messages from background service worker (e.g. delegating authenticated GraphQL queries)
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request && request.action === 'FETCH_SUBMISSION_DETAILS') {
      leetcodeAdapter.getSubmissionDetails(request.submissionId)
        .then((details) => sendResponse({ success: true, details }))
        .catch((err) => sendResponse({ success: false, error: err.message }));
      return true; // Keep message channel open for async response
    }
  });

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

  // Core Processing Routine
  async function processSubmission(detail, isManual = false) {
    if (!detail) return;

    const subKey = `${detail.submissionId || ''}_${detail.slug || ''}_${detail.code ? detail.code.slice(0, 40) : ''}`;
    const now = Date.now();
    if (!isManual && processedSubmissions.has(subKey) && now - lastProcessedTime < 10000) {
      return;
    }
    processedSubmissions.add(subKey);
    lastProcessedTime = now;

    showToast({
      title: isManual ? 'CodeSync: Manual Sync' : 'CodeSync: Accepted Solution Detected',
      message: `Syncing ${detail.lang || 'Java'} solution for "${detail.title || detail.slug || 'Problem'}" to GitHub...`,
      type: 'info',
      duration: 4000
    });

    try {
      const enriched = await detector.enrichSubmission(detail);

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
  }

  // Handle Event from Injected Interceptor
  window.addEventListener('codesync:submission_accepted', (event) => {
    const detail = event.detail;
    if (!detector.isEligibleSubmission(detail)) return;
    processSubmission(detail, false);
  });

  // DOM Fallback: Monitor for "Accepted" badge appearing in LeetCode results
  function setupDOMObserver() {
    if (!window.location.pathname.includes('/problems/')) return;

    let debounceTimer = null;
    const observer = new MutationObserver(() => {
      if (debounceTimer) return;
      debounceTimer = setTimeout(() => {
        debounceTimer = null;
        checkForAcceptedInDOM();
      }, 1000);
    });

    observer.observe(document.body, { childList: true, subtree: true });
  }

  function checkForAcceptedInDOM() {
    const slug = detector.extractSlugFromPath(window.location.pathname);
    if (!slug) return;

    // Look for Accepted badge in DOM
    const resultElements = document.querySelectorAll(
      '[data-e2e-locator="submission-result"], .text-green-s, .text-success, [class*="status-accepted"], [class*="text-sd-easy"]'
    );

    let hasAccepted = false;
    for (const el of resultElements) {
      if (el.textContent && el.textContent.trim().toLowerCase() === 'accepted') {
        hasAccepted = true;
        break;
      }
    }

    if (hasAccepted) {
      // Request editor code to perform sync
      const onEditorResponse = (e) => {
        window.removeEventListener('codesync:response_editor_code', onEditorResponse);
        const { code, lang } = e.detail || {};
        if (code && code.trim().length > 0) {
          processSubmission(
            {
              submissionId: Date.now().toString(),
              code,
              lang: lang || 'java',
              slug,
              status: 'Accepted',
              statusCode: 10
            },
            false
          );
        }
      };

      window.addEventListener('codesync:response_editor_code', onEditorResponse);
      window.dispatchEvent(new CustomEvent('codesync:request_editor_code'));
    }
  }

  // Floating "Sync to GitHub" button on problem pages
  function setupFloatingSyncButton() {
    if (!window.location.pathname.includes('/problems/')) return;
    if (document.getElementById('codesync-float-btn')) return;

    const btn = document.createElement('button');
    btn.id = 'codesync-float-btn';
    btn.innerHTML = `
      <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" style="margin-right:6px;">
        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
      </svg>
      <span>Sync to GitHub</span>
    `;

    Object.assign(btn.style, {
      position: 'fixed',
      bottom: '24px',
      left: '24px',
      zIndex: '999990',
      display: 'inline-flex',
      alignItems: 'center',
      padding: '8px 14px',
      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      color: '#ffffff',
      border: 'none',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '600',
      cursor: 'pointer',
      boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      transition: 'all 0.2s ease'
    });

    btn.onmouseover = () => {
      btn.style.transform = 'translateY(-2px)';
      btn.style.boxShadow = '0 6px 20px rgba(16, 185, 129, 0.6)';
    };
    btn.onmouseout = () => {
      btn.style.transform = 'translateY(0)';
      btn.style.boxShadow = '0 4px 14px rgba(16, 185, 129, 0.4)';
    };

    btn.onclick = () => {
      btn.textContent = 'Syncing...';
      btn.disabled = true;

      const slug = detector.extractSlugFromPath(window.location.pathname);
      const onEditorResponse = (e) => {
        window.removeEventListener('codesync:response_editor_code', onEditorResponse);
        btn.innerHTML = '<span>Sync to GitHub</span>';
        btn.disabled = false;

        const { code, lang } = e.detail || {};
        if (!code || code.trim().length === 0) {
          showToast({
            title: 'CodeSync: Empty Editor',
            message: 'No solution code found in the editor to sync.',
            type: 'error'
          });
          return;
        }

        processSubmission(
          {
            submissionId: Date.now().toString(),
            code,
            lang: lang || 'java',
            slug,
            status: 'Accepted',
            statusCode: 10
          },
          true
        );
      };

      window.addEventListener('codesync:response_editor_code', onEditorResponse);
      window.dispatchEvent(new CustomEvent('codesync:request_editor_code'));
    };

    document.body.appendChild(btn);
  }

  // Initialize observers and buttons
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        setupDOMObserver();
        setupFloatingSyncButton();
      });
    } else {
      setupDOMObserver();
      setupFloatingSyncButton();
    }
  }
})();
