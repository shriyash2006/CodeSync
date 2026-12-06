#!/bin/bash

##############################################################################
# CodeSync Extension Packaging Script
# Creates distribution packages for Chrome Web Store and Firefox Add-ons
##############################################################################

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Version from package.json
VERSION=$(grep '"version":' package.json | head -1 | sed 's/.*"version": "\(.*\)".*/\1/')

echo -e "${BLUE}╔════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   CodeSync Extension Packaging Tool v${VERSION}        ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════╝${NC}"
echo ""

##############################################################################
# Chrome Web Store Package
##############################################################################

echo -e "${YELLOW}📦 Creating Chrome Web Store package...${NC}"

CHROME_ZIP="dist/codesync-chrome-v${VERSION}.zip"

# Create dist directory
mkdir -p dist

# Remove old package if exists
rm -f "$CHROME_ZIP"

# Create Chrome package
zip -r "$CHROME_ZIP" . \
  -x "*.git*" \
  -x "*node_modules*" \
  -x "*.DS_Store" \
  -x "*test*" \
  -x "*tests*" \
  -x "*.md" \
  -x "docs/*" \
  -x "dist/*" \
  -x "check-setup.sh" \
  -x "package-extension.sh" \
  -x "package.json" \
  -x "package-lock.json" \
  -x "manifest-firefox.json" \
  -x "*FIREFOX*" \
  -x "CHANGELOG.md" \
  -x "IMPLEMENTATION_SUMMARY.md" \
  -x "NEXT_STEPS.md" \
  -x "QUICK_START.md" \
  > /dev/null

if [ -f "$CHROME_ZIP" ]; then
    SIZE=$(du -h "$CHROME_ZIP" | cut -f1)
    echo -e "${GREEN}✅ Chrome package created: ${CHROME_ZIP} (${SIZE})${NC}"
    
    # Verify manifest.json is at root
    if unzip -l "$CHROME_ZIP" | grep -q "manifest.json"; then
        echo -e "${GREEN}✅ manifest.json verified at root level${NC}"
    else
        echo -e "${RED}❌ ERROR: manifest.json not at root level!${NC}"
        exit 1
    fi
else
    echo -e "${RED}❌ Failed to create Chrome package${NC}"
    exit 1
fi

echo ""

##############################################################################
# Firefox Add-ons Package (Optional)
##############################################################################

if [ -f "manifest-firefox.json" ]; then
    echo -e "${YELLOW}📦 Creating Firefox Add-ons package...${NC}"
    echo -e "${YELLOW}⚠️  Note: Firefox package requires manual testing${NC}"
    
    FIREFOX_ZIP="dist/codesync-firefox-v${VERSION}.zip"
    
    # Remove old package if exists
    rm -f "$FIREFOX_ZIP"
    
    # Backup Chrome manifest
    cp manifest.json manifest-chrome-backup.json
    
    # Use Firefox manifest
    cp manifest-firefox.json manifest.json
    
    # Create Firefox package
    zip -r "$FIREFOX_ZIP" . \
      -x "*.git*" \
      -x "*node_modules*" \
      -x "*.DS_Store" \
      -x "*test*" \
      -x "*tests*" \
      -x "*.md" \
      -x "docs/*" \
      -x "dist/*" \
      -x "check-setup.sh" \
      -x "package-extension.sh" \
      -x "package.json" \
      -x "package-lock.json" \
      -x "manifest-chrome-backup.json" \
      -x "manifest-firefox.json" \
      -x "*CHROME*" \
      -x "CHANGELOG.md" \
      -x "IMPLEMENTATION_SUMMARY.md" \
      -x "NEXT_STEPS.md" \
      -x "QUICK_START.md" \
      > /dev/null
    
    # Restore Chrome manifest
    mv manifest-chrome-backup.json manifest.json
    
    if [ -f "$FIREFOX_ZIP" ]; then
        SIZE=$(du -h "$FIREFOX_ZIP" | cut -f1)
        echo -e "${GREEN}✅ Firefox package created: ${FIREFOX_ZIP} (${SIZE})${NC}"
        echo -e "${YELLOW}⚠️  Important: Test in Firefox before submitting${NC}"
        echo -e "${YELLOW}   about:debugging#/runtime/this-firefox${NC}"
    else
        echo -e "${RED}❌ Failed to create Firefox package${NC}"
    fi
    
    echo ""
