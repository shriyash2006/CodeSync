# CodeSync Documentation

Welcome to CodeSync documentation! This folder contains comprehensive guides to help you set up and troubleshoot your **fully automatic** LeetCode to GitHub synchronization.

## 🎯 Quick Navigation

### 🚀 Getting Started
- **New User?** Start with [`../QUICK_START.md`](../QUICK_START.md) (5 minutes)
- **Just Upgraded?** Read [`../NEXT_STEPS.md`](../NEXT_STEPS.md)

### 📚 Complete Guides
- **[AUTOMATIC_SYNC.md](AUTOMATIC_SYNC.md)** - Everything about automatic sync
- **[PERMISSION_FIX.md](PERMISSION_FIX.md)** - Fix 403 permission errors
- **[TROUBLESHOOTING.md](TROUBLESHOOTING.md)** - General troubleshooting

### 🔧 Advanced
- **[GITHUB_APP_SETUP.md](GITHUB_APP_SETUP.md)** - GitHub OAuth App setup
- **[LEETCODE_API_LIMITATIONS.md](LEETCODE_API_LIMITATIONS.md)** - LeetCode API details
- **[test-token.html](test-token.html)** - Test your GitHub token (open in browser)

---

## 🎉 What's New in v2.0

### Fully Automatic Synchronization

**Before:** Manual sync button required  
**After:** Submit on LeetCode → Automatically appears on GitHub

### Key Features
- ⚡ Zero manual steps
- 🔔 Chrome notifications
- 🛡️ Persistent queue (survives crashes)
- 🔄 Smart retries (3 attempts)
- 📊 Real-time progress

---

## 📋 Common Issues & Quick Solutions

### 1. GitHub Permission Error (403)
```
Error: GitHub permission denied (403): Resource not accessible by personal access token
```

**Quick Fix:**
1. Go to https://github.com/settings/tokens
2. Generate new token with `repo` scope ✅
3. Add to extension: Settings → GitHub Auth → Paste token
4. **Full guide:** [PERMISSION_FIX.md](PERMISSION_FIX.md)

---

### 2. Extension Not Syncing
```
Symptom: Submit LeetCode problem but nothing happens
```

