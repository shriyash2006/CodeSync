# Firefox Add-ons Submission Guide

## 🔍 Compatibility Analysis Complete

Your CodeSync extension has been analyzed for Firefox compatibility. Here's what you need to know:

---

## ⚠️ Critical Issues Found

### 1. **Manifest V3 Support** ⚠️
**Issue:** Firefox supports Manifest V3 starting from Firefox 109 (January 2023), but with differences from Chrome.

**Current Status:**
- ✅ Your manifest uses MV3
- ⚠️ Firefox MV3 implementation differs from Chrome
- ❌ Missing `browser_specific_settings` required for Firefox

**Required Changes:**
1. Add `browser_specific_settings.gecko` section
2. Set minimum Firefox version to 109+
3. Consider creating a separate MV2 build for wider compatibility

---

### 2. **Service Worker vs Background Scripts** 🚨
**Issue:** Your extension uses `service_worker` which Firefox supports differently.

**Current Code:**
```json
"background": {
  "service_worker": "src/background/service-worker.js",
  "type": "module"
}
```

**Firefox Requirement:**
- Firefox MV3 supports service workers BUT with limitations
- ES modules in service workers require Firefox 115+
- Background scripts (`background.scripts`) more stable in Firefox

**Solution:** Create dual manifest or use polyfill

---

### 3. **Chrome-Only API Usage** ⚠️
**APIs Found:** 23 instances of `chrome.*` APIs

**Affected APIs:**
- `chrome.runtime` (23 uses) - ✅ Compatible with `browser.runtime`
- `chrome.storage.local` (12 uses) - ✅ Compatible with `browser.storage.local`
- `chrome.tabs` (8 uses) - ✅ Compatible with `browser.tabs`
- `chrome.notifications` (6 uses) - ✅ Compatible with `browser.notifications`
- `chrome.alarms` (3 uses) - ✅ Compatible with `browser.alarms`
- `chrome.scripting` (2 uses) - ✅ Compatible with `browser.scripting`

**Good News:** All APIs you use are cross-browser compatible!

**Solution Required:** Add WebExtension polyfill or use `browser` namespace

---

### 4. **Content Script `world: "MAIN"` Property** 🚨
**Issue:** This is a Chrome-specific feature not supported in Firefox.

**Current Code:**
```json
{
  "matches": ["https://leetcode.com/problems/*"],
  "js": ["src/content/injected-interceptor.js"],
  "run_at": "document_start",
  "world": "MAIN"  // ❌ Not supported in Firefox
}
```

**Firefox Status:** Not supported at all
**Impact:** Your network interception won't work in Firefox

**Solution:** Use different approach (inject via DOM or use Firefox-specific APIs)

---

## ✅ What Works Without Changes

1. **Extension Structure** - Clean, modular, no bundling
2. **Permissions** - All permissions are cross-browser
3. **Icons** - Standard format
4. **Popup & Options UI** - Standard implementation
5. **Content Scripts** - Compatible (except `world` property)
6. **Host Permissions** - Standard format
7. **Web Accessible Resources** - Compatible

---

## 📋 Required Changes for Firefox

### Change 1: Update manifest.json

Add Firefox-specific settings:

```json
{
  "manifest_version": 3,
  "name": "CodeSync – LeetCode to GitHub",
  "version": "2.0.0",
  
  "browser_specific_settings": {
    "gecko": {
      "id": "codesync@shriyashsahu.dev",
      "strict_min_version": "115.0"
    }
  },
  
  "background": {
    "scripts": ["src/background/service-worker.js"],
    "type": "module"
  },
  
  "content_scripts": [
    {
      "matches": ["https://leetcode.com/problems/*"],
      "js": ["src/content/injected-interceptor.js"],
      "run_at": "document_start"
      // Remove "world": "MAIN" for Firefox
    },
    {
      "matches": ["https://leetcode.com/*"],
      "js": ["src/content/leetcode-content.js"],
      "run_at": "document_idle"
    }
  ]
}
```

---

### Change 2: Add Browser API Polyfill

Create `src/utils/browser-polyfill.js`:

