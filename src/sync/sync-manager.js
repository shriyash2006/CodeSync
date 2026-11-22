/**
 * CodeSync Synchronization Manager
 * Coordinates validation, duplicate checks, GitHub uploads, commits, and README updates.
 */
import { storage } from '../storage/storage.js';
import { validateSubmission, validateGitHubRepo } from '../utils/validators.js';
import { DuplicateManager } from './duplicate-manager.js';
import { FileManager } from './file-manager.js';
import { ReadmeGenerator } from './readme-generator.js';
import { GitHubAdapter } from '../adapters/github-adapter.js';
import { logger } from '../utils/logger.js';

export class SyncManager {
  constructor({
    githubAdapter = new GitHubAdapter(),
    duplicateManager = new DuplicateManager(),
    fileManager = null,
    readmeGenerator = new ReadmeGenerator()
  } = {}) {
    this.github = githubAdapter;
    this.duplicates = duplicateManager;
    this.fileManager = fileManager || new FileManager(this.duplicates);
    this.readme = readmeGenerator;
  }

  /**
   * Main synchronization pipeline for an accepted submission
   */
  async syncSubmission(submission, options = {}) {
    logger.info(`Starting sync for submission: #${submission?.submissionId} (${submission?.title})`);

    // 1. Validate submission payload
    const validation = validateSubmission(submission);
    if (!validation.valid) {
      throw new Error(`Invalid submission: ${validation.error}`);
    }

    // 2. Load configuration
    const config = await storage.getConfig();
    if (!options.force && config.autoSync === false) {
      logger.info('Auto-sync is disabled in settings. Skipping upload.');
      return { success: false, skipped: true, reason: 'Auto-sync is disabled.' };
    }

    // 3. Check for previous submission ID
    const alreadyProcessed = await this.duplicates.isSubmissionProcessed(submission.submissionId);
    if (alreadyProcessed && !options.force) {
      logger.info(`Submission #${submission.submissionId} has already been synchronized.`);
      return { skipped: true, reason: 'Duplicate submission ID already synced.' };
    }

    // 4. Validate GitHub credentials
    const token = await storage.getAuthToken();
    if (!token) {
      throw new Error('GitHub account is not connected. Please connect via extension settings.');
    }

    // 5. Validate Repository
    const repoValidation = validateGitHubRepo(config.repository);
    if (!repoValidation.valid) {
      throw new Error(`Invalid repository configuration: ${repoValidation.error}`);
    }
    const { owner, repo } = repoValidation;
    const branch = config.branch || 'main';

    // 6. Check existing file on GitHub
    const plannedPath = this.fileManager.prepareFilePlan(submission).path;
    let existingFile = null;
    try {
      existingFile = await this.github.getFile(token, owner, repo, plannedPath, branch);
    } catch (err) {
      logger.warn(`Could not check existing file ${plannedPath}`, err);
    }

    // 7. Determine file action
    const plan = this.fileManager.prepareFilePlan(submission, existingFile);

    let commitSha = null;
    let commitMessage = plan.commitMessage;

    if (plan.shouldCommit) {
      logger.info(`Uploading solution to GitHub: ${plan.path} (${plan.action})`);
      const uploadResult = await this.github.createOrUpdateFile(
        token,
        owner,
        repo,
        plan.path,
        submission.code,
        plan.commitMessage,
        branch,
        plan.sha
      );

      commitSha = uploadResult?.commit?.sha || null;
      logger.info(`Successfully committed ${plan.path}. Commit SHA: ${commitSha}`);
    } else {
      logger.info(`Skipped commit for ${plan.path}: ${plan.reason}`);
      commitSha = existingFile?.sha || 'identical';
      return {
        success: false,
        skipped: true,
        path: plan.path,
        reason: plan.reason || 'Identical solution already exists'
      };
    }

    // 8. Record in history
    const syncRecord = {
      submissionId: String(submission.submissionId),
      questionFrontendId: String(submission.questionFrontendId || '0'),
      title: submission.title,
      titleSlug: submission.titleSlug,
      difficulty: submission.difficulty,
      lang: submission.lang,
      path: plan.path,
      commitSha,
      commitMessage,
      timestamp: submission.timestamp
        ? new Date(parseInt(submission.timestamp, 10) * 1000).toISOString()
        : new Date().toISOString(),
      runtime: submission.runtime || null,
      memory: submission.memory || null
    };

    await storage.recordSync(syncRecord);

    // 9. Update README if configured
    if (config.createReadme !== false) {
      try {
        await this.syncReadme(token, owner, repo, branch, config);
      } catch (readmeErr) {
        logger.error('Failed updating README.md index', readmeErr);
        // Do not fail the whole sync if README update fails, but log it
      }
    }

    return {
      success: true,
      path: plan.path,
      commitSha,
      action: plan.action,
      record: syncRecord
    };
  }

  /**
   * Synchronizes README.md index
   */
  async syncReadme(token, owner, repo, branch, config) {
    const existingReadme = await this.github.getFile(token, owner, repo, 'README.md', branch);
    const history = await storage.getSyncHistory();
    const stats = await storage.getSyncStats();

    // Unique solved problems
    const uniqueProblemsMap = new Map();
    for (const item of history) {
      if (item.questionFrontendId && !uniqueProblemsMap.has(item.questionFrontendId)) {
        uniqueProblemsMap.set(item.questionFrontendId, item);
      }
    }
    const problems = Array.from(uniqueProblemsMap.values());

    const mergedContent = this.readme.mergeReadme(existingReadme.content, {
      problems,
      stats,
      config
    });

    if (existingReadme.exists && existingReadme.content.trim() === mergedContent.trim()) {
      logger.info('README.md content is already up to date.');
      return;
    }

    await this.github.createOrUpdateFile(
      token,
      owner,
      repo,
      'README.md',
      mergedContent,
      'docs(leetcode): update problem solutions index [skip ci]',
      branch,
      existingReadme.sha
    );

    logger.info('Successfully updated README.md on GitHub.');
  }
}