else
    echo -e "${YELLOW}ℹ️  Skipping Firefox package (manifest-firefox.json not found)${NC}"
    echo ""
fi

##############################################################################
# Source Code Package (for manual review if needed)
##############################################################################

echo -e "${YELLOW}📦 Creating source code package...${NC}"

SOURCE_ZIP="dist/codesync-source-v${VERSION}.zip"

# Remove old package if exists
rm -f "$SOURCE_ZIP"

# Create source package (includes everything)
zip -r "$SOURCE_ZIP" . \
  -x "*.git*" \
  -x "*node_modules*" \
  -x "*.DS_Store" \
  -x "dist/*" \
  > /dev/null

if [ -f "$SOURCE_ZIP" ]; then
    SIZE=$(du -h "$SOURCE_ZIP" | cut -f1)
    echo -e "${GREEN}✅ Source code package created: ${SOURCE_ZIP} (${SIZE})${NC}"
else
    echo -e "${RED}❌ Failed to create source package${NC}"
fi

echo ""

##############################################################################
# Summary
##############################################################################

echo -e "${BLUE}╔════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║              Packaging Complete! 🎉                 ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════╝${NC}"
echo ""

echo -e "${GREEN}📋 Generated Packages:${NC}"
echo ""

if [ -f "$CHROME_ZIP" ]; then
    SIZE=$(du -h "$CHROME_ZIP" | cut -f1)
    echo -e "  ${GREEN}✓${NC} Chrome:  ${CHROME_ZIP} (${SIZE})"
    echo -e "    └─ Upload to: ${BLUE}https://chrome.google.com/webstore/devconsole/${NC}"
fi

if [ -f "$FIREFOX_ZIP" ]; then
    SIZE=$(du -h "$FIREFOX_ZIP" | cut -f1)
    echo -e "  ${GREEN}✓${NC} Firefox: ${FIREFOX_ZIP} (${SIZE})"
    echo -e "    └─ Upload to: ${BLUE}https://addons.mozilla.org/developers/${NC}"
fi

if [ -f "$SOURCE_ZIP" ]; then
    SIZE=$(du -h "$SOURCE_ZIP" | cut -f1)
    echo -e "  ${GREEN}✓${NC} Source:  ${SOURCE_ZIP} (${SIZE})"
    echo -e "    └─ For review purposes only"
fi

echo ""
echo -e "${YELLOW}📝 Next Steps:${NC}"
echo ""
echo -e "  1. Test the extension in browser:"
echo -e "     ${BLUE}chrome://extensions/${NC} (Chrome)"
echo -e "     ${BLUE}about:debugging#/runtime/this-firefox${NC} (Firefox)"
echo ""
echo -e "  2. Upload to store:"
echo -e "     ${GREEN}✓${NC} Chrome: Ready to submit!"
echo -e "     ${YELLOW}⚠${NC}  Firefox: Requires testing & API updates"
echo ""
echo -e "  3. See ${BLUE}FIREFOX_SUBMISSION_GUIDE.md${NC} for details"
echo ""

##############################################################################
# Package Verification
##############################################################################

echo -e "${YELLOW}🔍 Package Verification:${NC}"
echo ""

# Check Chrome package
if [ -f "$CHROME_ZIP" ]; then
    echo -e "${GREEN}Chrome Package Contents:${NC}"
    unzip -l "$CHROME_ZIP" | grep -E "manifest.json|icon.*\.png|service-worker" | sed 's/^/  /'
    echo ""
fi

# File count
echo -e "${GREEN}File Statistics:${NC}"
JS_COUNT=$(find src -name "*.js" | wc -l)
HTML_COUNT=$(find src -name "*.html" | wc -l)
echo -e "  JavaScript files: ${JS_COUNT}"
echo -e "  HTML files: ${HTML_COUNT}"
echo -e "  Total size: $(du -sh . | cut -f1)"
echo ""

echo -e "${GREEN}✅ All packages created successfully!${NC}"
echo ""
