import test from 'node:test';
import assert from 'node:assert/strict';
import { ReadmeGenerator, SECTION_START, SECTION_END } from '../../src/sync/readme-generator.js';

test('ReadmeGenerator - generateFullReadme with root-level problem paths', () => {
  const generator = new ReadmeGenerator();
  const problems = [
    {
      questionFrontendId: '1',
      title: 'Two Sum',
      titleSlug: 'two-sum',
      difficulty: 'Easy',
      lang: 'Java',
      path: '1. Two Sum/Solution.java'
    },
    {
      questionFrontendId: '100',
      title: 'Same Tree',
      titleSlug: 'same-tree',
      difficulty: 'Easy',
      lang: 'Java',
      path: '100. Same Tree/Solution.java'
    }
  ];
  const stats = { total: 2, easy: 2, medium: 0, hard: 0 };
  const config = { leetcodeUsername: 'SHRIYASH_SAHU', repository: 'shriyash2006/Leetcode-Solutions' };

  const content = generator.generateFullReadme({ problems, stats, config });
  assert.ok(content.includes('# LeetCode Solutions'));
  assert.ok(content.includes('SHRIYASH_SAHU'));
  assert.ok(content.includes('Two Sum'));
  assert.ok(content.includes('Same Tree'));
  assert.ok(content.includes('[Code](1.%20Two%20Sum/Solution.java)'));
  assert.ok(content.includes('[Code](100.%20Same%20Tree/Solution.java)'));
  assert.ok(content.includes(SECTION_START));
  assert.ok(content.includes(SECTION_END));

  // Verify NO difficulty folders in structure
  assert.ok(!content.includes('├── Easy/'));
  assert.ok(!content.includes('├── Medium/'));
  assert.ok(!content.includes('├── Hard/'));
});

test('ReadmeGenerator - mergeReadme preserves custom user content', () => {
  const generator = new ReadmeGenerator();
  const existingReadme = `# My Personal Algorithmic Notes

Here is custom user documentation that must never be deleted!

${SECTION_START}
Old CodeSync Content
${SECTION_END}

## Custom Tips
Some personal tips.`;

  const problems = [
    {
      questionFrontendId: '3',
      title: 'Longest Substring Without Repeating Characters',
      titleSlug: 'longest-substring-without-repeating-characters',
      difficulty: 'Medium',
      lang: 'Java',
      path: '3. Longest Substring Without Repeating Characters/Solution.java'
    }
  ];
  const stats = { total: 1, easy: 0, medium: 1, hard: 0 };
  const config = { leetcodeUsername: 'SHRIYASH_SAHU', repository: 'shriyash2006/Leetcode-Solutions' };

  const merged = generator.mergeReadme(existingReadme, { problems, stats, config });
  assert.ok(merged.includes('# My Personal Algorithmic Notes'));
  assert.ok(merged.includes('Here is custom user documentation that must never be deleted!'));
  assert.ok(merged.includes('## Custom Tips'));
  assert.ok(merged.includes('Longest Substring'));
  assert.ok(merged.includes('[Code](3.%20Longest%20Substring%20Without%20Repeating%20Characters/Solution.java)'));
  assert.ok(!merged.includes('Old CodeSync Content'));
});

test('ReadmeGenerator - mergeReadme appends to README without markers', () => {
  const generator = new ReadmeGenerator();
  const existingReadme = `# Original Title\n\nSome intro text.`;
  const problems = [];
  const stats = { total: 0, easy: 0, medium: 0, hard: 0 };
  const config = { leetcodeUsername: 'SHRIYASH_SAHU', repository: 'shriyash2006/Leetcode-Solutions' };

  const merged = generator.mergeReadme(existingReadme, { problems, stats, config });
  assert.ok(merged.startsWith('# Original Title\n\nSome intro text.'));
  assert.ok(merged.includes(SECTION_START));
});
