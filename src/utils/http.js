/**
 * Safe Fetch Wrapper
 * Prevents "Failed to execute 'fetch' on 'WorkerGlobalScope': Illegal invocation"
 * by ensuring fetch is always invoked with globalThis as its context.
 */

export const safeFetch = (...args) => globalThis.fetch(...args);
