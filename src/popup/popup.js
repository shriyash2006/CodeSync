/**
 * CodeSync Popup Logic
 * Cross-browser compatible (Chrome & Firefox)
 */
import { MESSAGE_ACTIONS, STORAGE_KEYS } from '../utils/constants.js';
import { runtime, tabs } from '../utils/browser-polyfill.js';
import { storage } from '../storage/storage.js';

document.addEventListener('DOMContentLoaded', async () => {
  // Elements
  const themeToggle = document.getElementById('themeToggle');
  const openSettings = document.getElementById('openSettings');
  const banner = document.getElementById('connectionStatusBanner');
  const bannerText = document.getElementById('bannerText');
  const statTotal = document.getElementById('statTotal');
  const statEasy = document.getElementById('statEasy');
  const statMedium = document.getElementById('statMedium');
  const statHard = document.getElementById('statHard');
  const repoDisplay = document.getElementById('repoDisplay');
  const branchDisplay = document.getElementById('branchDisplay');
  const githubUserDisplay = document.getElementById('githubUserDisplay');
  const leetcodeUserDisplay = document.getElementById('leetcodeUserDisplay');
  const autoSyncToggle = document.getElementById('autoSyncToggle');
  const btnHistoricalSync = document.getElementById('btnHistoricalSync');
  const btnOpenRepo = document.getElementById('btnOpenRepo');
  const activityList = document.getElementById('activityList');
  const lastSyncTime = document.getElementById('lastSyncTime');
  const linkLeetcodeProfile = document.getElementById('linkLeetcodeProfile');
  const linkGithubRepo = document.getElementById('linkGithubRepo');
  const linkOptions = document.getElementById('linkOptions');

  // Theme Management
  const currentTheme = await storage.get(STORAGE_KEYS.THEME, 'dark');
  applyTheme(currentTheme);

  themeToggle.addEventListener('click', async () => {
    const isDark = document.body.classList.contains('theme-dark');
    const newTheme = isDark ? 'light' : 'dark';
    applyTheme(newTheme);
    await storage.set(STORAGE_KEYS.THEME, newTheme);
  });

  function applyTheme(theme) {
    if (theme === 'light') {
      document.body.classList.remove('theme-dark');
      document.body.classList.add('theme-light');
      themeToggle.querySelector('.theme-icon').textContent = '🌙';
    } else {
      document.body.classList.remove('theme-light');
      document.body.classList.add('theme-dark');
      themeToggle.querySelector('.theme-icon').textContent = '☀️';
    }
  }

  // Fetch Status from Service Worker
  runtime.sendMessage({ action: MESSAGE_ACTIONS.GET_STATUS }, (response) => {
    if (runtime.lastError || !response || !response.success) {
      updateBanner('error', 'Service worker unavailable.');
      return;
    }

    const { auth, config, stats, recentSyncs } = response;

    // 1. Connection Status Banner
    if (auth && auth.connected) {
      updateBanner('success', `Connected: @${auth.user?.username} (${auth.repo?.fullName || config.repository})`);
    } else if (auth && auth.userValid && !auth.repoValid) {
      updateBanner('warning', `Auth OK, but Repo error: ${auth.error}`);
    } else {
      updateBanner('warning', auth?.error || 'GitHub disconnected. Click Settings to connect.');
    }

    // 2. Configuration Info
    repoDisplay.textContent = config.repository || 'shriyash2006/Leetcode-Solutions';
    branchDisplay.textContent = config.branch || 'main';
    githubUserDisplay.textContent = auth?.user?.username || config.githubUsername || 'shriyash2006';
    leetcodeUserDisplay.textContent = config.leetcodeUsername || 'SHRIYASH_SAHU';

    linkLeetcodeProfile.href = `https://leetcode.com/u/${config.leetcodeUsername || 'SHRIYASH_SAHU'}/`;
    linkGithubRepo.href = `https://github.com/${config.repository || 'shriyash2006/Leetcode-Solutions'}`;

    autoSyncToggle.checked = config.autoSync !== false;

    // 3. Stats
    statTotal.textContent = stats.total || 0;
    statEasy.textContent = stats.easy || 0;
    statMedium.textContent = stats.medium || 0;
    statHard.textContent = stats.hard || 0;

    if (stats.lastSync) {
      const d = new Date(stats.lastSync);
      lastSyncTime.textContent = `Last: ${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }

    // 4. Recent Activity
    renderActivity(recentSyncs, config.repository);
  });

  function updateBanner(type, text) {
    banner.className = `status-banner banner-${type === 'success' ? 'success' : type === 'error' ? 'danger' : 'warning'}`;
    bannerText.textContent = text;
  }

  function renderActivity(syncs, repo) {
    if (!syncs || syncs.length === 0) {
      activityList.innerHTML = '<div class="empty-state">No submissions synchronized yet. Solve a problem on LeetCode to test!</div>';
      return;
    }

    activityList.innerHTML = '';
    for (const item of syncs) {
      const el = document.createElement('div');
      el.className = 'activity-item';

      const meta = document.createElement('div');
      meta.className = 'activity-meta';

      const diff = document.createElement('span');
      const diffLower = (item.difficulty || 'medium').toLowerCase();
      diff.className = `activity-diff diff-${diffLower}`;
      diff.textContent = (item.difficulty || 'Med').substring(0, 3).toUpperCase();

      const title = document.createElement('span');
      title.className = 'activity-title';
      title.title = item.title;
      title.textContent = `${item.questionFrontendId ? '#' + item.questionFrontendId + ' ' : ''}${item.title}`;

      meta.appendChild(diff);
      meta.appendChild(title);
      el.appendChild(meta);

      if (item.commitSha && item.commitSha !== 'identical') {
        const link = document.createElement('a');
        link.className = 'activity-sha';
        link.href = `https://github.com/${repo}/commit/${item.commitSha}`;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = item.commitSha.substring(0, 7);
        link.title = 'View commit on GitHub';
        el.appendChild(link);
      } else {
        const span = document.createElement('span');
        span.className = 'activity-sha';
        span.style.color = 'var(--text-muted)';
        span.textContent = 'synced';
        el.appendChild(span);
      }

      activityList.appendChild(el);
    }
  }

  // Auto-sync Toggle Handler
  autoSyncToggle.addEventListener('change', async (e) => {
    await storage.saveConfig({ autoSync: e.target.checked });
  });

  // Action Buttons
  btnHistoricalSync.addEventListener('click', () => {
    const hasOptionsPage = runtime.openOptionsPage;
    if (hasOptionsPage) {
      runtime.openOptionsPage();
    } else {
      tabs.create({ url: '../options/options.html#historical' });
    }
  });

  btnOpenRepo.addEventListener('click', async () => {
    const config = await storage.getConfig();
    const repo = config.repository || 'shriyash2006/Leetcode-Solutions';
    tabs.create({ url: `https://github.com/${repo}` });
  });

  openSettings.addEventListener('click', () => {
    const hasOptionsPage = runtime.openOptionsPage;
    if (hasOptionsPage) {
      runtime.openOptionsPage();
    } else {
      tabs.create({ url: '../options/options.html' });
    }
  });

  linkOptions.addEventListener('click', (e) => {
    e.preventDefault();
    const hasOptionsPage = runtime.openOptionsPage;
    if (hasOptionsPage) {
      runtime.openOptionsPage();
    } else {
      tabs.create({ url: '../options/options.html' });
    }
  });
});