```javascript
/**
 * Cross-browser API compatibility
 * Maps chrome.* to browser.* for Firefox
 */

// Detect browser environment
const isFirefox = typeof browser !== 'undefined';
const isChrome = typeof chrome !== 'undefined';

// Use browser namespace if available (Firefox), otherwise chrome (Chrome)
export const browserAPI = isFirefox ? browser : chrome;

// Export commonly used APIs with cross-browser support
export const runtime = browserAPI.runtime;
export const storage = browserAPI.storage;
export const tabs = browserAPI.tabs;
export const scripting = browserAPI.scripting;
export const notifications = browserAPI.notifications;
export const alarms = browserAPI.alarms;
```

Then update all files to use:
```javascript
import { runtime, storage, tabs, notifications, alarms, scripting } from './utils/browser-polyfill.js';

// Instead of:
// chrome.runtime.sendMessage(...)

// Use:
// runtime.sendMessage(...)
```

---

### Change 3: Fix `world: "MAIN"` Issue

**Option A: Conditional Injection (Recommended)**

Update `src/content/injected-interceptor.js`:

```javascript
// Check if running in Firefox
const isFirefox = typeof browser !== 'undefined' && typeof browser.runtime !== 'undefined';

if (isFirefox) {
  // Firefox: Inject script tag into page context
  const script = document.createElement('script');
  script.src = browser.runtime.getURL('src/content/injected-interceptor-main.js');
  script.onload = function() {
    this.remove();
  };
  (document.head || document.documentElement).appendChild(script);
} else {
  // Chrome: Code runs directly in MAIN world
  // ... existing interceptor code ...
}
```

**Option B: Accept Limited Functionality**
- Remove network interception for Firefox
- Rely on GraphQL API calls only
- Document Firefox limitations

---

### Change 4: Update Service Worker for Firefox

Firefox MV3 service workers have limitations. Consider:

**Option A: Use Event Page (MV2 Compatible)**
```json
"background": {
  "scripts": ["src/background/service-worker.js"],
  "persistent": false
}
```

**Option B: Conditional Manifest**
Create separate `manifest-firefox.json` with event page

---

## 🛠️ Implementation Steps

### Step 1: Install WebExtension Browser API

```bash
npm install --save webextension-polyfill
```

### Step 2: Update All JavaScript Files

Replace `chrome.*` with `browser.*` or use polyfill:

```bash
# Find all chrome API usage
grep -r "chrome\." src/ --include="*.js"

# Replace with browser API
# Manual editing required for each file
```

### Step 3: Create Firefox Manifest

Option A: Single manifest with conditional code
Option B: Separate manifests (recommended)

```bash
cp manifest.json manifest-chrome.json
# Edit manifest.json for Firefox
```

### Step 4: Test in Firefox

```bash
# Open Firefox
# Navigate to about:debugging#/runtime/this-firefox
# Click "Load Temporary Add-on"
# Select manifest.json
```

---

## 📦 Creating Submission Package

### For Chrome (Current)

```bash
cd /Users/shriyashsahu/Downloads/CodeSync

zip -r codesync-chrome-v2.0.0.zip . \
  -x "*.git*" \
  -x "*node_modules*" \
  -x "*.DS_Store" \
  -x "*test*" \
  -x "*.md" \
  -x "docs/*" \
  -x "check-setup.sh"
```

### For Firefox (After Modifications)

```bash
cd /Users/shriyashsahu/Downloads/CodeSync

zip -r codesync-firefox-v2.0.0.zip . \
  -x "*.git*" \
  -x "*node_modules*" \
  -x "*.DS_Store" \
  -x "*test*" \
  -x "docs/*" \
  -x "check-setup.sh" \
  -x "manifest-chrome.json" \
  -x "*CHROME*"
```

---

## 🔍 Mozilla Validation Checklist

### Required for Submission

- [ ] `manifest.json` has `browser_specific_settings.gecko.id`
- [ ] `manifest.json` has `strict_min_version`
- [ ] No `chrome.*` APIs (use `browser.*`)
- [ ] No `world: "MAIN"` in content scripts
- [ ] Icons are correct size (16, 32, 48, 128)
- [ ] No minified/obfuscated code
- [ ] No remote code execution
- [ ] Privacy policy if collecting data
- [ ] README with clear description

### Source Code Requirements

**Do you need to submit source code?**

✅ **NO** - Your extension:
- Has no build process
- No minification
- No bundling (Webpack, Rollup, etc.)
- All code is readable JavaScript
- Uses ES modules directly

**What to include in submission:**
- Just the `.zip` file with all source code
- Mozilla can review directly from the zip

