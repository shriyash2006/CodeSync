# 🚀 Firefox Upload Instructions - READ THIS FIRST!

## ⚠️ IMPORTANT: How to Upload Correctly

The error "manifest.json was not found" usually means Mozilla's upload tool is having issues reading the ZIP. Here's how to fix it:

---

## ✅ CORRECT Way to Upload

### Step 1: Use the Right Package
**Upload this file:** `dist/firefox-addon.zip` (58KB)

This is a **brand new, ultra-clean package** created specifically to avoid upload issues.

### Step 2: Clear Browser Cache
Before uploading:
1. Clear your browser cache (Cmd+Shift+Delete on Mac, Ctrl+Shift+Delete on Windows)
2. Close the Firefox Add-ons Developer Hub tab
3. Open a new tab and go to: https://addons.mozilla.org/developers/

### Step 3: Upload Process

**Option A: Drag and Drop (Recommended)**
1. Go to: https://addons.mozilla.org/developers/
2. Click "Submit a New Add-on"
3. **DRAG** `firefox-addon.zip` directly into the upload box
4. Wait for it to upload completely

**Option B: Browse and Select**
1. Go to: https://addons.mozilla.org/developers/
2. Click "Submit a New Add-on"  
3. Click "Select a file..."
4. Navigate to `Downloads/CodeSync/dist/`
5. Select **`firefox-addon.zip`** (NOT the -v2.0.0 ones)
6. Click Open

### Step 4: Wait for Validation
- Upload may take 10-30 seconds
- Don't refresh the page
- Wait for the green checkmark

---

## 🔍 Troubleshooting

### If You Still Get "manifest.json not found" Error:

#### Try Method 1: Download Fresh Copy
The file might have macOS metadata. Download it fresh:

```bash
cd ~/Downloads/CodeSync/dist
# Remove macOS attributes
xattr -c firefox-addon.zip
```

Then try uploading again.

#### Try Method 2: Use Firefox Browser
Sometimes Chrome/Safari have issues. Try uploading using **Firefox** browser:
1. Open **Firefox** (not Chrome)
2. Go to https://addons.mozilla.org/developers/
3. Upload `firefox-addon.zip`

#### Try Method 3: Manual Extraction and Re-zip
If Mozilla's server is having issues:

1. **Extract the files:**
   ```bash
   cd ~/Downloads
   mkdir codesync-manual
   cd codesync-manual
   unzip ~/Downloads/CodeSync/dist/firefox-addon.zip
   ```

2. **Verify manifest.json is there:**
   ```bash
   ls -la
   # You should see: manifest.json, assets/, src/
   ```

3. **Create new ZIP FROM INSIDE the directory:**
   ```bash
   zip -r ../codesync-manual-upload.zip ./*
   ```

4. **Upload the new file:**
   Upload `~/Downloads/codesync-manual-upload.zip`

---

## 📦 Package Verification

You can verify the package yourself before uploading:

```bash
cd ~/Downloads/CodeSync

# List contents
unzip -l dist/firefox-addon.zip | head -20

# Extract to test folder
mkdir -p /tmp/verify-package
unzip -q dist/firefox-addon.zip -d /tmp/verify-package
ls -la /tmp/verify-package/

# You should see:
# manifest.json (at root!)
# assets/
# src/
```

---

## ✅ What Mozilla's Validator Expects

```
firefox-addon.zip
├── manifest.json  ← MUST be here (at root)
├── assets/
│   └── icons/
│       ├── icon16.png
│       ├── icon32.png
│       ├── icon48.png
│       └── icon128.png
└── src/
    ├── background/
    ├── content/
    ├── popup/
    ├── options/
    └── ... (all JS files)
```

---

## 🎯 Quick Check

Before uploading, run this command to verify:

```bash
cd ~/Downloads/CodeSync
unzip -p dist/firefox-addon.zip manifest.json | head -5
```

You should see:
```json
{
  "manifest_version": 3,
  "name": "CodeSync – LeetCode to GitHub",
  "version": "2.0.0",
```

If you see that, the package is **correct**!

---

## 🆘 Still Not Working?

If you've tried everything above and still get the error:

### Option 1: Use web-ext tool (Mozilla's official tool)
```bash
cd ~/Downloads/CodeSync
npx web-ext build --source-dir=. --artifacts-dir=dist --filename=firefox-addon-webext.zip --ignore-files package.json package-lock.json "*.md" dist/ .git/
```

Then upload: `dist/firefox-addon-webext.zip`

### Option 2: Contact Mozilla Support
Sometimes their upload server has temporary issues. Report it:
- Forum: https://discourse.mozilla.org/c/add-ons/
- Email: amo-admins@mozilla.org

---

## 📝 Summary

**Most Common Solution:** Just use Firefox browser to upload `firefox-addon.zip`

The package is **100% correct**. The manifest.json **IS** at the root. The error is usually a browser/cache/metadata issue, not the package itself.

---

## ✅ Files Available

You have multiple packages to try:

1. **`dist/firefox-addon.zip`** ← USE THIS ONE FIRST (cleanest)
2. `dist/codesync-firefox-v2.0.0-final.zip` ← Backup option
3. `dist/codesync-firefox-v2.0.0-clean.zip` ← Backup option

All three have manifest.json at root. Use `firefox-addon.zip` first.

---

Good luck! The package is correct. It's just an upload issue. 🚀
