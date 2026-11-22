# CodeSync Troubleshooting Guide

### 1. Submissions Not Syncing Automatically
- **Check Status:** Verify that the submission achieved `Accepted` status. Failed submissions (`Wrong Answer`, `Time Limit Exceeded`, `Compile Error`) are intentionally ignored.
- **Auto-Sync Toggle:** Ensure the auto-sync toggle in the popup or options page is turned on.
- **LeetCode Page Reload:** If you installed or reloaded the extension while a LeetCode problem tab was already open, refresh the LeetCode tab so the content scripts and network interceptor are injected.

### 2. GitHub Permission / 403 Forbidden Errors
- Ensure your GitHub App or Personal Access Token has **Contents: Read and write** permissions on `shriyash2006/Leetcode-Solutions`.
- If using GitHub App, verify that the App is installed on the specific repository.

### 3. GitHub API Rate Limits
- The GitHub REST API allows 5,000 requests per hour for authenticated requests.
- Historical bulk syncing includes built-in 1.5-second pauses between commits to avoid secondary rate limits.

### 4. Viewing Extension Logs
- Go to `chrome://extensions`.
- Find **CodeSync – LeetCode to GitHub**.
- Click **Inspect views: service worker** to open DevTools for the background script.
- On any LeetCode problem page, open browser DevTools Console to inspect the content script and interceptor logs.
