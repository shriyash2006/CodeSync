/**
 * CodeSync LeetCode GraphQL Adapter
 * Interacts with public and authenticated LeetCode endpoints.
 */
import { logger } from '../utils/logger.js';

export class LeetCodeAdapter {
  constructor(fetchFn = (typeof fetch !== 'undefined' ? fetch : null), baseUrl = 'https://leetcode.com') {
    this.fetch = fetchFn;
    this.baseUrl = baseUrl;
    this.graphqlEndpoint = `${baseUrl}/graphql`;
  }

  async _graphql(query, variables = {}, options = {}) {
    try {
      const response = await this.fetch(this.graphqlEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(options.headers || {})
        },
        credentials: 'include', // Includes leetcode cookies when run in browser
        body: JSON.stringify({ query, variables })
      });

      if (!response.ok) {
        throw new Error(`LeetCode GraphQL HTTP error: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      if (result.errors && result.errors.length > 0) {
        logger.warn('LeetCode GraphQL returned partial errors', result.errors);
      }
      return result.data;
    } catch (err) {
      logger.error('LeetCode GraphQL request failed', err);
      throw err;
    }
  }

  /**
   * Fetches metadata for a question by its URL titleSlug
   */
  async getQuestionDetails(titleSlug) {
    const query = `
      query questionData($titleSlug: String!) {
        question(titleSlug: $titleSlug) {
          questionId
          questionFrontendId
          title
          titleSlug
          difficulty
          topicTags {
            name
            slug
          }
        }
      }
    `;
    const data = await this._graphql(query, { titleSlug });
    return data && data.question ? data.question : null;
  }

  /**
   * Fetches submission details including submitted code
   * Requires authenticated session cookies
   */
  async getSubmissionDetails(submissionId) {
    const numericId = parseInt(submissionId, 10);
    const query = `
      query submissionDetails($submissionId: Int!) {
        submissionDetails(submissionId: $submissionId) {
          code
          timestamp
          statusDisplay
          lang {
            name
            verboseName
          }
          runtimeDisplay
          memoryDisplay
          question {
            questionId
            questionFrontendId
            title
            titleSlug
            difficulty
          }
        }
      }
    `;

    try {
      const data = await this._graphql(query, { submissionId: numericId });
      return data && data.submissionDetails ? data.submissionDetails : null;
    } catch (err) {
      logger.warn(`Could not fetch submissionDetails via GraphQL for id: ${submissionId}`, err);
      return null;
    }
  }

  /**
   * Fetches recent Accepted submissions for a given username
   */
  async getRecentAcSubmissions(username, limit = 20) {
    const query = `
      query recentAcSubmissions($username: String!, $limit: Int!) {
        recentAcSubmissionList(username: $username, limit: $limit) {
          id
          title
          titleSlug
          timestamp
        }
      }
    `;
    const data = await this._graphql(query, { username, limit });
    return data && data.recentAcSubmissionList ? data.recentAcSubmissionList : [];
  }

  /**
   * Fetches user profile submission statistics
   */
  async getUserStats(username) {
    const query = `
      query userProfileStats($username: String!) {
        matchedUser(username: $username) {
          username
          submitStats: submitStatsGlobal {
            acSubmissionNum {
              difficulty
              count
            }
          }
        }
      }
    `;
    const data = await this._graphql(query, { username });
    if (!data || !data.matchedUser) return null;

    const stats = {
      username: data.matchedUser.username,
      total: 0,
      easy: 0,
      medium: 0,
      hard: 0
    };

    const list = data.matchedUser.submitStats?.acSubmissionNum || [];
    for (const item of list) {
      if (item.difficulty === 'All') stats.total = item.count;
      if (item.difficulty === 'Easy') stats.easy = item.count;
      if (item.difficulty === 'Medium') stats.medium = item.count;
      if (item.difficulty === 'Hard') stats.hard = item.count;
    }

    return stats;
  }
}
