# Firefox API Migration Example

This file shows the exact pattern to follow when migrating Chrome APIs to cross-browser compatible code.

## 📋 Migration Pattern

### Before (Chrome-only)
```javascript
/**
 * File: src/popup/popup.js (BEFORE)
 */

// Direct chrome API usage
chrome.runtime.sendMessage({ action: MESSAGE_ACTIONS.GET_STATUS }, (response) => {
  if (chrome.runtime.lastError || !response || !response.success) {
    updateBanner('error', 'Service worker unavailable.');
    return;
  }
  // ... handle response
});

chrome.tabs.create({ url: `https://github.com/${repo}` });

await storage.saveConfig({ autoSync: e.target.checked });
```

### After (Cross-browser)
```javascript
/**
 * File: src/popup/popup.js (AFTER)
 */

// Import from polyfill
import { runtime, tabs } from '../utils/browser-polyfill.js';
import { storage } from '../storage/storage.js';

// Use polyfill APIs
runtime.sendMessage({ action: MESSAGE_ACTIONS.GET_STATUS }, (response) => {
  if (runtime.lastError || !response || !response.success) {
    updateBanner('error', 'Service worker unavailable.');
    return;
  }
  // ... handle response
});

tabs.create({ url: `https://github.com/${repo}` });

await storage.saveConfig({ autoSync: e.target.checked });
```

---

## 🔧 Step-by-Step Migration

### Example: Migrating `src/popup/popup.js`

#### Step 1: Add Import at Top

```javascript
// Add at the very top of the file
import { runtime, tabs } from '../utils/browser-polyfill.js';
```

#### Step 2: Find All chrome.* Calls

Search the file for:
- `chrome.runtime`
- `chrome.tabs`
- `chrome.storage`
- `chrome.notifications`
- `chrome.alarms`
- `chrome.scripting`

#### Step 3: Replace Each Instance

**Example 1: runtime.sendMessage**
```javascript
// Before
chrome.runtime.sendMessage({ action: 'TEST' }, callback);

// After
runtime.sendMessage({ action: 'TEST' }, callback);
```

**Example 2: runtime.lastError**
```javascript
// Before
if (chrome.runtime.lastError) { ... }

// After
if (runtime.lastError) { ... }
```

**Example 3: tabs.create**
```javascript
// Before
chrome.tabs.create({ url: 'https://example.com' });

// After
tabs.create({ url: 'https://example.com' });
```

**Example 4: runtime.openOptionsPage**
```javascript
// Before
chrome.runtime.openOptionsPage ? chrome.runtime.openOptionsPage() : window.open('../options/options.html');

// After
runtime.openOptionsPage ? runtime.openOptionsPage() : window.open('../options/options.html');
```

---

## 📁 Files to Migrate (in order)

### 1. Storage (Already Compatible)
**File:** `src/storage/storage.js`

**Status:** ✅ Already has fallback logic

**Code:**
```javascript
const hasChromeStorage = () =>
  typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;

// Already handles both Chrome and Firefox
if (hasChromeStorage()) {
  // Use chrome.storage.local
}
```

**Action Needed:** None - already works!

---

### 2. Utilities - Notifications
**File:** `src/utils/notifications.js`

**Changes Needed:** 6 locations

**Before:**
```javascript
iconUrl: chrome.runtime.getURL('assets/icons/icon128.png'),
await chrome.notifications.create(notifId, options);
chrome.notifications.clear(notifId);
chrome.runtime.openOptionsPage();
chrome.notifications.onButtonClicked.addListener(listener);
chrome.notifications.onButtonClicked.removeListener(listener);
```

**After:**
```javascript
// Add at top
import { runtime, notifications } from './browser-polyfill.js';

// Replace chrome.* with imports
iconUrl: runtime.getURL('assets/icons/icon128.png'),
await notifications.create(notifId, options);
notifications.clear(notifId);
runtime.openOptionsPage();
notifications.onButtonClicked.addListener(listener);
notifications.onButtonClicked.removeListener(listener);
```

---

### 3. Popup
**File:** `src/popup/popup.js`

**Changes Needed:** 6 locations

**Migration:**
```javascript
// Add at top
import { runtime, tabs } from '../utils/browser-polyfill.js';

