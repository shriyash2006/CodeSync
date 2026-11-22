/**
 * CodeSync File Manager
 * Handles path generation and file update decisions.
 */
import { generateProblemPath, generateCommitMessage } from '../utils/formatters.js';

export class FileManager {
  constructor(duplicateManager) {
    this.duplicateManager = duplicateManager;
  }

  /**
   * Determine path and update action for a submission
   */
  prepareFilePlan(submission, existingFile = null) {
    const filePath = generateProblemPath({
      questionFrontendId: submission.questionFrontendId,
      title: submission.title,
      titleSlug: submission.titleSlug,
      difficulty: submission.difficulty,
      lang: submission.lang
    });

    if (!existingFile || !existingFile.exists) {
      return {
        action: 'create',
        path: filePath,
        commitMessage: generateCommitMessage({
          title: submission.title,
          isUpdate: false,
          questionFrontendId: submission.questionFrontendId
        }),
        sha: null,
        shouldCommit: true
      };
    }

    // File already exists on GitHub
    const identical = this.duplicateManager.isCodeIdentical(submission.code, existingFile.content);

    if (identical) {
      return {
        action: 'noop',
        path: filePath,
        commitMessage: null,
        sha: existingFile.sha,
        shouldCommit: false,
        reason: 'Identical solution already committed to repository.'
      };
    }

    return {
      action: 'update',
      path: filePath,
      commitMessage: generateCommitMessage({
        title: submission.title,
        isUpdate: true,
        questionFrontendId: submission.questionFrontendId
      }),
      sha: existingFile.sha,
      shouldCommit: true
    };
  }
}
