# Firefox Integration Branch

This branch contains Firefox-specific compatibility updates for the CodeSync extension.

## 🎯 Branch Purpose

This branch is dedicated to making CodeSync compatible with Firefox Add-ons while maintaining Chrome compatibility.

## ⚠️ Current Status

**Work in Progress** - This branch contains:
- ✅ Firefox manifest template (`manifest-firefox.json`)
- ✅ Cross-browser API polyfill (`src/utils/browser-polyfill.js`)
- ⏳ API migration in progress (not yet complete)

## 🔧 What's Different from Main

### Files Added

1. **`manifest-firefox.json`** - Firefox-compatible manifest with:
   - `browser_specific_settings.gecko.id`
   - `strict_min_version: 115.0`
   - Removed `world: "MAIN"` from content scripts
   - Changed background to use `scripts` array

2. **`src/utils/browser-polyfill.js`** - Cross-browser compatibility layer:
   - Detects Firefox vs Chrome
   - Provides unified API access
   - Exports `runtime`, `storage`, `tabs`, `notifications`, `alarms`

### Changes Needed (TODO)

#### High Priority

- [ ] Replace all `chrome.*` with `browser.*` in:
  - [ ] `src/background/service-worker.js` (15 instances)
  - [ ] `src/storage/storage.js` (12 instances)
  - [ ] `src/options/options.js` (8 instances)
  - [ ] `src/utils/notifications.js` (8 instances)
  - [ ] `src/popup/popup.js` (6 instances)
  - [ ] `src/content/leetcode-content.js` (4 instances)

- [ ] Fix `world: "MAIN"` content script injection:
  - [ ] Implement DOM script injection for Firefox
  - [ ] Keep Chrome behavior unchanged
  - [ ] Test network interception in Firefox

- [ ] Update `manifest.json` for Firefox:
  - [ ] Copy from `manifest-firefox.json`
  - [ ] Or use build script to generate both versions

#### Medium Priority

- [ ] Test service worker in Firefox
- [ ] Verify alarms API behavior
- [ ] Test persistent storage
- [ ] Verify notification behavior
- [ ] Test all permissions

#### Low Priority

- [ ] Create Firefox-specific icons (optional)
- [ ] Optimize for Firefox performance
- [ ] Add Firefox-specific features

## 🚀 How to Complete Firefox Integration

### Step 1: Update All JavaScript Files

Use the browser polyfill in every file:

```javascript
// At top of file
import { runtime, storage, tabs, notifications, alarms, scripting } from '../utils/browser-polyfill.js';

// Replace chrome.* with imported functions
// Before:
chrome.runtime.sendMessage({...})

// After:
runtime.sendMessage({...})
```

### Step 2: Fix Content Script Injection

Update `src/content/injected-interceptor.js`:

```javascript
import { isFirefox } from '../utils/browser-polyfill.js';

if (isFirefox) {
  // Firefox: inject via script tag
  const script = document.createElement('script');
  script.src = browser.runtime.getURL('src/content/injected-interceptor-main.js');
  script.onload = () => script.remove();
  (document.head || document.documentElement).appendChild(script);
} else {
  // Chrome: existing code runs in MAIN world
  // ... existing interceptor code ...
}
```

### Step 3: Update Manifest

```bash
# For Firefox build
cp manifest-firefox.json manifest.json

# For Chrome build (restore)
git checkout main -- manifest.json
```

### Step 4: Test in Firefox

```bash
# 1. Open Firefox
# 2. Navigate to: about:debugging#/runtime/this-firefox
# 3. Click "Load Temporary Add-on"
# 4. Select manifest.json
# 5. Test all features
```

### Step 5: Create Build Script

Create `build.sh`:

