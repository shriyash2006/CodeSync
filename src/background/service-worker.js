/**
 * CodeSync Background Service Worker (Manifest V3)
 * Handles lifecycle events, message dispatching, GitHub sync, and auth polling.
 */
import { MESSAGE_ACTIONS, DEFAULT_CONFIG } from '../utils/constants.js';
import { storage } from '../storage/storage.js';
import { GitHubAdapter } from '../adapters/github-adapter.js';
import { LeetCodeAdapter } from '../adapters/leetcode-adapter.js';
import { GitHubAuth } from '../auth/github-auth.js';
import { SyncManager } from '../sync/sync-manager.js';
import { logger } from '../utils/logger.js';
import { validateGitHubRepo } from '../utils/validators.js';

const githubAdapter = new GitHubAdapter();
const leetcodeAdapter = new LeetCodeAdapter();
const githubAuth = new GitHubAuth(githubAdapter);
const syncManager = new SyncManager({ githubAdapter });

// Lifecycle initialization
chrome.runtime.onInstalled.addListener(async (details) => {
  logger.info(`Extension installed/updated. Reason: ${details.reason}`);
  const currentConfig = await storage.getConfig();
  if (!currentConfig || Object.keys(currentConfig).length === 0) {
    await storage.saveConfig(DEFAULT_CONFIG);
  }
});

// Central Message Dispatcher
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message, sender)
    .then((result) => sendResponse(result))
    .catch((err) => {
      logger.error('Message handler failed', err);
      sendResponse({ success: false, error: err.message });
    });
  return true; // Keep message port open for async response
});

async function handleMessage(message, sender) {
  const { action } = message;

  switch (action) {
    case MESSAGE_ACTIONS.SUBMISSION_DETECTED: {
      return syncManager.syncSubmission(message.submission);
    }

    case MESSAGE_ACTIONS.GET_STATUS: {
      const authStatus = await githubAuth.getStatus();
      const config = await storage.getConfig();
      const stats = await storage.getSyncStats();
      const history = await storage.getSyncHistory();
      return {
        success: true,
        auth: authStatus,
        config,
        stats,
        recentSyncs: history.slice(0, 10)
      };
    }

    case MESSAGE_ACTIONS.START_DEVICE_FLOW: {
      const clientId = message.clientId;
      return githubAuth.startDeviceFlow(clientId);
    }

    case MESSAGE_ACTIONS.POLL_DEVICE_FLOW: {
      const { clientId, deviceCode } = message;
      return githubAuth.checkDeviceFlowStatus(clientId, deviceCode);
    }

    case MESSAGE_ACTIONS.SET_PAT: {
      const { token, expectedUsername } = message;
      return githubAuth.setPersonalAccessToken(token, expectedUsername);
    }

    case MESSAGE_ACTIONS.DISCONNECT_GITHUB: {
      return githubAuth.disconnect();
    }

    case MESSAGE_ACTIONS.VALIDATE_REPO: {
      const token = await storage.getAuthToken();
      if (!token) throw new Error('Not authenticated with GitHub.');

      const { repoString } = message;
      const parsed = validateGitHubRepo(repoString);
      if (!parsed.valid) throw new Error(parsed.error);

      const repoData = await githubAdapter.getRepository(token, parsed.owner, parsed.repo);
      const branches = await githubAdapter.listBranches(token, parsed.owner, parsed.repo);

      // Check permissions
      const hasWrite = repoData.permissions ? repoData.permissions.push : true;
      return {
        success: true,
        repo: repoData.full_name,
        defaultBranch: repoData.default_branch,
        branches: branches.map((b) => b.name),
        hasWritePermission: hasWrite
      };
    }

    case MESSAGE_ACTIONS.GET_REPOSITORIES: {
      const token = await storage.getAuthToken();
      if (!token) return { success: true, repositories: [] };
      const repos = await githubAdapter.listUserRepositories(token);
      return {
        success: true,
        repositories: repos.map((r) => ({
          fullName: r.full_name,
          name: r.name,
          defaultBranch: r.default_branch,
          private: r.private
        }))
      };
    }

    case MESSAGE_ACTIONS.GET_BRANCHES: {
      const token = await storage.getAuthToken();
      if (!token) throw new Error('Not authenticated.');
      const parsed = validateGitHubRepo(message.repoString);
      if (!parsed.valid) throw new Error(parsed.error);
      const branches = await githubAdapter.listBranches(token, parsed.owner, parsed.repo);
      return {
        success: true,
        branches: branches.map((b) => b.name)
      };
    }

    case MESSAGE_ACTIONS.FETCH_HISTORICAL_SUBMISSIONS: {
      const config = await storage.getConfig();
      const username = message.username || config.leetcodeUsername || 'SHRIYASH_SAHU';
      const limit = message.limit || 20;

      const submissions = await leetcodeAdapter.getRecentAcSubmissions(username, limit);
      const history = await storage.getSyncHistory();
      const syncedIds = new Set(history.map((h) => String(h.submissionId)));

      const items = [];
      for (const sub of submissions) {
        items.push({
          submissionId: String(sub.id),
          title: sub.title,
          titleSlug: sub.titleSlug,
          timestamp: sub.timestamp,
          alreadySynced: syncedIds.has(String(sub.id))
        });
      }

      return { success: true, items };
    }

    case MESSAGE_ACTIONS.SYNC_HISTORICAL_BATCH: {
      const { items } = message;
      if (!Array.isArray(items) || items.length === 0) {
        return { success: true, syncedCount: 0, results: [] };
      }

      // Query open LeetCode tabs or open a background tab to carry authenticated session
      let openTabs = [];
      try {
        openTabs = await chrome.tabs.query({ url: '*://*.leetcode.com/*' });
      } catch {}

      let temporaryTab = null;
      if (!openTabs || openTabs.length === 0) {
        try {
          temporaryTab = await chrome.tabs.create({ url: 'https://leetcode.com', active: false });
          await new Promise((resolve) => {
            const listener = (tabId, info) => {
              if (tabId === temporaryTab.id && info.status === 'complete') {
                chrome.tabs.onUpdated.removeListener(listener);
                resolve();
              }
            };
            chrome.tabs.onUpdated.addListener(listener);
            setTimeout(() => {
              chrome.tabs.onUpdated.removeListener(listener);
              resolve();
            }, 6000);
          });
          openTabs = [temporaryTab];
        } catch (tabErr) {
          logger.warn('Could not launch background LeetCode tab for batch sync', tabErr);
        }
      }

      const results = [];
      try {
        for (const item of items) {
          try {
            // Fetch submission details with code using tab session
            const details = await getAuthenticatedSubmissionDetails(item.submissionId, openTabs);
            if (!details || !details.code) {
              results.push({
                submissionId: item.submissionId,
                success: false,
                error: 'Could not retrieve submission code (ensure you are logged into LeetCode).'
              });
              continue;
            }

            let title = details.question ? details.question.title : item.title;
            let titleSlug = details.question ? details.question.titleSlug : item.titleSlug;
            let questionFrontendId = details.question ? details.question.questionFrontendId : null;
            let difficulty = details.question ? details.question.difficulty : 'Medium';

            if ((!questionFrontendId || questionFrontendId === '0') && titleSlug) {
              try {
                const qMeta = await leetcodeAdapter.getQuestionDetails(titleSlug);
                if (qMeta) {
                  questionFrontendId = qMeta.questionFrontendId;
                  title = qMeta.title || title;
                  difficulty = qMeta.difficulty || difficulty;
                }
              } catch {}
            }

            const submissionObj = {
              submissionId: String(item.submissionId),
              title,
              titleSlug,
              questionFrontendId: String(questionFrontendId || '0'),
              difficulty,
              code: details.code,
              lang: details.lang ? details.lang.name : 'java',
              status: 'Accepted',
              statusCode: 10,
              timestamp: details.timestamp || item.timestamp,
              runtime: details.runtimeDisplay,
              memory: details.memoryDisplay
            };

            const syncRes = await syncManager.syncSubmission(submissionObj, { force: true });
            results.push({
              submissionId: item.submissionId,
              success: true,
              commitSha: syncRes.commitSha,
              path: syncRes.path
            });

            // Delay 1.5 seconds between historical commits to respect GitHub rate limits
            await new Promise((r) => setTimeout(r, 1500));
          } catch (subErr) {
            results.push({
              submissionId: item.submissionId,
              success: false,
              error: subErr.message
            });
          }
        }
      } finally {
        if (temporaryTab) {
          try {
            await chrome.tabs.remove(temporaryTab.id);
          } catch {}
        }
      }

      return {
        success: true,
        syncedCount: results.filter((r) => r.success).length,
        results
      };
    }

    default:
      throw new Error(`Unknown action: ${action}`);
  }
}

