/**
 * CodeSync README Generator
 * Generates and merges problem indices and statistics into README.md without destroying user content.
 * Links solutions directly to the root-level folder structure: "{questionNumber}. {problemTitle}/Solution.java"
 */
import { normalizeDifficulty } from '../utils/formatters.js';

export const SECTION_START = '<!-- CODESYNC_SECTION_START -->';
export const SECTION_END = '<!-- CODESYNC_SECTION_END -->';

export class ReadmeGenerator {
  generateCodeSyncBlock({ problems = [], stats = {}, config = {} }) {
    const leetcodeUser = config.leetcodeUsername || 'SHRIYASH_SAHU';
    const githubRepo = config.repository || 'shriyash2006/Leetcode-Solutions';
    const total = stats.total || problems.length;
    const easy = stats.easy || 0;
    const medium = stats.medium || 0;
    const hard = stats.hard || 0;
    const lastSyncDate = stats.lastSync
      ? new Date(stats.lastSync).toUTCString()
      : new Date().toUTCString();

    // Sort problems by question number ascending
    const sorted = [...problems].sort((a, b) => {
      const numA = parseInt(a.questionFrontendId || '0', 10);
      const numB = parseInt(b.questionFrontendId || '0', 10);
      return numA - numB;
    });

    const rows = sorted.map((p) => {
      const qNum = String(p.questionFrontendId || '0');
      const diff = normalizeDifficulty(p.difficulty);
      const lang = p.lang || 'Java';
      const link = p.path ? `[Code](${encodeURI(p.path)})` : '-';
      const titleDisplay = p.title || `Problem ${qNum}`;
      const leetcodeLink = p.titleSlug
        ? `[${titleDisplay}](https://leetcode.com/problems/${p.titleSlug}/)`
        : titleDisplay;

      return `| ${qNum} | ${leetcodeLink} | ${diff} | ${lang} | ${link} |`;
    });

    const tableContent = rows.length > 0
      ? rows.join('\n')
      : '| - | *No problems synced yet* | - | - | - |';

    return `${SECTION_START}
## 📊 LeetCode Progress & Solutions

[![LeetCode Profile](https://img.shields.io/badge/LeetCode-Profile-FFA116?style=flat&logo=leetcode&logoColor=black)](https://leetcode.com/u/${leetcodeUser}/)
[![GitHub Repository](https://img.shields.io/badge/GitHub-Repository-181717?style=flat&logo=github&logoColor=white)](https://github.com/${githubRepo})
[![Synchronized by CodeSync](https://img.shields.io/badge/Sync-CodeSync%20Extension-10b981?style=flat)](https://github.com/${githubRepo})

### 📈 Statistics

| Total Solved | Easy 🟢 | Medium 🟡 | Hard 🔴 | Last Sync |
|:---:|:---:|:---:|:---:|:---:|
| **${total}** | **${easy}** | **${medium}** | **${hard}** | ${lastSyncDate} |

### 📑 Solved Problems Index

| # | Title | Difficulty | Language | Solution |
|---|-------|:----------:|:--------:|:--------:|
${tableContent}

---
*Auto-generated and kept in sync by [CodeSync – LeetCode to GitHub](https://github.com/${githubRepo}).*
${SECTION_END}`;
  }

  generateFullReadme({ problems = [], stats = {}, config = {} }) {
    const leetcodeUser = config.leetcodeUsername || 'SHRIYASH_SAHU';
    const githubRepo = config.repository || 'shriyash2006/Leetcode-Solutions';
    const block = this.generateCodeSyncBlock({ problems, stats, config });

    return `# LeetCode Solutions

> Automated repository containing my accepted solutions to LeetCode algorithmic challenges, automatically synchronized via **CodeSync**.

## 👤 Author
- **LeetCode:** [@${leetcodeUser}](https://leetcode.com/u/${leetcodeUser}/)
- **Primary Language:** Java
- **GitHub:** [${githubRepo}](https://github.com/${githubRepo})

${block}

## 📁 Repository Structure

\`\`\`
Leetcode-Solutions/
├── README.md
├── LICENSE
├── 1. Two Sum/
│   └── Solution.java
├── 3. Longest Substring Without Repeating Characters/
│   └── Solution.java
├── 4. Median of Two Sorted Arrays/
│   └── Solution.java
└── 100. Same Tree/
    └── Solution.java
\`\`\`

## 🚀 How to Run Solutions Locally

Every Java solution is self-contained. To compile and run:

\`\`\`bash
# Navigate to the problem directory
cd "100. Same Tree"

# Compile
javac Solution.java
\`\`\`
`;
  }

  mergeReadme(existingContent, { problems = [], stats = {}, config = {} }) {
    if (!existingContent || existingContent.trim().length === 0) {
      return this.generateFullReadme({ problems, stats, config });
    }

    const block = this.generateCodeSyncBlock({ problems, stats, config });

    if (existingContent.includes(SECTION_START) && existingContent.includes(SECTION_END)) {
      const startIndex = existingContent.indexOf(SECTION_START);
      const endIndex = existingContent.indexOf(SECTION_END) + SECTION_END.length;
      return (
        existingContent.substring(0, startIndex) +
        block +
        existingContent.substring(endIndex)
      );
    }

    // Existing README exists without CodeSync markers: preserve it completely and append
    return `${existingContent.trim()}\n\n${block}\n`;
  }
}
