# GitHub Permission Error (403) - Comprehensive Fix Guide

## 🔴 The Error You're Seeing

```
GitHub permission denied (403): Resource not accessible by personal access token. Write permission required.
```

## 🎯 Root Cause

Your GitHub Personal Access Token (PAT) does not have the **`repo`** scope, which is required to:
- Create files in repositories
- Update files in repositories  
- Commit changes to repositories

## ✅ Complete Fix - Step by Step

### Step 1: Create a New GitHub Token

#### Option A: Classic Token (Easiest)

1. **Navigate to Token Settings**
   ```
   https://github.com/settings/tokens
   ```
   Or: GitHub → Profile Picture → Settings → Developer settings → Personal access tokens → Tokens (classic)

2. **Generate New Token**
   - Click **"Generate new token"** → **"Generate new token (classic)"**

3. **Configure the Token**
   ```
   Token name:    CodeSync LeetCode Extension
   Expiration:    No expiration (or your preference)
   
   Scopes (check these):
   ✅ repo (Full control of private repositories)
      ├── ✅ repo:status
      ├── ✅ repo_deployment  
      ├── ✅ public_repo
      ├── ✅ repo:invite
      └── ✅ security_events
   ```

4. **Generate and Copy**
   - Click **"Generate token"** at the bottom
   - **⚠️ Copy the token NOW** - you won't see it again!
   - Token format: `ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

#### Option B: Fine-Grained Token (More Secure)

1. **Navigate to Fine-Grained Tokens**
   ```
   https://github.com/settings/personal-access-tokens/new
   ```

2. **Configure Token**
   ```
   Token name:        CodeSync LeetCode Extension
   Expiration:        90 days (or your preference)
   Resource owner:    shriyash2006
   ```

3. **Repository Access**
   - Select: **"Only select repositories"**
   - Choose: **`Leetcode-Solutions`**

4. **Repository Permissions**
   ```
   Contents:          Read and write ✅ (REQUIRED)
   Metadata:          Read-only (automatically selected)
   Commit statuses:   Read and write (optional)
   ```

5. **Generate and Copy**
   - Click **"Generate token"**
   - Copy immediately

---

### Step 2: Add Token to Extension

1. **Open CodeSync Extension**
   - Click the CodeSync icon in your browser toolbar
   - Click **"SETTINGS"** button

2. **Navigate to GitHub Auth Tab**
   - Select **"GitHub Auth"** tab on the left

3. **Disconnect Current Token** (if connected)
   - Click **"Disconnect GitHub"** button
   - Confirm disconnection

4. **Add New Token**
   - Scroll to **"Personal Access Token (PAT)"** section
   - Paste your token in the input field
   - Click **"Save & Verify Token"**

5. **Verify Connection**
   - You should see: ✅ **"GitHub connected successfully as @shriyash2006!"**
   - Your profile picture and username should appear at the top

---

### Step 3: Verify Repository Access

1. **Go to Repository Tab**
   - Click **"Repository"** tab in settings

2. **Check Repository Settings**
   ```
   Repository:    shriyash2006/Leetcode-Solutions
   Branch:        main
   ```

3. **Test Access**
   - Click **"Validate Repository Access"** button
   - Expected result: ✅ **"Write permission: Granted ✅"**

---

### Step 4: Test the Sync

1. **Open LeetCode**
   - Go to https://leetcode.com/problemset/

2. **Solve a Problem**
   - Try an easy one: [Two Sum](https://leetcode.com/problems/two-sum/)
   - Write any solution (doesn't need to be optimal)

3. **Submit Solution**
   - Click **"Submit"**
   - Wait for **"Accepted"** status

4. **Check Sync**
   - You should see a toast notification: 🎉 **"CodeSync: Successfully Committed!"**
   - Click the GitHub link in the notification to view your commit

5. **Verify on GitHub**
   - Go to: https://github.com/shriyash2006/Leetcode-Solutions
   - You should see a new folder with your solution

---

## 🔧 Troubleshooting

### Problem: Still Getting 403 Error

**Possible Causes:**
1. Token expired
2. Token doesn't have `repo` scope
3. Repository name is incorrect
4. Repository is private and token doesn't have access

**Solutions:**
```bash
# 1. Check token scopes
# Go to: https://github.com/settings/tokens
# Find your token and verify it has "repo" scope

# 2. Verify repository exists and is accessible
# Visit: https://github.com/shriyash2006/Leetcode-Solutions
# Make sure you're logged in and can access it

