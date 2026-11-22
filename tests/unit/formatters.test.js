import test from 'node:test';
import assert from 'node:assert/strict';
import {
  padQuestionId,
  formatTitleSlug,
  normalizeDifficulty,
  getFilenameForLanguage,
  generateProblemPath,
  generateCommitMessage,
  utf8ToBase64,
  base64ToUtf8
} from '../../src/utils/formatters.js';

test('Formatters - padQuestionId', () => {
  assert.equal(padQuestionId(1), '0001');
  assert.equal(padQuestionId('1'), '0001');
  assert.equal(padQuestionId('119'), '0119');
  assert.equal(padQuestionId('2024'), '2024');
  assert.equal(padQuestionId(null), '0000');
});

test('Formatters - formatTitleSlug', () => {
  assert.equal(formatTitleSlug('Two Sum', 'two-sum'), 'Two-Sum');
  assert.equal(
    formatTitleSlug('Longest Substring Without Repeating Characters', 'longest-substring-without-repeating-characters'),
    'Longest-Substring-Without-Repeating-Characters'
  );
  assert.equal(formatTitleSlug(null, 'median-of-two-sorted-arrays'), 'Median-Of-Two-Sorted-Arrays');
});

test('Formatters - normalizeDifficulty', () => {
  assert.equal(normalizeDifficulty('easy'), 'Easy');
  assert.equal(normalizeDifficulty('Easy'), 'Easy');
  assert.equal(normalizeDifficulty('medium'), 'Medium');
  assert.equal(normalizeDifficulty('hard'), 'Hard');
  assert.equal(normalizeDifficulty(''), 'Unknown');
});

test('Formatters - getFilenameForLanguage', () => {
  assert.equal(getFilenameForLanguage('java'), 'Solution.java');
  assert.equal(getFilenameForLanguage('python3'), 'Solution.py');
  assert.equal(getFilenameForLanguage('cpp'), 'Solution.cpp');
  assert.equal(getFilenameForLanguage('javascript'), 'Solution.js');
});

test('Formatters - generateProblemPath', () => {
  const path1 = generateProblemPath({
    questionFrontendId: '1',
    title: 'Two Sum',
    titleSlug: 'two-sum',
    difficulty: 'Easy',
    lang: 'java'
  });
  assert.equal(path1, 'Easy/0001-Two-Sum/Solution.java');

  const path2 = generateProblemPath({
    questionFrontendId: '3',
    title: 'Longest Substring Without Repeating Characters',
    titleSlug: 'longest-substring-without-repeating-characters',
    difficulty: 'Medium',
    lang: 'java'
  });
  assert.equal(path2, 'Medium/0003-Longest-Substring-Without-Repeating-Characters/Solution.java');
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