```bash
#!/bin/bash

# Build for Chrome
cp manifest.json manifest-chrome.json
zip -r dist/codesync-chrome.zip . -x "*.git*" -x "node_modules/*" -x "dist/*"

# Build for Firefox
cp manifest-firefox.json manifest.json
zip -r dist/codesync-firefox.zip . -x "*.git*" -x "node_modules/*" -x "dist/*"
cp manifest-chrome.json manifest.json
```

## 📋 Testing Checklist

### Firefox-Specific Tests

- [ ] Extension loads without errors
- [ ] Popup opens correctly
- [ ] Settings page works
- [ ] GitHub authentication works
- [ ] Storage API persists data
- [ ] Notifications appear
- [ ] Alarms trigger correctly
- [ ] Service worker doesn't crash
- [ ] Content scripts inject properly
- [ ] Network interception works (if fixed)
- [ ] Auto-sync functions
- [ ] Manual sync button works
- [ ] Historical sync works

### Cross-Browser Tests

- [ ] All features work in Chrome
- [ ] All features work in Firefox
- [ ] No regressions in either browser
- [ ] Single codebase maintains both

## 🔍 Known Issues

### 1. Network Interception (`world: "MAIN"`)

**Problem:** Firefox doesn't support `world: "MAIN"` in content scripts

**Impact:** Cannot intercept fetch/XMLHttpRequest in page context

**Solutions:**
- Option A: DOM script injection (use separate injected file)
- Option B: Accept limitation (use GraphQL API only)
- Option C: Use Firefox-specific APIs (if available)

**Current Status:** Not implemented yet

### 2. Service Worker Persistence

**Problem:** Firefox MV3 service workers may suspend more aggressively

**Impact:** Alarms or queue processing might be affected

**Solution:** 
- Current queue system should handle this ✅
- May need additional testing
- Consider using event pages if issues arise

**Current Status:** Needs testing

### 3. Chrome API Compatibility

**Problem:** 23 instances of `chrome.*` API calls

**Impact:** Extension won't load in Firefox

**Solution:** 
- Use `browser.*` namespace
- Or use `browser-polyfill.js` already created ✅

**Current Status:** Polyfill created, migration needed

## 📦 Build Instructions

### Development Build (Firefox)

```bash
# 1. Update manifest
cp manifest-firefox.json manifest.json

# 2. Test locally
# Open Firefox → about:debugging → Load Temporary Add-on

# 3. Restore Chrome manifest
cp manifest-chrome.json manifest.json
```

### Production Build

```bash
# Use the packaging script (auto-detects Firefox manifest)
./package-extension.sh
```

## 🤝 Contributing to Firefox Branch

### Before Committing

1. Test in both Chrome and Firefox
2. Verify no regressions
3. Update this README with progress
4. Mark completed items in TODO lists

### Commit Message Format

```
feat(firefox): describe the Firefox-specific change

- Detail what was changed
- Note any breaking changes
- Reference issue numbers if applicable
```

## 📚 Resources

- **Mozilla Extension Workshop:** https://extensionworkshop.com/
- **Firefox MV3 Guide:** https://extensionworkshop.com/documentation/develop/manifest-v3-migration-guide/
- **WebExtension Polyfill:** https://github.com/mozilla/webextension-polyfill
- **Browser Compatibility:** https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Browser_support_for_JavaScript_APIs

## 🎯 Merge Criteria

Before merging back to main:

- [ ] All `chrome.*` APIs replaced with `browser.*`
- [ ] `world: "MAIN"` issue resolved
- [ ] Tested thoroughly in Firefox
- [ ] No regressions in Chrome
- [ ] All tests passing
- [ ] Documentation updated
- [ ] Build script creates both versions

## 🚦 Branch Status

**Current Phase:** Initial Setup ✅

**Next Phase:** API Migration ⏳

**Completion:** Estimated 2-3 days of focused work

---

## 📞 Questions?

See `FIREFOX_SUBMISSION_GUIDE.md` in main branch for detailed instructions.

**Last Updated:** November 22, 2026  
**Branch Created:** November 22, 2026  
**Status:** Work in Progress 🚧
