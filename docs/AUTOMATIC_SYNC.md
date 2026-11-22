# CodeSync - Fully Automatic Synchronization

## 🎯 Overview

CodeSync now provides **fully automatic LeetCode to GitHub synchronization**. Simply solve problems on LeetCode, submit your solutions, and watch them automatically appear in your GitHub repository—no manual intervention required.

---

## ✨ How It Works

### The Automatic Flow

```
1. You solve a problem on LeetCode
   ↓
2. You click "Submit"
   ↓
3. LeetCode shows "Accepted" ✅
   ↓
4. Extension automatically detects the accepted submission
   ↓
5. Extension extracts your exact submitted code
   ↓
6. Extension adds submission to persistent queue
   ↓
7. Background service worker processes the queue
   ↓
8. Code is uploaded to GitHub automatically
   ↓
9. Real Git commit is created
   ↓
10. README is updated with stats
   ↓
11. Chrome notification shows success 🎉
```

**You never need to:**
- Open the extension popup
- Click any sync button
- Manually copy code
- Create folders
- Trigger any action

---

## 🚀 Setup (One-Time)

### Step 1: Install Extension
1. Clone or download the extension
2. Open Chrome: `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select the CodeSync folder

### Step 2: Connect GitHub
1. Create GitHub token with `repo` scope
   - Go to: https://github.com/settings/tokens
   - Generate new token (classic)
   - Check ✅ `repo` scope
   - Copy token

2. Configure extension:
   - Click CodeSync icon → Settings
   - GitHub Auth tab
   - Paste token → Save & Verify
   - Should show: ✅ "GitHub connected successfully!"

### Step 3: Configure Repository
1. Go to Repository tab
2. Verify settings:
   ```
   Repository: shriyash2006/Leetcode-Solutions
   Branch:     main
   ```
3. Click "Validate Repository Access"
4. Should show: ✅ "Write permission: Granted ✅"

### Step 4: Enable Auto-Sync
1. Open CodeSync popup (click icon)
2. Verify "Auto Sync" toggle is **ON** ✅
3. That's it! You're ready.

---

## 🎮 Usage

### Solving Problems

1. **Open LeetCode:** https://leetcode.com/problemset/
2. **Pick a problem** (e.g., "1. Two Sum")
3. **Write your solution** in Java (or any supported language)
4. **Click Submit**
5. **Wait for "Accepted" ✅**
6. **Done!** Extension handles everything automatically

### What Happens Automatically

**Immediately after "Accepted":**
- ✅ Browser notification: "Syncing to GitHub..."
- ✅ Code is queued for upload
- ✅ Folder is created: `1. Two Sum/`
- ✅ File is created: `Solution.java`
- ✅ Git commit is made
- ✅ README is updated
- ✅ Success notification: "Successfully Committed! 🎉"

**You can:**
- Close the LeetCode tab
- Close the extension popup
- Continue solving more problems
- Everything syncs in the background

---

## 📁 Repository Structure

Your GitHub repository will look like this:

```
shriyash2006/Leetcode-Solutions/
├── README.md                              ← Auto-generated
├── 1. Two Sum/
│   └── Solution.java                      ← Your code
├── 2. Add Two Numbers/
│   └── Solution.java
├── 3. Longest Substring Without Repeating Characters/
│   └── Solution.java
├── 100. Same Tree/
│   └── Solution.java
└── ... (all your solved problems)
```

**Rules:**
- ✅ Folder name: `{number}. {problem title}`
- ✅ File name: `Solution.java` (or `.py`, `.cpp`, etc.)
- ✅ No Easy/Medium/Hard parent folders
- ✅ Difficulty stored in README metadata
- ✅ Original problem titles preserved

---

## 🔔 Notifications

### Success Notification
```
🎉 CodeSync - Successfully Committed!
Problem: 100. Same Tree
File: 100. Same Tree/Solution.java
Repository: shriyash2006/Leetcode-Solutions
Commit: abc1234
```

### In Progress
```
⏳ CodeSync - Syncing to GitHub...
Uploading solution for: Two Sum
```

### Auto-Sync Disabled
```
ℹ️ CodeSync - Auto-Sync Disabled
Submission detected for "Two Sum" but auto-sync is disabled.
Enable in settings.
```

### Duplicate Skipped
```
ℹ️ CodeSync - Already Synced
"Two Sum" has already been synchronized to GitHub.
```

### Error (with Retry)
```
⚠️ CodeSync - Retry Scheduled
Problem: Two Sum
Network error - will retry in 4 seconds
```

### Error (Auth Required)
```
🔐 CodeSync - Authentication Required
GitHub token expired or invalid. Click to reconnect.
[Open Settings]
```

---

## 🛡️ Reliability Features

### 1. Persistent Queue
- All submissions saved to persistent storage
- Survives service worker suspensions
- Survives browser restarts
- **No submission is ever lost**

### 2. Automatic Retries
- Network errors: Retry 3 times with exponential backoff (2s, 4s, 8s)
- Rate limits: Automatic backoff and retry
- Temporary GitHub issues: Automatic retry
- Auth errors: Notify user (no retry)

### 3. Duplicate Prevention
- Tracks submission IDs
- Compares code content
- Skips identical solutions
- **Never creates duplicate commits**

### 4. Service Worker Resilience
- Queue processed on startup
- Alarm-based processing every 2 minutes
- Jobs recovered after crashes
- Processing locks prevent race conditions

### 5. Error Handling
- Distinguishes retryable vs permanent errors
- Failed syncs saved for manual retry
- Clear error messages
- Debugging information logged

---

## 🎛️ Configuration

### Auto-Sync Toggle

**Location:** Extension popup → Auto Sync toggle

**States:**
- ✅ **ON** (Default): All accepted submissions sync automatically
- ❌ **OFF**: No automatic syncing (manual button only)

**Behavior:**
- Setting persists across browser restarts
- Takes effect immediately
- Can toggle at any time
- Does not affect historical sync

### Manual Sync Button

**Location:** On LeetCode problem pages (bottom left)

**When to use:**
- Auto-sync is disabled
- Want to sync current editor code
- Re-sync after fixing a problem

**Button:** Green "Sync to GitHub" floating button

---

## 🐛 Troubleshooting

### Problem: Nothing happens after "Accepted"

**Checks:**
1. Is Auto-Sync enabled?
   - Open popup → Check "Auto Sync" toggle is ON
   
2. Is GitHub connected?
   - Open popup → Should show profile picture
   - Should show "Connected: @shriyash2006"

3. Check browser console:
   - Press F12 on LeetCode page
   - Go to Console tab
   - Look for CodeSync logs

4. Check service worker:
   - Go to `chrome://extensions/`
   - Find CodeSync → Click "service worker"
   - Check Console for errors

