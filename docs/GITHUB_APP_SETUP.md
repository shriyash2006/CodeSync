# GitHub App Device Flow Setup Guide

CodeSync supports the GitHub OAuth 2.0 Device Authorization Grant (RFC 8628). This allows you to securely authenticate the extension without handling raw secret keys or personal access tokens.

---

## 🛠️ Creating Your GitHub App

1. Go to your GitHub account settings:
   - Navigate to **Settings** &rarr; **Developer settings** &rarr; **GitHub Apps** &rarr; **New GitHub App**.
   - URL: `https://github.com/settings/apps/new`
2. Fill in the basic information:
   - **GitHub App name:** `CodeSync-LeetCode-[your-handle]` (e.g., `CodeSync-LeetCode-Shriyash`)
   - **Homepage URL:** `https://github.com/shriyash2006/Leetcode-Solutions`
   - **Callback URL:** Leave blank or use `https://github.com`
3. Configure Device Flow:
   - Under **Device Flow**, check the box: **Enable Device Flow**.
4. Configure Webhooks:
   - Under **Webhook**, uncheck **Active** (not needed for this extension).
5. Set Permissions:
   - Under **Repository permissions**:
     - **Contents:** Select **Read and write** (needed to create solution files and update README).
     - **Metadata:** Read-only (automatically selected).
6. Where can this GitHub App be installed?:
   - Select **Only on this account**.
7. Click **Create GitHub App**.
8. On the app summary page:
   - Copy the **Client ID** (format: `Iv1.xxx` or `Iv23xxx`).
   - Click **Install App** in the left sidebar and install it on your account for repository `shriyash2006/Leetcode-Solutions`.
9. Open CodeSync extension settings in Chrome, paste the **Client ID**, and click **Start Device Authorization**.
