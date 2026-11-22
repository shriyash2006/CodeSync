# CodeSync – LeetCode to GitHub (Chrome Extension)

A **fully automatic** Chrome extension (Manifest V3) that synchronizes your accepted LeetCode solutions directly to your GitHub repository with **zero manual intervention**. Submit on LeetCode → Solution appears on GitHub. That's it.

**Repository:** `shriyash2006/Leetcode-Solutions`

**⚡ Key Feature:** Submit → Accepted → Automatically synced to GitHub (2-5 seconds)

---

## 🎯 Features

### 🚀 Fully Automatic Synchronization
- **Zero manual steps** - Submit on LeetCode, solution appears on GitHub
- **Real-time detection** - Captures submissions within 100ms of "Accepted"
- **Exact code capture** - Intercepts actual submitted code, not editor contents
- **Background processing** - Works even with popup closed
- **Persistent queue** - Survives service worker restarts and browser crashes
- **Smart retries** - Automatic exponential backoff for network failures
- **Duplicate prevention** - Never creates duplicate commits

### 📁 Clean Repository Structure
```text
Leetcode-Solutions/
  LICENSE
  README.md
  1. Two Sum/
    Solution.java
  2. Add Two Numbers/
    Solution.java
  100. Same Tree/
    Solution.java
  3. Longest Substring Without Repeating Characters/
    Solution.java
```

### 🔔 Chrome Notifications
- **Success:** "Successfully Committed! 🎉" with commit link
- **In Progress:** "Syncing to GitHub..."
- **Errors:** Clear messages with retry status
- **Auth Issues:** "Authentication Required" with settings link

### 🛡️ Enterprise-Grade Reliability
- **Persistent queue** - No submission ever lost
- **Service worker resilience** - Recovers from suspensions
- **Exponential backoff** - Handles rate limits gracefully
- **Error classification** - Retries network errors, notifies on auth issues
- **Atomic operations** - No partial commits or data corruption

### 📊 Smart Features
- **README automation** - Maintains problem counts and statistics
- **Duplicate detection** - Tracks submission IDs and code content
- **Historical sync** - Batch-import past accepted solutions
- **Multi-language support** - Java, Python, C++, JavaScript, and more
- **GitHub App OAuth** - Secure Device Flow authentication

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

## ⚡ Quick Start (5 Minutes)

### 1. Install Extension

```bash
# Open Chrome
chrome://extensions/

# Enable "Developer mode" (top-right toggle)
# Click "Load unpacked"
# Select the CodeSync directory
```

### 2. Create GitHub Token

1. Visit: https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. **IMPORTANT:** Check ✅ `repo` scope
4. Generate and copy token

### 3. Connect GitHub

1. Click CodeSync icon → Settings
2. GitHub Auth tab
3. Paste token → "Save & Verify Token"
4. Should show: ✅ "Connected successfully!"

### 4. Test It!

1. Go to: https://leetcode.com/problems/two-sum/
2. Write any solution
3. Click Submit → Wait for "Accepted"
4. Chrome notification: 🎉 "Successfully Committed!"
5. Check: https://github.com/shriyash2006/Leetcode-Solutions

**Done!** From now on, all accepted submissions sync automatically.

📖 **Detailed Guide:** See [QUICK_START.md](QUICK_START.md)

---

## 🚨 Troubleshooting

### Getting "403 Permission Denied" Error?

**This means your GitHub token doesn't have the required permissions.**

**Quick Fix:**
1. Go to https://github.com/settings/tokens
2. Generate a **new token** with **`repo` scope** checked ✅
3. Paste it in CodeSync Settings → GitHub Auth tab
4. Click "Save & Verify Token"

**Detailed Guide:** See [docs/PERMISSION_FIX.md](docs/PERMISSION_FIX.md)

**Test Your Token:** Open [docs/test-token.html](docs/test-token.html) in your browser

### Still Not Working?

Common issues:
- ❌ Auto-sync disabled → Enable in Settings → LeetCode & Preferences
- ❌ Not logged into LeetCode → Login at leetcode.com
- ❌ Repository doesn't exist → Create it at: https://github.com/new
- ❌ Wrong repository name → Must be exactly: `shriyash2006/Leetcode-Solutions`

**Full Troubleshooting:** See [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md)

---

## 🎮 How It Works

### The Automatic Flow

```
You solve on LeetCode → Submit → "Accepted" ✅
    ↓
Extension intercepts submission (< 100ms)
    ↓
Extracts exact submitted code
    ↓
Adds to persistent queue
    ↓
Background service worker processes queue
    ↓
Uploads to GitHub automatically
    ↓
Creates real Git commit
    ↓
Updates README with stats
    ↓
Shows Chrome notification 🎉
```

**You never need to:**
- ❌ Open the extension popup
- ❌ Click any sync button  
- ❌ Copy code manually
- ❌ Create folders
- ❌ Trigger any action

**Just solve and submit. Everything else is automatic.**

### Technical Architecture

- **Content Script** (`leetcode-content.js`) - Listens for accepted submissions
- **Injected Interceptor** (`injected-interceptor.js`) - Intercepts network requests
- **Background Service Worker** (`service-worker.js`) - Processes sync queue
- **Queue Manager** - Ensures no submission is lost (survives restarts)
- **Notification Manager** - Shows real-time sync status
- **GitHub Adapter** - Handles all GitHub API interactions

---

## 🔔 Notifications

### Success
```
🎉 CodeSync - Successfully Committed!
Problem: 100. Same Tree
File: 100. Same Tree/Solution.java
Repository: Leetcode-Solutions
Commit: abc1234
```

### Error with Retry
```
⚠️ CodeSync - Retry Scheduled
Problem: Two Sum
Network error - will retry in 4 seconds
```

### Authentication Required
```
🔐 CodeSync - Authentication Required
GitHub token expired or invalid. Click to reconnect.
```

---

## 🛡️ Reliability Features

### Persistent Queue
- All submissions saved to persistent storage
- Survives service worker suspensions
- Survives browser restarts
- **No submission is ever lost**

### Smart Retries
- Network errors: 3 retries with exponential backoff (2s, 4s, 8s)
- Rate limits: Automatic backoff and retry
- Auth errors: User notification (no retry)
- 5xx errors: Automatic retry

### Duplicate Prevention
- Tracks submission IDs in history
- Compares code content
- Skips identical solutions
- **Never creates duplicate commits**

### Service Worker Resilience
- Queue processed on startup
- Alarm-based processing every 2 minutes
- Jobs recovered after crashes
- Processing locks prevent race conditions