### Problem: Error notification appears

**Network Errors:**
- Will automatically retry 3 times
- Check internet connection
- Wait for retry

**Auth Errors (401/403):**
- Token expired or invalid
- Go to Settings → GitHub Auth
- Disconnect and reconnect with new token

**Rate Limit:**
- GitHub API limit reached
- Wait 1 hour
- Extension will retry automatically

### Problem: Duplicate submissions

**This is prevented automatically:**
- Each submission ID tracked
- Code content compared
- Duplicates skipped with notification

**To force re-sync:**
- Use manual "Sync to GitHub" button
- Or delete from GitHub and resubmit

### Problem: Wrong code synced

**This should never happen:**
- Extension intercepts exact submitted code
- Code captured at submission time
- Not from editor after submission

**If it happens:**
1. Check service worker logs
2. Report issue with submission ID
3. Use manual sync button with correct code

---

## 📊 Monitoring

### Extension Popup

**Shows:**
- Connection status
- GitHub account
- Repository name
- Auto-sync status
- Total problems synced (Easy/Medium/Hard)
- Last sync time
- Recent activity with commit SHAs

### Sync Queue (Settings)

**Access:** Settings → Advanced → Sync Queue

**Shows:**
- Pending submissions
- Currently uploading
- Retrying jobs
- Failed syncs
- Processing status

**Actions:**
- Retry failed syncs
- Clear queue
- View error details

---

## 🧪 Testing

### Acceptance Test

1. **Setup:**
   - Install extension
   - Connect GitHub
   - Enable Auto-Sync
   - Close popup completely

2. **Test:**
   - Go to: https://leetcode.com/problems/two-sum/
   - Write any solution
   - Click Submit
   - Wait for "Accepted"
   - **DO NOT** interact with extension

3. **Verify:**
   - Chrome notification: "Successfully Committed! 🎉"
   - Go to: https://github.com/shriyash2006/Leetcode-Solutions
   - Should see folder: `1. Two Sum/`
   - Should see file: `Solution.java`
   - Should see commit in history

4. **Success Criteria:**
   - ✅ No manual action needed
   - ✅ Code synced automatically
   - ✅ Correct folder structure
   - ✅ Real Git commit created

---

## 🔬 Advanced Features

### Queue Management