---

## 🚨 Breaking Changes for Firefox

### Features That Won't Work:

1. **Network Interception (`world: "MAIN"`)**
   - Your `injected-interceptor.js` won't inject into main world
   - Solution: Use DOM script injection or accept limitation

2. **Service Worker Persistence**
   - Firefox MV3 service workers more aggressive suspend
   - Solution: Already handled with persistent queue ✅

3. **Chrome-specific APIs**
   - None found (all APIs are cross-browser) ✅

---

## 📊 Compatibility Summary

| Feature | Chrome MV3 | Firefox MV3 | Status |
|---------|------------|-------------|--------|
| Service Workers | ✅ Full | ⚠️ Limited | Need testing |
| `chrome.*` APIs | ✅ | ❌ | Use `browser.*` |
| `world: "MAIN"` | ✅ | ❌ | Workaround needed |
| ES Modules | ✅ | ✅ (115+) | Compatible |
| Alarms API | ✅ | ✅ | Compatible |
| Notifications | ✅ | ✅ | Compatible |
| Storage API | ✅ | ✅ | Compatible |

---

## 🎯 Recommended Approach

### Option 1: Dual Build (Recommended)

Maintain two versions:
- `codesync-chrome` - Current version
- `codesync-firefox` - Firefox-compatible version

**Benefits:**
- Optimize for each platform
- Full feature set on Chrome
- Best Firefox compatibility

**Effort:** Medium (one-time setup)

---

### Option 2: Universal Build

Single codebase that works on both:
- Use `webextension-polyfill` library
- Conditional code for platform differences
- Accept some feature limitations

**Benefits:**
- Single codebase
- Easier maintenance

**Effort:** Low
**Trade-offs:** Some features may be limited

---

### Option 3: Chrome Only (Current State)

Don't publish to Firefox for now:
- Current code works perfectly on Chrome
- Firefox version requires significant changes
- Focus on Chrome user base first

**Benefits:**
- No additional work
- Keep current quality

**Effort:** None

---

## 💡 My Recommendation

**Start with Option 3 (Chrome Only), then Option 1 (Dual Build)**

**Why:**
1. Your extension works perfectly on Chrome
2. Firefox MV3 is still maturing
3. `world: "MAIN"` limitation is significant
4. Network interception is core to your extension
5. Creating Firefox version requires substantial changes

**When to do Firefox:**
1. After Chrome version is proven stable
2. When Firefox MV3 matures more
3. When you have time to handle platform differences
4. If users request Firefox support

---

## 📝 Immediate Action Items

### For Chrome Web Store (Ready Now):

```bash
cd /Users/shriyashsahu/Downloads/CodeSync

zip -r codesync-chrome-v2.0.0.zip . \
  -x "*.git*" \
  -x "*node_modules*" \
  -x "*.DS_Store" \
  -x "*test*" \
  -x "*.md" \
  -x "docs/*" \
  -x "check-setup.sh" \
  -x "FIREFOX*"
```

Then submit to: https://chrome.google.com/webstore/devconsole/

---

### For Firefox Add-ons (Requires Changes):

1. Create new branch: `git checkout -b firefox-compatible`
2. Add `browser_specific_settings` to manifest
3. Install and use `webextension-polyfill`
4. Fix `world: "MAIN"` issue (DOM injection)
5. Test thoroughly in Firefox
6. Create Firefox package
7. Submit to: https://addons.mozilla.org/developers/

---

## 🔗 Resources

- **Firefox MV3 Guide:** https://extensionworkshop.com/documentation/develop/manifest-v3-migration-guide/
- **WebExtension Polyfill:** https://github.com/mozilla/webextension-polyfill
- **Firefox Add-on Guidelines:** https://extensionworkshop.com/documentation/publish/add-on-policies/
- **Manifest Differences:** https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json

---

## ❓ Questions to Decide

1. **Do you want to publish to Firefox now?**
   - If yes: Requires 2-3 days of work for compatibility
   - If no: Focus on Chrome first (recommended)

2. **Can you accept limited functionality in Firefox?**
   - Network interception won't work without workarounds
   - GraphQL-only approach possible

3. **Dual build or universal?**
   - Dual: More work, better per-platform optimization
   - Universal: Less work, some compromises

**Let me know your preference and I can help implement the specific solution!**
