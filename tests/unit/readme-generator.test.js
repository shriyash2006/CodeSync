import test from 'node:test';
import assert from 'node:assert/strict';
import { ReadmeGenerator, SECTION_START, SECTION_END } from '../../src/sync/readme-generator.js';

test('ReadmeGenerator - generateFullReadme', () => {
  const generator = new ReadmeGenerator();
  const problems = [
    {
      questionFrontendId: '1',
      title: 'Two Sum',
      titleSlug: 'two-sum',
      difficulty: 'Easy',
      lang: 'Java',
      path: 'Easy/0001-Two-Sum/Solution.java'
    }
  ];
  const stats = { total: 1, easy: 1, medium: 0, hard: 0 };
  const config = { leetcodeUsername: 'SHRIYASH_SAHU', repository: 'shriyash2006/Leetcode-Solutions' };

  const content = generator.generateFullReadme({ problems, stats, config });
  assert.ok(content.includes('# LeetCode Solutions'));
  assert.ok(content.includes('SHRIYASH_SAHU'));
  assert.ok(content.includes('Two Sum'));
  assert.ok(content.includes('Easy/0001-Two-Sum/Solution.java'));
  assert.ok(content.includes(SECTION_START));
  assert.ok(content.includes(SECTION_END));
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
      path: 'Medium/0003-Longest-Substring-Without-Repeating-Characters/Solution.java'
    }
  ];
  const stats = { total: 1, easy: 0, medium: 1, hard: 0 };
  const config = { leetcodeUsername: 'SHRIYASH_SAHU', repository: 'shriyash2006/Leetcode-Solutions' };

  const merged = generator.mergeReadme(existingReadme, { problems, stats, config });
  assert.ok(merged.includes('# My Personal Algorithmic Notes'));
  assert.ok(merged.includes('Here is custom user documentation that must never be deleted!'));
  assert.ok(merged.includes('## Custom Tips'));
  assert.ok(merged.includes('Longest Substring'));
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