**Quick Fix:**
1. Check if you're logged into LeetCode
2. Settings → LeetCode & Preferences → Enable Auto-Sync ✅
3. Try manual sync button (bottom left of LeetCode page)
4. **Full guide:** [AUTOMATIC_SYNC.md](AUTOMATIC_SYNC.md#troubleshooting)

---

### 3. Repository Not Found (404)
```
Error: Repository not found or not accessible
```

**Quick Fix:**
1. Create repository: https://github.com/new
2. Name: `Leetcode-Solutions`
3. Make it public (or grant token access if private)
4. Update extension: Settings → Repository → Save
5. **Full guide:** [PERMISSION_FIX.md](PERMISSION_FIX.md#problem-404-repository-not-found)

---

### 4. Token Expired (401)
```
Error: GitHub authentication failed (401): Invalid or expired token
```

**Quick Fix:**
1. Go to https://github.com/settings/tokens
2. Check if token is expired
3. Generate new token with same settings
4. Update in extension: Settings → GitHub Auth

---

### 5. Historical Sync Not Working
```
Symptom: "0 solutions committed" when syncing historical submissions
```

**Quick Fix:**
1. Make sure you're logged into LeetCode
2. Keep a LeetCode tab open during sync
3. Ensure token has write permission
4. **Full guide:** [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

---

## 🧪 Testing Tools

### Test Your Token
Open **[test-token.html](test-token.html)** in your browser to:
- ✅ Verify token is valid
- ✅ Check token has `repo` scope
- ✅ Test repository write access
- ✅ See exactly what's wrong

### Check Setup Script
Run from extension directory:
```bash
./check-setup.sh
```

Checks:
- ✅ Repository exists
- ✅ Extension files present
- ✅ Documentation available

---

## 📖 Documentation Index

### User Guides

| Document | Purpose | When to Read |
|----------|---------|--------------|
| [AUTOMATIC_SYNC.md](AUTOMATIC_SYNC.md) | Complete automatic sync manual | Understanding how it works |
| [PERMISSION_FIX.md](PERMISSION_FIX.md) | Fix GitHub permission errors | Getting 403 errors |
| [TROUBLESHOOTING.md](TROUBLESHOOTING.md) | General problem solving | Any issues |

### Setup Guides

| Document | Purpose | When to Read |
|----------|---------|--------------|
| [`../QUICK_START.md`](../QUICK_START.md) | 5-minute setup guide | First time setup |
| [`../NEXT_STEPS.md`](../NEXT_STEPS.md) | Post-upgrade checklist | After updating extension |
| [GITHUB_APP_SETUP.md](GITHUB_APP_SETUP.md) | OAuth Device Flow setup | Alternative to PAT |

### Technical Docs

| Document | Purpose | Audience |
|----------|---------|----------|
| [`../IMPLEMENTATION_SUMMARY.md`](../IMPLEMENTATION_SUMMARY.md) | Technical details | Developers |
| [`../CHANGELOG.md`](../CHANGELOG.md) | Version history | All users |
| [LEETCODE_API_LIMITATIONS.md](LEETCODE_API_LIMITATIONS.md) | API constraints | Advanced users |

---

## 🎓 Step-by-Step Guides

### Initial Setup (First Time Users)

1. **Install Extension**
   - Load unpacked in Chrome: `chrome://extensions`
   - Enable Developer mode
   - Select extension folder

2. **Create GitHub Token**
   - Follow: [PERMISSION_FIX.md - Step 1](PERMISSION_FIX.md#step-1-create-a-new-github-token)
   - Must have `repo` scope

3. **Connect to GitHub**
   - Extension → Settings → GitHub Auth
   - Paste token → Save & Verify

4. **Configure Repository**
   - Settings → Repository tab
   - Enter: `your-username/Leetcode-Solutions`
   - Validate access

5. **Test It**
   - Solve any LeetCode problem
   - Submit and get "Accepted"
   - Watch automatic sync

### Syncing Historical Solutions

1. **Open Settings**
   - Click extension icon → Settings
   - Go to "Historical Sync" tab

2. **Fetch Solutions**
   - Enter LeetCode username
   - Click "Fetch Recent Accepted Solutions"
   - Wait for list to load

3. **Select & Sync**
   - Check problems to sync
   - Click "Sync Selected to GitHub"
   - Wait for batch completion (1.5s delay per problem)

4. **Verify on GitHub**
   - Check your repository
   - See all synced solutions

---

## 🔍 Understanding Error Messages

| Error Code | Meaning | Solution | Documentation |
|------------|---------|----------|---------------|
| **403** | No write permission | Generate token with `repo` scope | [PERMISSION_FIX.md](PERMISSION_FIX.md) |
| **401** | Invalid/expired token | Create new token | [PERMISSION_FIX.md](PERMISSION_FIX.md) |
| **404** | Repository not found | Create repo or check name | [PERMISSION_FIX.md](PERMISSION_FIX.md#problem-404-repository-not-found) |
| **409** | Conflict (file exists) | Extension handles automatically | - |
| **Rate Limit** | Too many API calls | Wait 1 hour | [TROUBLESHOOTING.md](TROUBLESHOOTING.md) |

---

## 🎯 Best Practices

### Token Management
- ✅ Use tokens with expiration (90 days or 1 year)
- ✅ Revoke old tokens when creating new ones
- ✅ Never share tokens publicly
- ✅ Use fine-grained tokens for better security

### Repository Setup
- ✅ Use public repositories for portfolio
- ✅ Add a custom README introduction (preserved by extension)
- ✅ Enable GitHub Pages to showcase solutions
- ✅ Add topics/tags for discoverability

### Sync Settings
- ✅ Enable auto-sync for convenience
- ✅ Keep LeetCode tab open while solving
- ✅ Sync historical solutions to build profile
- ✅ Verify commits after first sync

---

## 🆘 Still Having Issues?

### Check Extension Logs

**Popup Console:**
1. Right-click extension icon
2. Click "Inspect"
3. Go to Console tab
4. Look for error messages

**Service Worker Console:**
1. Go to `chrome://extensions/`
2. Enable Developer mode
3. Find CodeSync
4. Click "service worker"
5. Check Console tab

### Verify Configuration

**GitHub Connection:**
- Settings → GitHub Auth
- Should show profile picture
- Should show "Connected" status

**Repository Access:**
- Settings → Repository
- Click "Validate Repository Access"
- Should show "Write permission: Granted ✅"

**Auto-Sync Status:**
- Settings → LeetCode & Preferences
- Verify "Enable Auto-Sync" is ON

### Get Detailed Help

1. **Read full guide:** [AUTOMATIC_SYNC.md](AUTOMATIC_SYNC.md)
2. **Test your token:** Open [test-token.html](test-token.html)
3. **Check general issues:** [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
4. **GitHub setup:** [GITHUB_APP_SETUP.md](GITHUB_APP_SETUP.md)

---

## 📞 Support Resources

- **GitHub Issues:** Report bugs on the repository
- **Documentation:** Read all guides in this folder
- **Token Testing:** Use test-token.html
- **Setup Check:** Run ../check-setup.sh

---

## 🎉 Success Checklist

Before reporting issues, verify:

- [ ] GitHub token has `repo` scope
- [ ] Token is not expired
- [ ] Repository exists and is accessible
- [ ] Extension shows "Connected" status
- [ ] Repository validation passes
- [ ] Auto-sync is enabled
- [ ] Logged into LeetCode
- [ ] Submitted problem shows "Accepted"

---

## 📈 What's Next?

Once everything is working:

1. **Build Your Profile**
   - Solve problems daily
   - Watch your GitHub graph fill up
   - Share repository link

2. **Showcase Your Work**
   - Pin repository on GitHub profile
   - Add to LinkedIn
   - Include in resume/portfolio

3. **Track Progress**
   - README shows stats automatically
   - Easy/Medium/Hard counts
   - Total problems solved

4. **Advanced Features**
   - Custom README sections (preserved)
   - Multiple language support
   - Commit history tracking

---

**Happy coding!** 🚀

Your journey from LeetCode problems to GitHub portfolio is now fully automatic.

For the latest updates, check [`../CHANGELOG.md`](../CHANGELOG.md)