**Persistent Storage:**
```javascript
// Jobs saved to chrome.storage.local
{
  id: 'job_123',
  submission: { /* submission data */ },
  state: 'PENDING',
  addedAt: timestamp,
  attempts: 0,
  lastAttempt: null,
  error: null
}
```

**States:**
- `DETECTED`: Initial detection
- `PENDING`: Ready to process
- `ACCEPTED`: Validated as accepted
- `FETCHING_SOURCE`: Retrieving code
- `READY_TO_UPLOAD`: Ready for GitHub
- `UPLOADING`: Currently uploading
- `SYNCED`: Successfully synced
- `FAILED`: Permanently failed
- `RETRY_PENDING`: Scheduled for retry
- `SKIPPED`: Duplicate/disabled

### Retry Strategy

**Exponential Backoff:**
- Attempt 1: Immediate
- Attempt 2: 2 seconds later
- Attempt 3: 4 seconds later
- Attempt 4: 8 seconds later
- Max attempts: 3

**Retryable Errors:**
- Network failures
- Timeout errors
- 5xx server errors
- Rate limit errors

**Non-Retryable Errors:**
- 401 (Invalid token)
- 403 (No permission)
- 404 (Repo not found)
- Validation errors

### Service Worker Alarms

**Queue Processing Alarm:**
- Runs every 2 minutes
- Processes pending jobs
- Handles retries
- Cleans up old jobs

**Benefits:**
- Resilient to service worker suspension
- Handles jobs even after browser restart
- Ensures no submission is lost

---

## 📈 Performance

**Timing:**
- Detection: <100ms after "Accepted"
- Queue addition: <50ms
- GitHub upload: 1-3 seconds
- Total time: 2-5 seconds from "Accepted" to commit

**Rate Limits:**
- Respects GitHub API limits (5000/hour)
- Automatic backoff on rate limit
- Historical sync: 1.5s delay between submissions
- Normal sync: Immediate

**Resource Usage:**
- Memory: <5MB
- Storage: <1MB per 100 submissions
- CPU: Minimal (event-driven)
- Network: Only GitHub API calls

---

## 🔒 Security

**Token Safety:**
- Stored in chrome.storage.local (encrypted by browser)
- Never logged or exposed
- Scoped to minimum required permissions
- Can be revoked anytime

**Code Privacy:**
- Code never sent to third-party servers
- Only sent to your GitHub repository
- HTTPS-only connections
- No tracking or analytics

**Permissions:**
- `storage`: Save settings and queue
- `tabs`: Detect LeetCode pages
- `scripting`: Inject code interceptor
- `cookies`: LeetCode authentication
- `notifications`: Show sync status
- `alarms`: Process queue periodically

---

## 🎓 Best Practices

1. **Keep GitHub token secure**
   - Don't share screenshots with token visible
   - Regenerate if accidentally exposed
   - Use token expiration (90 days)

2. **Enable Auto-Sync**
   - Default is ON
   - Only disable if you want manual control
   - Remember to enable for automatic sync

3. **Monitor notifications**
   - Watch for success confirmations
   - Act on error notifications promptly
   - Check auth errors immediately

4. **Verify first sync**
   - Test with a simple problem
   - Check GitHub repo structure
   - Confirm commit appears

5. **Regular maintenance**
   - Check failed syncs occasionally
   - Retry failed jobs if needed
   - Clean up queue if issues persist

---

## ❓ FAQ

**Q: Do I need to keep the popup open?**
A: No! Close it anytime. Sync happens in the background.

**Q: Do I need to keep the LeetCode tab open?**
A: Only while submitting. After "Accepted", you can close it.

**Q: What if I close the browser?**
A: Submissions in queue will process when you restart.

**Q: Can I sync multiple problems quickly?**
A: Yes! Submit multiple problems, all will queue and sync.

**Q: What if GitHub is down?**
A: Extension will retry automatically. Check notifications.

**Q: Can I disable auto-sync temporarily?**
A: Yes! Toggle "Auto Sync" in popup. Enable when ready.

**Q: Will it sync old submissions?**
A: No. Only new submissions after setup. Use Historical Sync for old ones.

**Q: What languages are supported?**
A: Java, Python, C++, JavaScript, and many more. Check constants.js.

**Q: Can I customize folder structure?**
A: Current format is fixed: `{number}. {title}/Solution.{ext}`

**Q: How do I know if sync succeeded?**
A: Chrome notification + check GitHub repo + popup shows history.

---

## 🎉 Success!

Your CodeSync extension is now fully automatic. Just solve, submit, and watch your GitHub profile grow! 🚀

For issues or questions, check logs in service worker console or report on GitHub.

Happy Coding! 💻
