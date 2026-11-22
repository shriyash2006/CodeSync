import test from 'node:test';
import assert from 'node:assert/strict';
import { FileManager } from '../../src/sync/file-manager.js';
import { DuplicateManager } from '../../src/sync/duplicate-manager.js';

test('FileManager - File creation plan for new problem (root-level format)', () => {
  const fileManager = new FileManager(new DuplicateManager());
  const submission1 = {
    questionFrontendId: '1',
    title: 'Two Sum',
    titleSlug: 'two-sum',
    difficulty: 'Easy',
    lang: 'java',
    code: 'class Solution {}'
  };

  const plan1 = fileManager.prepareFilePlan(submission1, { exists: false });
  assert.equal(plan1.action, 'create');
  assert.equal(plan1.path, '1. Two Sum/Solution.java');
  assert.equal(plan1.commitMessage, 'feat(leetcode): add Two Sum solution');
  assert.equal(plan1.shouldCommit, true);
  assert.equal(plan1.sha, null);

  const submission100 = {
    questionFrontendId: '100',
    title: 'Same Tree',
    titleSlug: 'same-tree',
    difficulty: 'Easy',
    lang: 'java',
    code: 'class Solution {}'
  };

  const plan100 = fileManager.prepareFilePlan(submission100, { exists: false });
  assert.equal(plan100.action, 'create');
  assert.equal(plan100.path, '100. Same Tree/Solution.java');
  assert.equal(plan100.commitMessage, 'feat(leetcode): add Same Tree solution');
});

test('FileManager - Noop when code is identical to existing file', () => {
  const fileManager = new FileManager(new DuplicateManager());
  const code = 'class Solution {\n    public int twoSum() { return 0; }\n}';
  const submission = {
    questionFrontendId: '1',
    title: 'Two Sum',
    titleSlug: 'two-sum',
    difficulty: 'Easy',
    lang: 'java',
    code
  };

  const existingFile = {
    exists: true,
    sha: 'abcdef123456',
    content: code
  };

  const plan = fileManager.prepareFilePlan(submission, existingFile);
  assert.equal(plan.action, 'noop');
  assert.equal(plan.path, '1. Two Sum/Solution.java');
  assert.equal(plan.shouldCommit, false);
  assert.equal(plan.sha, 'abcdef123456');
});

test('FileManager - Update file when code changed for same question', () => {
  const fileManager = new FileManager(new DuplicateManager());
  const oldCode = 'class Solution { int a = 1; }';
  const newCode = 'class Solution { int a = 2; }';
  const submission = {
    questionFrontendId: '1',
    title: 'Two Sum',
    titleSlug: 'two-sum',
    difficulty: 'Easy',
    lang: 'java',
    code: newCode
  };

  const existingFile = {
    exists: true,
    sha: 'abcdef123456',
    content: oldCode
  };

  const plan = fileManager.prepareFilePlan(submission, existingFile);
  assert.equal(plan.action, 'update');
  assert.equal(plan.path, '1. Two Sum/Solution.java');
  assert.equal(plan.shouldCommit, true);
  assert.equal(plan.sha, 'abcdef123456');
  assert.equal(plan.commitMessage, 'fix(leetcode): update Two Sum solution');
});
