import test from 'node:test';
import assert from 'node:assert/strict';
import { LeetCodeAdapter } from '../../src/adapters/leetcode-adapter.js';

test('LeetCodeAdapter - getQuestionDetails', async () => {
  const mockFetch = async () => ({
    ok: true,
    json: async () => ({
      data: {
        question: {
          questionId: '1',
          questionFrontendId: '1',
          title: 'Two Sum',
          titleSlug: 'two-sum',
          difficulty: 'Easy',
          topicTags: [{ name: 'Array', slug: 'array' }]
        }
      }
    })
  });

  const adapter = new LeetCodeAdapter(mockFetch);
  const q = await adapter.getQuestionDetails('two-sum');
  assert.equal(q.questionFrontendId, '1');
  assert.equal(q.title, 'Two Sum');
  assert.equal(q.difficulty, 'Easy');
});

test('LeetCodeAdapter - getSubmissionDetails', async () => {
  const mockFetch = async () => ({
    ok: true,
    json: async () => ({
      data: {
        submissionDetails: {
          code: 'class Solution {}',
          lang: { name: 'java', verboseName: 'Java' },
          runtimeDisplay: '1 ms',
          memoryDisplay: '42 MB',
          question: { questionFrontendId: '1', title: 'Two Sum', titleSlug: 'two-sum', difficulty: 'Easy' }
        }
      }
    })
  });

  const adapter = new LeetCodeAdapter(mockFetch);
  const details = await adapter.getSubmissionDetails(12345);
  assert.equal(details.code, 'class Solution {}');
  assert.equal(details.lang.name, 'java');
  assert.equal(details.runtimeDisplay, '1 ms');
});

test('LeetCodeAdapter - getRecentAcSubmissions & getUserStats', async () => {
  const mockFetch = async (url, options) => {
    const body = JSON.parse(options.body);
    if (body.query.includes('recentAcSubmissionList')) {
      return {
        ok: true,
        json: async () => ({
          data: {
            recentAcSubmissionList: [
              { id: '111', title: 'Two Sum', titleSlug: 'two-sum', timestamp: '1700000000' }
            ]
          }
        })
      };
    }
    if (body.query.includes('userProfileStats')) {
      return {
        ok: true,
        json: async () => ({
          data: {
            matchedUser: {
              username: 'SHRIYASH_SAHU',
              submitStats: {
                acSubmissionNum: [
                  { difficulty: 'All', count: 124 },
                  { difficulty: 'Easy', count: 32 },
                  { difficulty: 'Medium', count: 71 },
                  { difficulty: 'Hard', count: 21 }
                ]
              }
            }
          }
        })
      };
    }
  };

  const adapter = new LeetCodeAdapter(mockFetch);
  const recent = await adapter.getRecentAcSubmissions('SHRIYASH_SAHU', 5);
  assert.equal(recent.length, 1);
  assert.equal(recent[0].title, 'Two Sum');

  const stats = await adapter.getUserStats('SHRIYASH_SAHU');
  assert.equal(stats.total, 124);
  assert.equal(stats.easy, 32);
  assert.equal(stats.medium, 71);
  assert.equal(stats.hard, 21);
});
