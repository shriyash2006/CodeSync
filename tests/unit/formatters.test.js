import test from 'node:test';
import assert from 'node:assert/strict';
import {
  padQuestionId,
  sanitizeTitle,
  formatProblemFolderName,
  normalizeDifficulty,
  getFilenameForLanguage,
  generateProblemPath,
  generateCommitMessage,
  utf8ToBase64,
  base64ToUtf8
} from '../../src/utils/formatters.js';

test('Formatters - formatProblemFolderName & generateProblemPath', () => {
  // 1. Problem 100 creates 100. Same Tree/Solution.java
  const path100 = generateProblemPath({
    questionFrontendId: '100',
    title: 'Same Tree',
    titleSlug: 'same-tree',
    lang: 'java'
  });
  assert.equal(path100, '100. Same Tree/Solution.java');

  // 2. Problem 1 creates 1. Two Sum/Solution.java
  const path1 = generateProblemPath({
    questionFrontendId: '1',
    title: 'Two Sum',
    titleSlug: 'two-sum',
    lang: 'java'
  });
  assert.equal(path1, '1. Two Sum/Solution.java');

  // 3. Problem 3 creates 3. Longest Substring Without Repeating Characters/Solution.java
  const path3 = generateProblemPath({
    questionFrontendId: '3',
    title: 'Longest Substring Without Repeating Characters',
    titleSlug: 'longest-substring-without-repeating-characters',
    lang: 'java'
  });
  assert.equal(path3, '3. Longest Substring Without Repeating Characters/Solution.java');

  // 4. Problem 4 creates 4. Median of Two Sorted Arrays/Solution.java
  const path4 = generateProblemPath({
    questionFrontendId: '4',
    title: 'Median of Two Sorted Arrays',
    titleSlug: 'median-of-two-sorted-arrays',
    lang: 'java'
  });
  assert.equal(path4, '4. Median of Two Sorted Arrays/Solution.java');

  // 5. Confirm NO difficulty-based parent directories are created
  assert.ok(!path100.startsWith('Easy/'));
  assert.ok(!path1.startsWith('Easy/'));
  assert.ok(!path3.startsWith('Medium/'));
  assert.ok(!path4.startsWith('Hard/'));
  assert.ok(!path100.includes('/Easy/'));
  assert.ok(!path3.includes('/Medium/'));
  assert.ok(!path4.includes('/Hard/'));
});

test('Formatters - sanitizeTitle & Error Handling for Missing Fields', () => {
  // Slashes replaced with spaces to avoid nested subdirectories
  assert.equal(sanitizeTitle('Problem/With/Slashes'), 'Problem With Slashes');
  assert.equal(sanitizeTitle('  Two  Sum  '), 'Two Sum');

  // Missing question number throws
  assert.throws(() => {
    formatProblemFolderName('', 'Two Sum', 'two-sum');
  }, /question number is required/i);

  assert.throws(() => {
    formatProblemFolderName(null, 'Two Sum', 'two-sum');
  }, /question number is required/i);

  // Missing title throws if titleSlug also missing
  assert.throws(() => {
    formatProblemFolderName('1', '', '');
  }, /title is required/i);
});

test('Formatters - padQuestionId & normalizeDifficulty', () => {
  assert.equal(padQuestionId(1), '0001');
  assert.equal(padQuestionId('119'), '0119');
  assert.equal(normalizeDifficulty('easy'), 'Easy');
  assert.equal(normalizeDifficulty('medium'), 'Medium');
  assert.equal(normalizeDifficulty('hard'), 'Hard');
});

test('Formatters - getFilenameForLanguage', () => {
  assert.equal(getFilenameForLanguage('java'), 'Solution.java');
  assert.equal(getFilenameForLanguage('python3'), 'Solution.py');
  assert.equal(getFilenameForLanguage('cpp'), 'Solution.cpp');
  assert.equal(getFilenameForLanguage('javascript'), 'Solution.js');
});

test('Formatters - generateCommitMessage', () => {
  const msgAdd = generateCommitMessage({ title: 'Two Sum', isUpdate: false });
  assert.equal(msgAdd, 'feat(leetcode): add Two Sum solution');

  const msgUpdate = generateCommitMessage({ title: 'Two Sum', isUpdate: true });
  assert.equal(msgUpdate, 'fix(leetcode): update Two Sum solution');
});

test('Formatters - Base64 Encoding / Decoding with Unicode', () => {
  const source = `// Test UTF-8: 你好, 세계, Café ☕
public class Solution {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`;

  const base64 = utf8ToBase64(source);
  const decoded = base64ToUtf8(base64);
  assert.equal(decoded, source);
});
