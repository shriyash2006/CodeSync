#!/bin/bash

echo "🔍 CodeSync - Setup Verification Script"
echo "========================================"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check 1: Repository exists
echo "📦 Checking if repository exists..."
REPO_CHECK=$(curl -s -o /dev/null -w "%{http_code}" https://github.com/shriyash2006/Leetcode-Solutions)

if [ "$REPO_CHECK" = "200" ]; then
    echo -e "${GREEN}✅ Repository exists: shriyash2006/Leetcode-Solutions${NC}"
else
    echo -e "${RED}❌ Repository not found or not accessible${NC}"
    echo -e "${YELLOW}   Create it at: https://github.com/new${NC}"
    echo -e "${YELLOW}   Name: Leetcode-Solutions${NC}"
fi

echo ""

# Check 2: Chrome extension directory
echo "📂 Checking extension files..."
if [ -f "manifest.json" ]; then
    echo -e "${GREEN}✅ Extension manifest found${NC}"
else
    echo -e "${RED}❌ manifest.json not found in current directory${NC}"
fi

if [ -d "src" ]; then
    echo -e "${GREEN}✅ Source directory exists${NC}"
else
    echo -e "${RED}❌ src directory not found${NC}"
fi

echo ""

# Check 3: Documentation
echo "📚 Checking documentation..."
if [ -f "docs/PERMISSION_FIX.md" ]; then
    echo -e "${GREEN}✅ Permission fix guide created${NC}"
else
    echo -e "${YELLOW}⚠️  Permission fix guide not found${NC}"
fi

if [ -f "docs/test-token.html" ]; then
    echo -e "${GREEN}✅ Token testing tool created${NC}"
    echo -e "   Open docs/test-token.html in browser to test your token"
else
    echo -e "${YELLOW}⚠️  Token testing tool not found${NC}"
fi

echo ""
echo "========================================"
echo "📋 Next Steps:"
echo ""
echo "1. Create GitHub token with 'repo' scope:"
echo "   https://github.com/settings/tokens"
echo ""
echo "2. Test your token:"
echo "   open docs/test-token.html"
echo ""
echo "3. Add token to extension:"
echo "   - Click CodeSync icon in Chrome"
echo "   - Go to Settings → GitHub Auth"
echo "   - Paste token and click Save"
echo ""
echo "4. Solve a LeetCode problem and submit!"
echo ""
echo "Need help? Read: docs/PERMISSION_FIX.md"
echo "========================================"