// Line ~30: GET_STATUS message
runtime.sendMessage({ action: MESSAGE_ACTIONS.GET_STATUS }, (response) => {
  if (runtime.lastError || !response || !response.success) {
    // ...
  }
});

// Line ~155: Open options page
runtime.openOptionsPage ? runtime.openOptionsPage() : window.open('../options/options.html');

// Line ~160: Create tab
tabs.create({ url: `https://github.com/${repo}` });

// Line ~164: Open options page (again)
runtime.openOptionsPage ? runtime.openOptionsPage() : window.open('../options/options.html');

// Line ~168: Open options page (again)
runtime.openOptionsPage ? runtime.openOptionsPage() : window.open('../options/options.html');
```

---

### 4. Options Page
**File:** `src/options/options.js`

**Changes Needed:** 8 locations

**Migration:**
```javascript
// Add at top
import { runtime } from '../utils/browser-polyfill.js';

// Replace all chrome.runtime.sendMessage with runtime.sendMessage
runtime.sendMessage({ action: MESSAGE_ACTIONS.GET_STATUS }, (response) => { ... });
runtime.sendMessage({ action: MESSAGE_ACTIONS.START_DEVICE_FLOW, clientId }, (res) => { ... });
runtime.sendMessage({ action: MESSAGE_ACTIONS.POLL_DEVICE_FLOW, clientId, deviceCode }, (res) => { ... });
runtime.sendMessage({ action: MESSAGE_ACTIONS.SET_PAT, token, expectedUsername }, (res) => { ... });
runtime.sendMessage({ action: MESSAGE_ACTIONS.DISCONNECT_GITHUB }, () => { ... });
runtime.sendMessage({ action: MESSAGE_ACTIONS.VALIDATE_REPO, repoString }, (res) => { ... });
runtime.sendMessage({ action: MESSAGE_ACTIONS.GET_REPOSITORIES }, (res) => { ... });
runtime.sendMessage({ action: MESSAGE_ACTIONS.FETCH_HISTORICAL_SUBMISSIONS, username, limit }, (res) => { ... });
```

---

### 5. Content Script
**File:** `src/content/leetcode-content.js`

**Changes Needed:** 4 locations

**Migration:**
```javascript
// Add at top
import { runtime } from '../utils/browser-polyfill.js';

// Line ~15: Message listener
runtime.onMessage.addListener((request, sender, sendResponse) => {
  // ...
});

// Line ~170: Send message
runtime.sendMessage(
  {
    action: MESSAGE_ACTIONS.SUBMISSION_DETECTED,
    submission: enriched
  },
  (response) => {
    if (runtime.lastError) {
      showToast({
        title: 'CodeSync: Background Sync Failed',
        message: runtime.lastError.message,
        type: 'error',
        duration: 8000
      });
      return;
    }
    // ...
  }
);
```

---

### 6. Background Service Worker
**File:** `src/background/service-worker.js`

**Changes Needed:** 15 locations

**Migration:**
```javascript
// Add at top
import { runtime, tabs, scripting, alarms } from '../utils/browser-polyfill.js';

// Line ~20: onInstalled listener
runtime.onInstalled.addListener(async (details) => { ... });

// Line ~27: onStartup listener
runtime.onStartup.addListener(async () => { ... });

// Line ~32: alarms.create
alarms.create('processQueue', { periodInMinutes: 2 });

// Line ~33: alarms.onAlarm
alarms.onAlarm.addListener((alarm) => { ... });

// Line ~175: onMessage listener
runtime.onMessage.addListener((message, sender, sendResponse) => { ... });

// Line ~295: tabs.query
openTabs = await tabs.query({ url: '*://*.leetcode.com/*' });

// Line ~300: tabs.create
temporaryTab = await tabs.create({ url: 'https://leetcode.com', active: false });

// Line ~304: tabs.onUpdated
tabs.onUpdated.removeListener(listener);
tabs.onUpdated.addListener(listener);
tabs.onUpdated.removeListener(listener);

// Line ~321: tabs.remove
await tabs.remove(temporaryTab.id);

