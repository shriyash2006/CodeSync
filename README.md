# CodeSync – LeetCode to GitHub (Chrome Extension)

A developer-focused Chrome extension (Manifest V3) that automatically synchronizes your accepted LeetCode solutions directly to your personal GitHub repository (`shriyash2006/Leetcode-Solutions`) with real Git commits and an automated README tracking index.

---

## 🎯 Features

- **Automatic Submission Detection:** Listens to LeetCode submissions and only synchronizes when the status is `Accepted`.
- **Exact Submitted Code Capture:** Uses an in-page interceptor to capture the exact submitted source code directly from the network payload.
- **Repository Structure:**
  ```text
  Leetcode-Solutions/
    LICENSE
    README.md
    100. Same Tree/
      Solution.java
    1. Two Sum/
      Solution.java
    3. Longest Substring Without Repeating Characters/
      Solution.java
    4. Median of Two Sorted Arrays/
      Solution.java
  ```
- **Duplicate Prevention:** Avoids creating redundant commits if a submission ID or identical code has already been synchronized.
- **README Automation:** Safely maintains problem counts, statistics, and a markdown table between section markers (`<!-- CODESYNC_SECTION_START -->` / `<!-- CODESYNC_SECTION_END -->`), preserving all custom notes.
- **Dual Authentication Modes:** Supports GitHub App OAuth Device Flow (RFC 8628) or scoped Personal Access Tokens.
- **Historical Sync:** Batch-synchronize past accepted solutions with rate limiting.

---

## 📦 Installation in Google Chrome

1. Clone or open the project folder in your terminal:
   ```bash
   cd /Users/shriyashsahu/.gemini/antigravity/scratch/codesync
   ```
2. Open Google Chrome and navigate to:
   ```text
   chrome://extensions
   ```
3. Enable **Developer mode** using the toggle switch in the upper-right corner.
4. Click **Load unpacked**.
5. Select the `codesync` directory (`/Users/shriyashsahu/.gemini/antigravity/scratch/codesync`).
6. CodeSync is now installed and active! Pin the extension to your Chrome toolbar.

---

## ⚙️ Quick Setup

1. Click the CodeSync extension icon in the toolbar, then click the **Settings (gear)** icon.
2. Under **GitHub Authentication**, choose either:
   - **GitHub App Device Flow (Recommended):** Enter your GitHub App Client ID, click **Start Device Authorization**, copy the 8-character user code, and authorize access on GitHub.
   - **Personal Access Token:** Enter a token scoped to `shriyash2006/Leetcode-Solutions` with `Contents: Read and Write`.
3. Under **Repository Configuration**, confirm:
   - Target Repository: `shriyash2006/Leetcode-Solutions`
   - Branch: `main`
   - README Automation: Checked
4. Click **Validate Repository Access** to verify connectivity.

---

## 🧪 Running Tests

The extension includes automated unit and integration tests using Node.js's built-in test runner:

```bash
npm test
```
