# 🚀 CodeSync Quick Start - Automatic LeetCode to GitHub Sync

## ⚡ What You Get

Submit a solution on LeetCode → It automatically appears on GitHub. **Zero manual steps.**

---

## 📋 Setup (5 Minutes)

### Step 1: Install Extension (1 minute)

```bash
# Open Chrome
chrome://extensions/

# Enable Developer mode (top-right toggle)
# Click "Load unpacked"
# Select: /Users/shriyashsahu/Downloads/CodeSync
```

---

### Step 2: Create GitHub Token (2 minutes)

1. **Open:** https://github.com/settings/tokens
2. **Click:** "Generate new token (classic)"
3. **Configure:**
   - Name: `CodeSync`
   - Expiration: `90 days`
   - Scope: ✅ **Check `repo`** ← CRITICAL!
4. **Generate** and **copy token** (starts with `ghp_`)

---

### Step 3: Connect GitHub (1 minute)

1. **Click** CodeSync icon in toolbar
2. **Click** "SETTINGS"
3. **Paste** token in "Personal Access Token" field
4. **Click** "Save & Verify Token"
5. **Verify:** Should show ✅ "GitHub connected successfully as @shriyash2006!"

---

### Step 4: Verify Setup (1 minute)

1. **Go to** "Repository" tab
2. **Verify:**
   ```
   Repository: shriyash2006/Leetcode-Solutions
   Branch:     main
   ```
3. **Click** "Validate Repository Access"
4. **Verify:** Should show ✅ "Write permission: Granted ✅"

---

## 🎮 Using It

### Your Workflow

```
1. Open LeetCode
2. Solve a problem
3. Click Submit
4. Wait for "Accepted" ✅
5. Done! 🎉
```

**That's it!** Extension does everything else automatically.

---

### What Happens Automatically

**After "Accepted":**
- ⚡ Instant notification: "Syncing to GitHub..."
- 📁 Folder created: `1. Two Sum/`
- 📄 File created: `Solution.java`
- 💾 Git commit made
- 📊 README updated
- 🎉 Success notification with commit link

**Time:** 2-5 seconds from "Accepted" to GitHub

---

## ✅ Acceptance Test

**Test it works:**

1. **Close** the CodeSync popup completely
2. **Go to:** https://leetcode.com/problems/two-sum/
3. **Write** any solution (doesn't need to be perfect)
4. **Submit** and get "Accepted"
5. **Wait** for notification: 🎉 "Successfully Committed!"
6. **Check:** https://github.com/shriyash2006/Leetcode-Solutions
7. **Verify:** Folder `1. Two Sum/` with `Solution.java` exists

**If this works, your setup is perfect!** ✅

---

## 🎛️ Settings

### Auto-Sync Toggle

**Location:** Click CodeSync icon → Auto Sync toggle

- ✅ **ON** (Default): Automatic sync for all accepted submissions
- ❌ **OFF**: No automatic sync (use manual button)

**Note:** Most users keep this ON always.

---

## 🔔 Notifications You'll See

### ✅ Success
```
🎉 CodeSync - Successfully Committed!
Problem: 100. Same Tree
File: 100. Same Tree/Solution.java
Commit: abc1234
```

### ⏳ In Progress
```
⏳ CodeSync - Syncing to GitHub...
Uploading solution for: Two Sum
```

### ❌ Error (will retry)
```
⚠️ CodeSync - Retry Scheduled
Problem: Two Sum
Network error - will retry in 4 seconds
```

### 🔐 Auth Needed
```
🔐 CodeSync - Authentication Required
GitHub token expired or invalid.
[Open Settings]
```

---

## 📁 Your GitHub Will Look Like

```
shriyash2006/Leetcode-Solutions/
├── README.md              ← Auto-updated with stats
├── 1. Two Sum/
│   └── Solution.java      ← Your code
├── 2. Add Two Numbers/
│   └── Solution.java
├── 3. Longest Substring Without Repeating Characters/
│   └── Solution.java
└── 100. Same Tree/
    └── Solution.java
```

**Perfect for:**
- 📊 Job applications
- 🔗 LinkedIn profile
- 📈 Tracking progress
- 🎓 Portfolio

---

## 🐛 Troubleshooting

### Nothing happens after "Accepted"

**Check:**
1. Auto-Sync is ON (click CodeSync icon to check)
2. GitHub is connected (popup shows profile picture)
3. Browser console (F12) for errors

### Getting error notifications

**403 Permission Error:**
- Your token doesn't have `repo` scope
- Go to Settings → GitHub Auth
- Generate new token with `repo` checked
- Reconnect

**Network errors:**
- Will retry automatically 3 times
- Check internet connection

**Auth errors:**
- Token expired
- Generate new token
- Update in Settings

---

## 💡 Pro Tips

1. **Keep LeetCode tab open** while submitting
2. **Enable notifications** in Chrome settings
3. **Pin the extension** for easy access
4. **Check popup** to see recent syncs
5. **Use manual button** to re-sync if needed

---

## 📚 More Info

- **Full Documentation:** `docs/AUTOMATIC_SYNC.md`
- **Permission Fix:** `docs/PERMISSION_FIX.md`
- **Troubleshooting:** `docs/TROUBLESHOOTING.md`
- **Token Testing:** `docs/test-token.html` (open in browser)

---

## 🎯 Remember

### You NEVER need to:
- ❌ Open the extension popup after submitting
- ❌ Click any sync button
- ❌ Copy code manually
- ❌ Create folders
- ❌ Commit manually
- ❌ Update README

### The extension handles EVERYTHING automatically! 🚀

---

## ✨ Success Checklist

Before solving problems, verify:

- [ ] Extension installed and enabled
- [ ] GitHub token has `repo` scope
- [ ] Token connected (popup shows profile)
- [ ] Repository validated (write permission granted)
- [ ] Auto-Sync is ON
- [ ] Acceptance test passed

**Once checked, you're ready!** Just solve and submit. 💪

---

## 🎉 You're All Set!

From now on:
1. Solve LeetCode problems
2. Submit solutions
3. Watch GitHub profile grow automatically

**Happy Coding!** 💻🚀

---

**Need Help?** Check service worker console:
```
chrome://extensions/ → CodeSync → service worker → Console
```
