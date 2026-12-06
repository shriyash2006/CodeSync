# 🚀 Firefox Submission Quick Start

## Ready to Submit? Here's Your 5-Minute Guide!

---

## ✅ What You Need

1. **Firefox Add-ons Developer Account**
   - Sign up: https://addons.mozilla.org/developers/
   - Free, takes 2 minutes

2. **Your Package**
   - File: `dist/codesync-firefox-v2.0.0.zip` (59KB)
   - Status: ✅ READY TO UPLOAD

---

## 📤 Submission Steps (5 Minutes)

### 1. Go to Firefox Developer Hub
🔗 https://addons.mozilla.org/developers/

### 2. Click "Submit a New Add-on"
- Choose "On this site" (not self-hosted)
- Upload: `dist/codesync-firefox-v2.0.0.zip`

### 3. Fill Out the Form

**Basic Info:**
- **Name:** CodeSync – LeetCode to GitHub
- **Summary:** Automatically synchronizes accepted LeetCode submissions to your GitHub repository with real Git commits.
- **Category:** Developer Tools

**Description (copy this):**
```
CodeSync automatically syncs your LeetCode solutions to GitHub the moment you get "Accepted"!

✨ Features:
• Fully automatic sync - no manual buttons
• Persistent queue system (never lose a submission)
• Smart retries with exponential backoff
• Chrome notifications for sync status
• Historical sync (past 30 submissions)
• Duplicate detection
• Multiple language support
• Works with private repositories

🚀 How It Works:
1. Solve a LeetCode problem
2. Get "Accepted"
3. CodeSync detects and queues it instantly
4. Syncs to GitHub automatically
5. Get a notification when complete

Perfect for building your GitHub portfolio, tracking progress, and backing up solutions!

📦 Open Source: https://github.com/shriyash2006/CodeSync
```

**Version Notes:**
```
v2.0.0 - Major update with Firefox support
- Fully automatic sync (no manual buttons)
- Persistent queue system
- Cross-browser compatibility
- Smart retry logic with exponential backoff
- Chrome/Firefox notifications
```

**License:** MIT License

**Homepage:** https://github.com/shriyash2006/CodeSync

**Support Email:** (your email here)

**Tags:** leetcode, github, sync, automation, developer, productivity

### 4. Privacy & Permissions

**Why do you need these permissions?**

- **storage:** Save user settings, GitHub token, and sync history locally
- **tabs:** Detect when user is on leetcode.com and open GitHub repo links
- **scripting:** Inject content script to detect "Accepted" submissions on LeetCode
- **cookies:** Access LeetCode session to fetch submission code (only used on leetcode.com)
- **notifications:** Show sync status notifications (success, error, retry)
- **alarms:** Schedule periodic queue processing for reliable sync

**Does your extension collect user data?**
No. CodeSync operates entirely client-side. No data is sent to any servers except:
- GitHub API (to push code to your repository)
- LeetCode API (to fetch submission details)

No tracking, no analytics, no telemetry. Your GitHub token is stored securely in browser.storage and never leaves your device.

**Privacy Policy URL:**
https://github.com/shriyash2006/CodeSync#privacy

### 5. Source Code (if requested)

If Mozilla asks for source code, upload: `dist/codesync-source-v2.0.0.zip`

**Build instructions:**
```
No build step required. This extension uses native ES6 modules.
All source code is in /src directory, unminified and readable.
To test:
1. Load extension in Firefox via about:debugging
2. Navigate to leetcode.com and solve a problem
3. Extension will auto-sync to GitHub
```

### 6. Submit!

Click **Submit Version** and you're done!

---

## ⏱️ What Happens Next?

1. **Automated Validation** (2-5 minutes)
   - Mozilla's automated linter checks manifest
   - Should pass ✅ (we already validated everything)

2. **Manual Review** (1-7 days)
   - Mozilla reviewer checks code and permissions
   - May ask questions or request changes

3. **Approval & Publication** (instant)
   - Extension goes live on Firefox Add-ons
   - Users can install immediately
   - You get email notification

---

## 📧 Common Review Questions

**Q: Why do you need cookies permission?**
A: To access the user's LeetCode session and fetch their submission code. This only works on leetcode.com and is required to get the actual code that was submitted.

**Q: Why do you need scripting permission?**
A: To inject a content script on leetcode.com that detects when the user gets "Accepted" on a problem.

**Q: Does this collect user data?**
A: No. All operations are local. We only communicate with GitHub (to push code) and LeetCode (to fetch submission details). No third-party services, no analytics.

**Q: Can I see the source code?**
A: Yes! Fully open source: https://github.com/shriyash2006/CodeSync

---

## 🎉 After Approval

Your extension will be available at:
```
https://addons.mozilla.org/firefox/addon/codesync/
```

Share this link with Firefox users!

---

## 🐛 If Something Goes Wrong

**Validation Failed?**
- Check the error message
- Usually it's a minor manifest issue
- Fix and re-upload

**Review Rejected?**
- Mozilla will tell you exactly what to fix
- Usually permission clarification or minor code change
- Fix, bump version to 2.0.1, and resubmit

**Need Help?**
- Mozilla Developer Hub: https://developer.mozilla.org/
- AMO Forum: https://discourse.mozilla.org/c/add-ons/
- GitHub Issues: https://github.com/shriyash2006/CodeSync/issues

---

## 📊 Comparison: Chrome vs Firefox Review

| Aspect | Chrome Web Store | Firefox Add-ons |
|--------|-----------------|-----------------|
| Review Time | 1-3 days | 1-7 days |
| Automated Check | Yes | Yes |
| Manual Review | Light | Thorough |
| Source Code | Optional | Sometimes required |
| Approval Rate | ~95% | ~90% |
| Updates | Auto (after first) | Auto (after first) |

---

## ✅ Your Checklist

- [ ] Firefox Developer account created
- [ ] Package ready: `dist/codesync-firefox-v2.0.0.zip`
- [ ] Form filled out (name, description, permissions)
- [ ] Privacy policy addressed
- [ ] Source code ready (if needed)
- [ ] Submitted!

---

## 🎯 Pro Tips

1. **Respond quickly** to reviewer questions (they appreciate fast turnaround)
2. **Be transparent** about permissions (explain why you need each one)
3. **Monitor your email** for Mozilla notifications
4. **Test thoroughly** before submitting to avoid rejection

---

## 🚀 You're All Set!

Go submit your extension: https://addons.mozilla.org/developers/

Good luck! 🎉

---

**Questions?** Open an issue: https://github.com/shriyash2006/CodeSync/issues