// Line ~345: tabs.sendMessage
tabs.sendMessage(tab.id, { action: 'FETCH_SUBMISSION_DETAILS', submissionId: numericId }, (r) => {
  if (runtime.lastError || !r) resolve(null);
  // ...
});

// Line ~358: scripting.executeScript
const injection = await scripting.executeScript({
  target: { tabId: tab.id },
  func: async (subId) => { ... },
  args: [numericId]
});
```

---

## 🧪 Testing After Migration

### Test Each File

After migrating each file:

1. **Test in Chrome:**
   ```bash
   # Load unpacked extension
   # Test the specific feature
   # Check console for errors
   ```

2. **Test in Firefox:**
   ```bash
   # Load temporary add-on
   # Test the specific feature
   # Check console for errors
   ```

### Verify No Regressions

- [ ] Extension loads in both browsers
- [ ] Popup opens in both browsers
- [ ] Settings page works in both browsers
- [ ] All features work in Chrome (no regressions)
- [ ] All features work in Firefox (new support)

---

## ⚠️ Common Pitfalls

### 1. Forgetting to Import

```javascript
// ❌ Wrong - no import
runtime.sendMessage({ ... });  // ReferenceError!

// ✅ Correct - with import
import { runtime } from '../utils/browser-polyfill.js';
runtime.sendMessage({ ... });
```

### 2. Mixed chrome.* and browser.*

```javascript
// ❌ Wrong - inconsistent
import { runtime } from '../utils/browser-polyfill.js';
runtime.sendMessage({ ... });
chrome.tabs.create({ ... });  // Still using chrome!

// ✅ Correct - consistent
import { runtime, tabs } from '../utils/browser-polyfill.js';
runtime.sendMessage({ ... });
tabs.create({ ... });
```

### 3. Import Path Errors

```javascript
// ❌ Wrong - incorrect path
import { runtime } from './browser-polyfill.js';  // File not in same directory!

// ✅ Correct - proper relative path
import { runtime } from '../utils/browser-polyfill.js';
```

---

## 📝 Migration Checklist

For each file you migrate:

- [ ] Add imports at top of file
- [ ] Replace all `chrome.runtime` with `runtime`
- [ ] Replace all `chrome.storage` with `storage`
- [ ] Replace all `chrome.tabs` with `tabs`
- [ ] Replace all `chrome.notifications` with `notifications`
- [ ] Replace all `chrome.alarms` with `alarms`
- [ ] Replace all `chrome.scripting` with `scripting`
- [ ] Test in Chrome (verify no regression)
- [ ] Test in Firefox (verify it works)
- [ ] Check browser console for errors
- [ ] Commit changes

---

## 🎯 Order of Migration

Migrate in this order (easiest to hardest):

1. ✅ `src/storage/storage.js` - Already compatible
2. ⏳ `src/utils/notifications.js` - 6 changes
3. ⏳ `src/popup/popup.js` - 6 changes
4. ⏳ `src/options/options.js` - 8 changes
5. ⏳ `src/content/leetcode-content.js` - 4 changes
6. ⏳ `src/background/service-worker.js` - 15 changes

**Total:** 39 API calls to migrate

**Estimated Time:** 2-3 hours if done carefully

---

## 🚀 Quick Migration Script

```bash
#!/bin/bash
# migrate-api.sh - Helper to show what needs changing

echo "Files needing migration:"
echo ""

echo "1. src/utils/notifications.js"
grep -n "chrome\." src/utils/notifications.js | head -10

echo ""
echo "2. src/popup/popup.js"
grep -n "chrome\." src/popup/popup.js | head -10

echo ""
echo "3. src/options/options.js"
grep -n "chrome\." src/options/options.js | head -10

echo ""
echo "4. src/content/leetcode-content.js"
grep -n "chrome\." src/content/leetcode-content.js | head -10

echo ""
echo "5. src/background/service-worker.js"
grep -n "chrome\." src/background/service-worker.js | head -20
```

---

## 📚 References

- **Polyfill source:** `src/utils/browser-polyfill.js`
- **Full guide:** `FIREFOX_SUBMISSION_GUIDE.md`
- **MDN Docs:** https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions

---

**Ready to start?** Begin with `src/utils/notifications.js` - it's the smallest file!