/**
 * Retrieves submission details (including full submitted code)
 * Queries open tabs running in the leetcode.com origin or falls back to background adapter.
 */
async function getAuthenticatedSubmissionDetails(submissionId, openTabs = []) {
  const numericId = parseInt(submissionId, 10);

  // 1. Query open LeetCode tabs via content script message
  for (const tab of openTabs) {
    if (!tab || !tab.id) continue;
    try {
      const tabRes = await new Promise((resolve) => {
        chrome.tabs.sendMessage(tab.id, { action: 'FETCH_SUBMISSION_DETAILS', submissionId: numericId }, (r) => {
          if (chrome.runtime.lastError || !r) resolve(null);
          else resolve(r.details || null);
        });
      });
      if (tabRes && tabRes.code) return tabRes;
    } catch {}
  }

  // 2. Query open LeetCode tabs via chrome.scripting.executeScript (direct same-origin fetch)
  for (const tab of openTabs) {
    if (!tab || !tab.id) continue;
    try {
      const injection = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: async (subId) => {
          const query = `
            query submissionDetails($submissionId: Int!) {
              submissionDetails(submissionId: $submissionId) {
                code
                timestamp
                statusDisplay
                lang {
                  name
                  verboseName
                }
                runtimeDisplay
                memoryDisplay
                question {
                  questionId
                  questionFrontendId
                  title
                  titleSlug
                  difficulty
                }
              }
            }
          `;
          try {
            const res = await fetch('https://leetcode.com/graphql', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json'
              },
              credentials: 'include',
              body: JSON.stringify({
                query,
                variables: { submissionId: parseInt(subId, 10) }
              })
            });
            if (!res.ok) return null;
            const data = await res.json();
            return data?.data?.submissionDetails || null;
          } catch {
            return null;
          }
        },
        args: [numericId]
      });

      const details = injection?.[0]?.result;
      if (details && details.code) return details;
    } catch {}
  }

  // 3. Fallback to background adapter
  try {
    const details = await leetcodeAdapter.getSubmissionDetails(numericId);
    if (details && details.code) return details;
  } catch {}

  return null;
}

