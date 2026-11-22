import test from 'node:test';
import assert from 'node:assert/strict';
import { DuplicateManager } from '../../src/sync/duplicate-manager.js';
import { storage } from '../../src/storage/storage.js';

test('DuplicateManager - isSubmissionProcessed', async () => {
  await storage.clear();
  const manager = new DuplicateManager();

  assert.equal(await manager.isSubmissionProcessed('12345'), false);

  await storage.recordSync({ submissionId: '12345', title: 'Two Sum' });
  assert.equal(await manager.isSubmissionProcessed('12345'), true);
  assert.equal(await manager.isSubmissionProcessed('99999'), false);
});

test('DuplicateManager - isCodeIdentical', () => {
  const manager = new DuplicateManager();

  const codeA = 'class Solution {\r\n    public int test() { return 1; }\r\n}\r\n';
  const codeB = 'class Solution {\n    public int test() { return 1; }\n}';
  const codeC = 'class Solution {\n    public int test() { return 2; }\n}';

  assert.equal(manager.isCodeIdentical(codeA, codeB), true);
  assert.equal(manager.isCodeIdentical(codeA, codeC), false);
  assert.equal(manager.isCodeIdentical(null, codeB), false);
});
