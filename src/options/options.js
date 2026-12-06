/**
 * CodeSync Settings / Options Controller
 * Cross-browser compatible (Chrome & Firefox)
 */
import { MESSAGE_ACTIONS, STORAGE_KEYS } from '../utils/constants.js';
import { runtime } from '../utils/browser-polyfill.js';
import { storage } from '../storage/storage.js';

document.addEventListener('DOMContentLoaded', async () => {
  // Elements: Tabs
  const navItems = document.querySelectorAll('.nav-item');
  const tabContents = document.querySelectorAll('.tab-content');
  const statusNotice = document.getElementById('statusNotice');

  // Elements: GitHub Auth
  const githubConnectedBox = document.getElementById('githubConnectedBox');
  const githubConnectMethods = document.getElementById('githubConnectMethods');
  const userAvatar = document.getElementById('userAvatar');
  const userName = document.getElementById('userName');
  const userLogin = document.getElementById('userLogin');
  const btnDisconnect = document.getElementById('btnDisconnect');

  const deviceClientId = document.getElementById('deviceClientId');
  const btnStartDeviceFlow = document.getElementById('btnStartDeviceFlow');
  const deviceFlowModal = document.getElementById('deviceFlowModal');
  const deviceUserCode = document.getElementById('deviceUserCode');
  const btnCopyCode = document.getElementById('btnCopyCode');
  const btnOpenVerificationUri = document.getElementById('btnOpenVerificationUri');
  const btnCancelDeviceFlow = document.getElementById('btnCancelDeviceFlow');
  const pollingStatusText = document.getElementById('pollingStatusText');

  const patInput = document.getElementById('patInput');
  const btnSavePat = document.getElementById('btnSavePat');

  // Elements: Repo Settings
  const repoInput = document.getElementById('repoInput');
  const branchInput = document.getElementById('branchInput');
  const readmeToggle = document.getElementById('readmeToggle');
  const btnSaveRepoConfig = document.getElementById('btnSaveRepoConfig');
  const btnTestRepoAccess = document.getElementById('btnTestRepoAccess');
  const structurePreview = document.getElementById('structurePreview');

  function updateStructurePreview(repoFullName) {
    if (!structurePreview) return;
    const cleanName = (repoFullName || 'Leetcode-Solutions').split('/').pop() || 'Leetcode-Solutions';
    structurePreview.textContent = `${cleanName}/
  LICENSE
  README.md
  100. Same Tree/
    Solution.java
  1. Two Sum/
    Solution.java
  3. Longest Substring Without Repeating Characters/
    Solution.java`;
  }

  repoInput.addEventListener('input', () => {
    updateStructurePreview(repoInput.value.trim());
  });

  // Elements: LeetCode & Preferences
  const leetcodeUsernameInput = document.getElementById('leetcodeUsernameInput');
  const preferredLangSelect = document.getElementById('preferredLangSelect');
  const autoSyncPrefToggle = document.getElementById('autoSyncPrefToggle');
  const btnSavePreferences = document.getElementById('btnSavePreferences');

  // Elements: Historical Sync
  const btnFetchHistorical = document.getElementById('btnFetchHistorical');
  const btnSyncSelected = document.getElementById('btnSyncSelected');
  const checkAllHistorical = document.getElementById('checkAllHistorical');
  const historicalTableBody = document.getElementById('historicalTableBody');
  const historicalProgress = document.getElementById('historicalProgress');
  const progressFill = document.getElementById('progressFill');
  const progressText = document.getElementById('progressText');

  let pollingIntervalId = null;
  let fetchedHistoricalSubmissions = [];

  // 1. Navigation / Tabs
  navItems.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');
      navItems.forEach((n) => n.classList.remove('active'));
      tabContents.forEach((t) => t.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(targetTab)?.classList.add('active');
    });
  });

  // Handle URL Hash (e.g. #historical)
  if (window.location.hash) {
    const tabName = window.location.hash.replace('#', '');
    const targetBtn = document.querySelector(`[data-tab="tab-${tabName}"]`);
    if (targetBtn) targetBtn.click();
  }

  // 2. Load Configuration and Auth State
  async function loadState() {
    runtime.sendMessage({ action: MESSAGE_ACTIONS.GET_STATUS }, (response) => {
      if (!response || !response.success) return;

      const { auth, config } = response;

      // GitHub Auth Display
      if (auth && auth.connected && auth.user) {
        githubConnectedBox.style.display = 'flex';
        githubConnectMethods.style.display = 'none';
        userName.textContent = auth.user.name || auth.user.username;
        userLogin.textContent = `@${auth.user.username} • Verified Repo: ${auth.repo?.fullName || config.repository}`;
        userAvatar.src = auth.user.avatarUrl || '../../assets/icons/icon48.png';
      } else if (auth && auth.userValid && !auth.repoValid) {
        githubConnectedBox.style.display = 'flex';
        githubConnectMethods.style.display = 'none';
        userName.textContent = auth.user?.name || auth.user?.username;
        userLogin.textContent = `@${auth.user?.username} • (Repo Error)`;
        userAvatar.src = auth.user?.avatarUrl || '../../assets/icons/icon48.png';
        showNotice('error', `Repository validation failed: ${auth.error}`);
      } else {
        githubConnectedBox.style.display = 'none';
        githubConnectMethods.style.display = 'block';
      }

      // Repo Settings
      repoInput.value = config.repository || 'shriyash2006/Leetcode-Solutions';
      branchInput.value = config.branch || 'main';
      readmeToggle.checked = config.createReadme !== false;
      updateStructurePreview(repoInput.value);

      // LeetCode Preferences
      leetcodeUsernameInput.value = config.leetcodeUsername || 'SHRIYASH_SAHU';
      preferredLangSelect.value = config.preferredLanguage || 'java';
      autoSyncPrefToggle.checked = config.autoSync !== false;
    });
  }

  await loadState();

  function showNotice(type, message, duration = 5000) {
    statusNotice.className = `notice notice-${type}`;
    statusNotice.textContent = message;
    statusNotice.style.display = 'block';

    setTimeout(() => {
      statusNotice.className = 'notice notice-hidden';
    }, duration);
  }

  // 3. GitHub Device Flow Logic
  btnStartDeviceFlow.addEventListener('click', () => {
    const clientId = deviceClientId.value.trim();
    if (!clientId) {
      showNotice('error', 'Please enter your GitHub App Client ID.');
      return;
    }

    btnStartDeviceFlow.disabled = true;
    btnStartDeviceFlow.textContent = 'Requesting code...';

    runtime.sendMessage(
      { action: MESSAGE_ACTIONS.START_DEVICE_FLOW, clientId },
      (res) => {
        btnStartDeviceFlow.disabled = false;
        btnStartDeviceFlow.textContent = 'Start Device Authorization';

        if (!res || res.error) {
          showNotice('error', res?.error || 'Failed to initiate Device Flow.');
          return;
        }

        const { deviceCode, userCode, verificationUri, interval } = res;
        deviceUserCode.textContent = userCode;
        btnOpenVerificationUri.href = verificationUri;
        deviceFlowModal.style.display = 'flex';
        btnStartDeviceFlow.style.display = 'none';

        startPolling(clientId, deviceCode, interval);
      }
    );
  });

  btnCopyCode.addEventListener('click', () => {
    navigator.clipboard.writeText(deviceUserCode.textContent.trim()).then(() => {
      btnCopyCode.textContent = 'Copied!';
      setTimeout(() => (btnCopyCode.textContent = 'Copy Code'), 2000);
    });
  });

  btnCancelDeviceFlow.addEventListener('click', () => {
    stopPolling();
    deviceFlowModal.style.display = 'none';
    btnStartDeviceFlow.style.display = 'inline-flex';
  });

  function startPolling(clientId, deviceCode, interval = 5) {
    stopPolling();
    const pollIntervalMs = Math.max(interval * 1000, 5000);

    pollingIntervalId = setInterval(() => {
      runtime.sendMessage(
        { action: MESSAGE_ACTIONS.POLL_DEVICE_FLOW, clientId, deviceCode },
        (res) => {
          if (!res) return;

          if (res.status === 'success') {
            stopPolling();
            deviceFlowModal.style.display = 'none';
            btnStartDeviceFlow.style.display = 'inline-flex';
            showNotice('success', 'GitHub successfully connected via Device Flow! 🎉');
            loadState();
          } else if (res.status === 'pending') {
            pollingStatusText.textContent = 'Waiting for authorization on GitHub...';
          } else if (res.status === 'slow_down') {
            pollingStatusText.textContent = 'Slowing down polling rate...';
          } else if (res.error) {
            stopPolling();
            showNotice('error', res.error);
            deviceFlowModal.style.display = 'none';
            btnStartDeviceFlow.style.display = 'inline-flex';
          }
        }
      );
    }, pollIntervalMs);
  }

  function stopPolling() {
    if (pollingIntervalId) {
      clearInterval(pollingIntervalId);
      pollingIntervalId = null;
    }
  }

  // 4. Personal Access Token (PAT)
  btnSavePat.addEventListener('click', () => {
    const token = patInput.value.trim();
    if (!token) {
      showNotice('error', 'Please enter a personal access token.');
      return;
    }

    btnSavePat.disabled = true;
    btnSavePat.textContent = 'Verifying...';

    runtime.sendMessage(
      { action: MESSAGE_ACTIONS.SET_PAT, token, expectedUsername: 'shriyash2006' },
      (res) => {
        btnSavePat.disabled = false;
        btnSavePat.textContent = 'Save & Verify Token';

        if (!res || !res.success) {
          showNotice('error', res?.error || 'Invalid personal access token.');
          return;
        }

        patInput.value = '';
        showNotice('success', `GitHub connected successfully as @${res.profile.username}!`);
        loadState();
      }
    );
  });

  // 5. Disconnect GitHub
  btnDisconnect.addEventListener('click', () => {
    runtime.sendMessage({ action: MESSAGE_ACTIONS.DISCONNECT_GITHUB }, () => {
      showNotice('success', 'Disconnected GitHub account.');
      loadState();
    });
  });

  // 6. Save Repo Settings
  btnSaveRepoConfig.addEventListener('click', async () => {
    const repository = repoInput.value.trim();
    const branch = branchInput.value.trim();
    const createReadme = readmeToggle.checked;

    await storage.saveConfig({ repository, branch, createReadme });
    showNotice('success', 'Repository settings saved successfully.');
  });

  // 7. Validate Repository Access
  btnTestRepoAccess.addEventListener('click', () => {
    const repoString = repoInput.value.trim();
    btnTestRepoAccess.disabled = true;
    btnTestRepoAccess.textContent = 'Validating...';

    runtime.sendMessage({ action: MESSAGE_ACTIONS.VALIDATE_REPO, repoString }, (res) => {
      btnTestRepoAccess.disabled = false;
      btnTestRepoAccess.textContent = 'Validate Repository Access';

      if (!res || !res.success) {
        showNotice('error', `Repository check failed: ${res?.error || 'Unknown error'}`);
        return;
      }

      showNotice('success', `Repository ${res.repo} verified! Write permission: ${res.hasWritePermission ? 'Granted ✅' : 'Denied ❌'}`);
    });
  });

  // 8. Save Preferences
  btnSavePreferences.addEventListener('click', async () => {
    const leetcodeUsername = leetcodeUsernameInput.value.trim();
    const preferredLanguage = preferredLangSelect.value;
    const autoSync = autoSyncPrefToggle.checked;

    await storage.saveConfig({ leetcodeUsername, preferredLanguage, autoSync });
    showNotice('success', 'Preferences updated successfully.');
  });

  // 9. Historical Submissions
  btnFetchHistorical.addEventListener('click', () => {
    const username = leetcodeUsernameInput.value.trim() || 'SHRIYASH_SAHU';
    btnFetchHistorical.disabled = true;
    btnFetchHistorical.textContent = 'Fetching from LeetCode...';

    runtime.sendMessage(
      { action: MESSAGE_ACTIONS.FETCH_HISTORICAL_SUBMISSIONS, username, limit: 30 },
      (res) => {
        btnFetchHistorical.disabled = false;
        btnFetchHistorical.textContent = 'Fetch Recent Accepted Solutions';

        if (!res || !res.success || !res.items) {
          showNotice('error', res?.error || 'Failed to fetch historical submissions.');
          return;
        }

        fetchedHistoricalSubmissions = res.items;
        renderHistoricalTable(res.items);
      }
    );
  });

  function renderHistoricalTable(items) {
    if (items.length === 0) {
      historicalTableBody.innerHTML = '<tr><td colspan="4" class="empty-cell">No recent Accepted solutions found.</td></tr>';
      btnSyncSelected.disabled = true;
      return;
    }

    historicalTableBody.innerHTML = '';
    for (const item of items) {
      const tr = document.createElement('tr');

      const dateStr = item.timestamp
        ? new Date(parseInt(item.timestamp, 10) * 1000).toLocaleDateString()
        : '-';

      const tdCheck = document.createElement('td');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'historical-checkbox';
      checkbox.value = item.submissionId;
      if (item.alreadySynced) {
        checkbox.disabled = true;
      } else {
        checkbox.checked = true;
      }
      tdCheck.appendChild(checkbox);

      const tdTitle = document.createElement('td');
      tdTitle.textContent = item.title;

      const tdDate = document.createElement('td');
      tdDate.textContent = dateStr;

      const tdStatus = document.createElement('td');
      if (item.alreadySynced) {
        tdStatus.innerHTML = '<span class="badge" style="background:#374151;color:#9ca3af;">Already Synced</span>';
      } else {
        tdStatus.innerHTML = '<span class="badge badge-primary">Eligible (Accepted)</span>';
      }

      tr.appendChild(tdCheck);
      tr.appendChild(tdTitle);
      tr.appendChild(tdDate);
      tr.appendChild(tdStatus);
      historicalTableBody.appendChild(tr);
    }

    updateSyncButtonState();
  }

  checkAllHistorical.addEventListener('change', (e) => {
    const checkboxes = document.querySelectorAll('.historical-checkbox:not(:disabled)');
    checkboxes.forEach((cb) => (cb.checked = e.target.checked));
    updateSyncButtonState();
  });

  historicalTableBody.addEventListener('change', () => {
    updateSyncButtonState();
  });

  function updateSyncButtonState() {
    const selected = document.querySelectorAll('.historical-checkbox:checked');
    btnSyncSelected.disabled = selected.length === 0;
    btnSyncSelected.textContent = `Sync Selected (${selected.length}) to GitHub`;
  }

  // Batch Sync Selected Submissions
  btnSyncSelected.addEventListener('click', async () => {
    const selectedCheckboxes = Array.from(document.querySelectorAll('.historical-checkbox:checked'));
    if (selectedCheckboxes.length === 0) return;

    const selectedIds = new Set(selectedCheckboxes.map((cb) => cb.value));
    const itemsToSync = fetchedHistoricalSubmissions.filter((item) => selectedIds.has(String(item.submissionId)));

    btnSyncSelected.disabled = true;
    btnFetchHistorical.disabled = true;
    historicalProgress.style.display = 'flex';
    progressFill.style.width = '20%';
    progressText.textContent = `Starting sync for ${itemsToSync.length} solutions...`;

    runtime.sendMessage(
      { action: MESSAGE_ACTIONS.SYNC_HISTORICAL_BATCH, items: itemsToSync },
      (res) => {
        btnFetchHistorical.disabled = false;
        progressFill.style.width = '100%';

        if (!res || !res.success) {
          showNotice('error', res?.error || 'Historical sync failed.');
          progressText.textContent = 'Sync completed with errors.';
          return;
        }

        if (res.syncedCount === 0) {
          const firstErr = res.results?.find((r) => !r.success)?.error;
          showNotice('error', firstErr || '0 solutions committed. Please ensure you are logged into LeetCode at leetcode.com in a browser tab.');
          progressText.textContent = '0 solutions committed.';
          return;
        }

        progressText.textContent = `Successfully synced ${res.syncedCount} / ${itemsToSync.length} solutions!`;
        showNotice('success', `Batch complete! Successfully committed ${res.syncedCount} solution(s) to GitHub! 🎉`);

        // Re-fetch to update status badges
        setTimeout(() => {
          btnFetchHistorical.click();
          loadState();
        }, 2000);
      }
    );
  });
});
