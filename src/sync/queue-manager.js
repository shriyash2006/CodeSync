/**
 * CodeSync Queue Manager
 * Handles persistent sync queue for service worker restart resilience
 * Ensures no submission is lost even if service worker suspends
 */
import { storage } from '../storage/storage.js';
import { STORAGE_KEYS, SYNC_STATES } from '../utils/constants.js';
import { logger } from '../utils/logger.js';

export class QueueManager {
  constructor() {
    this.processingLock = new Set();
  }

  /**
   * Add submission to persistent queue
   */
  async enqueue(submission) {
    const queue = await this.getQueue();
    
    const jobId = `${submission.submissionId}_${Date.now()}`;
    const job = {
      id: jobId,
      submission,
      state: SYNC_STATES.PENDING,
      addedAt: Date.now(),
      attempts: 0,
      lastAttempt: null,
      error: null
    };

    // Prevent duplicate jobs for same submission ID
    const existing = queue.find(j => j.submission.submissionId === submission.submissionId);
    if (existing) {
      logger.info(`Submission ${submission.submissionId} already in queue, skipping duplicate`);
      return existing.id;
    }

    queue.push(job);
    await storage.set(STORAGE_KEYS.SYNC_QUEUE, queue);
    logger.info(`Enqueued submission ${submission.submissionId} with job ID ${jobId}`);
    
    return jobId;
  }

  /**
   * Get all pending jobs
   */
  async getQueue() {
    return await storage.get(STORAGE_KEYS.SYNC_QUEUE, []);
  }

  /**
   * Get specific job by ID
   */
  async getJob(jobId) {
    const queue = await this.getQueue();
    return queue.find(j => j.id === jobId);
  }

  /**
   * Update job state
   */
  async updateJob(jobId, updates) {
    const queue = await this.getQueue();
    const index = queue.findIndex(j => j.id === jobId);
    
    if (index === -1) {
      logger.warn(`Job ${jobId} not found in queue`);
      return false;
    }

    queue[index] = {
      ...queue[index],
      ...updates,
      lastAttempt: Date.now()
    };

    await storage.set(STORAGE_KEYS.SYNC_QUEUE, queue);
    return true;
  }

  /**
   * Mark job as processing (prevent duplicate execution)
   */
  async startProcessing(jobId) {
    if (this.processingLock.has(jobId)) {
      logger.warn(`Job ${jobId} is already being processed`);
      return false;
    }

    this.processingLock.add(jobId);
    await this.updateJob(jobId, {
      state: SYNC_STATES.UPLOADING,
      attempts: (await this.getJob(jobId)).attempts + 1
    });
    
    return true;
  }

  /**
   * Mark job as completed and remove from queue
   */
  async completeJob(jobId, result) {
    this.processingLock.delete(jobId);
    
    const queue = await this.getQueue();
    const filteredQueue = queue.filter(j => j.id !== jobId);
    await storage.set(STORAGE_KEYS.SYNC_QUEUE, filteredQueue);
    
    logger.info(`Job ${jobId} completed successfully`);
    return true;
  }

  /**
   * Mark job as failed
   */
  async failJob(jobId, error, shouldRetry = false) {
    this.processingLock.delete(jobId);
    
    const job = await this.getJob(jobId);
    if (!job) return false;

    const maxAttempts = 3;
    const shouldScheduleRetry = shouldRetry && job.attempts < maxAttempts;

    if (shouldScheduleRetry) {
      // Keep in queue for retry with exponential backoff
      await this.updateJob(jobId, {
        state: SYNC_STATES.RETRY_PENDING,
        error: error.message || String(error),
        nextRetryAt: Date.now() + (Math.pow(2, job.attempts) * 1000) // 2s, 4s, 8s
      });
      
      logger.warn(`Job ${jobId} failed (attempt ${job.attempts}/${maxAttempts}), will retry: ${error.message}`);
    } else {
      // Move to failed storage
      await this.moveToFailed(job, error);
      logger.error(`Job ${jobId} failed permanently after ${job.attempts} attempts: ${error.message}`);
    }

    return true;
  }

  /**
   * Move job to failed syncs for manual retry
   */
  async moveToFailed(job, error) {
    const queue = await this.getQueue();
    const filteredQueue = queue.filter(j => j.id !== job.id);
    await storage.set(STORAGE_KEYS.SYNC_QUEUE, filteredQueue);

    const failed = await storage.get(STORAGE_KEYS.FAILED_SYNCS, []);
    failed.push({
      ...job,
      state: SYNC_STATES.FAILED,
      failedAt: Date.now(),
      finalError: error.message || String(error)
    });
    
    // Keep last 50 failed syncs
    if (failed.length > 50) failed.shift();
    
    await storage.set(STORAGE_KEYS.FAILED_SYNCS, failed);
  }

  /**
   * Get jobs ready to retry
   */
  async getRetryableJobs() {
    const queue = await this.getQueue();
    const now = Date.now();
    
    return queue.filter(job => 
      job.state === SYNC_STATES.RETRY_PENDING &&
      job.nextRetryAt &&
      job.nextRetryAt <= now &&
      !this.processingLock.has(job.id)
    );
  }

  /**
   * Get failed syncs
   */
  async getFailedSyncs() {
    return await storage.get(STORAGE_KEYS.FAILED_SYNCS, []);
  }

  /**
   * Clear completed and old jobs
   */
  async cleanup(maxAgeMs = 24 * 60 * 60 * 1000) { // 24 hours
    const queue = await this.getQueue();
    const now = Date.now();
    
    const cleaned = queue.filter(job => {
      // Keep jobs that are recent or being processed
      if (this.processingLock.has(job.id)) return true;
      if (now - job.addedAt < maxAgeMs) return true;
      
      // Remove old stuck jobs
      logger.warn(`Removing stale job ${job.id} (age: ${(now - job.addedAt) / 1000}s)`);
      return false;
    });

    await storage.set(STORAGE_KEYS.SYNC_QUEUE, cleaned);
    return queue.length - cleaned.length;
  }

  /**
   * Clear entire queue (for debugging)
   */
  async clearQueue() {
    await storage.set(STORAGE_KEYS.SYNC_QUEUE, []);
    this.processingLock.clear();
    logger.info('Sync queue cleared');
  }

  /**
   * Get queue statistics
   */
  async getStats() {
    const queue = await this.getQueue();
    const failed = await this.getFailedSyncs();
    
    return {
      total: queue.length,
      pending: queue.filter(j => j.state === SYNC_STATES.PENDING).length,
      uploading: queue.filter(j => j.state === SYNC_STATES.UPLOADING).length,
      retrying: queue.filter(j => j.state === SYNC_STATES.RETRY_PENDING).length,
      failed: failed.length,
      processing: this.processingLock.size
    };
  }
}