# 3. For fine-grained tokens
# Go to: https://github.com/settings/personal-access-tokens
# Edit token → Verify repository is selected and has "Contents: Read and write"
```

---

### Problem: Token Works But No Sync

**Possible Causes:**
1. Auto-sync is disabled
2. Submission already synced
3. Not logged into LeetCode

**Solutions:**
1. **Check Auto-Sync Setting**
   - Settings → LeetCode & Preferences
   - Verify **"Enable Auto-Sync"** is ON ✅

2. **Check Browser Console**
   - Press F12 to open DevTools
   - Go to Console tab
   - Look for CodeSync logs

3. **Manual Sync**
   - On LeetCode problem page
   - Click the **"Sync to GitHub"** button (bottom left)

---

### Problem: 404 Repository Not Found

**Cause:** Repository doesn't exist or token doesn't have access

**Solutions:**
1. **Verify Repository Exists**
   ```
   https://github.com/shriyash2006/Leetcode-Solutions
   ```
   If it doesn't exist, create it:
   - Go to https://github.com/new
   - Repository name: `Leetcode-Solutions`
   - Make it public or private (your choice)
   - Don't initialize with README (extension will create it)
   - Click "Create repository"

2. **Update Extension Settings**
   - Settings → Repository
   - Enter: `shriyash2006/Leetcode-Solutions`
   - Click "Save Repository Settings"

---

### Problem: Sync History Shows 0 Commits

**Possible Causes:**
1. No accepted submissions yet
2. Submissions were before extension was installed
3. GitHub token wasn't connected during submissions

**Solutions:**
1. **Sync Historical Submissions**
   - Settings → Historical Sync tab
   - Enter LeetCode username: `SHRIYASH_SAHU`
   - Click **"Fetch Recent Accepted Solutions"**
   - Select problems to sync
   - Click **"Sync Selected to GitHub"**

2. **Submit a New Problem**
   - Go solve any easy LeetCode problem
   - Submit and wait for "Accepted"
   - Extension will auto-sync

---

## 📋 Quick Checklist

Before reporting issues, verify:

- [ ] GitHub token has `repo` scope (for classic tokens)
- [ ] GitHub token has "Contents: Read and write" (for fine-grained tokens)
- [ ] Extension shows "Connected" status with your GitHub profile
- [ ] Repository validation shows "Write permission: Granted ✅"
- [ ] Repository name is exactly: `shriyash2006/Leetcode-Solutions`
- [ ] You're logged into LeetCode in the same browser
- [ ] Auto-sync is enabled in settings
- [ ] Browser console shows no critical errors (F12 → Console)

---

## 🎬 Video Tutorial

Watch this guide: [How to Create GitHub Personal Access Token](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token)

---

## 💡 Understanding Token Scopes

| Scope | What It Allows | Required? |
|-------|----------------|-----------|
| `repo` | Full control of private and public repositories | ✅ YES |
| `repo:status` | Access commit status | Auto-included with `repo` |
| `public_repo` | Access public repositories only | ⚠️ Not enough (won't work for private repos) |
| `gist` | Create gists | ❌ No |
| `user` | Read user profile | ❌ No |

**Important:** The extension needs **full `repo` scope**, not just `public_repo`.

---

## 🔐 Security Best Practices

1. **Never share your token** - It's like a password
2. **Use token expiration** - Set to 90 days or 1 year
3. **Revoke old tokens** - Delete unused tokens at https://github.com/settings/tokens
4. **Use fine-grained tokens** - More secure, scoped to specific repositories
5. **Monitor token usage** - GitHub shows when tokens are used

---

## 📞 Still Need Help?

1. **Check Extension Console Logs**
   ```
   1. Right-click CodeSync extension icon
   2. Select "Inspect popup" or "Inspect"
   3. Go to Console tab
   4. Look for error messages
   ```

2. **Check Background Service Worker Logs**
   ```
   1. Go to: chrome://extensions/
   2. Enable "Developer mode" (top right)
   3. Find "CodeSync" extension
   4. Click "service worker" under "Inspect views"
   5. Check Console for errors
   ```

3. **Export Diagnostic Info**
   - Settings → GitHub Auth
   - Note your connection status
   - Check if user and repo are both valid

4. **Common Error Messages**
   - `403`: Token doesn't have permissions (use this guide)
   - `404`: Repository not found or no access
   - `401`: Token is invalid or expired
   - `Rate limit`: Too many API requests (wait an hour)

---

## 🎯 Expected Behavior

Once properly configured:

1. **Solve on LeetCode** → Submit → Get "Accepted" ✅
2. **Extension Detects** → Shows notification "Syncing..." 
3. **Creates Commit** → Uploads to `shriyash2006/Leetcode-Solutions`
4. **Shows Success** → 🎉 "Successfully Committed!" with GitHub link
5. **Updates README** → Adds problem to index

**Folder Structure:**
```
Leetcode-Solutions/
├── README.md
├── 1. Two Sum/
│   └── Solution.java
├── 2. Add Two Numbers/
│   └── Solution.java
└── 3. Longest Substring Without Repeating Characters/
    └── Solution.java
```

---

## ✨ Tips for Best Experience

1. **Keep LeetCode tab open** while solving problems
2. **Stay logged into GitHub** in the same browser
3. **Use descriptive variable names** in your solutions (they'll be on GitHub!)
4. **Sync historical solutions** to build your profile
5. **Share your GitHub repo** on LinkedIn/Resume

---

Good luck with your LeetCode journey! 🚀
