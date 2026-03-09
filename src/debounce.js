/**
 * Debounce implementation with immediate execution option
 */

import { assertFunction, assertPositiveNumber, mergeOptions, now } from './utils.js';

const DEFAULT_OPTIONS = {
  leading: false,
  trailing: true,
  maxWait: null
};

/**
 * Creates a debounced version of the provided function
 * @param {Function} fn - Function to debounce
 * @param {number} wait - Delay in ms before function executes
 * @param {Object} options - Configuration options
 * @param {boolean} options.leading - Execute on leading edge (default: false)
 * @param {boolean} options.trailing - Execute on trailing edge (default: true)
 * @param {number} options.maxWait - Maximum time to wait before forced execution
 * @returns {Function} Debounced function with cancel() and flush() methods
 */
export function debounce(fn, wait, options = {}) {
  assertFunction(fn, 'fn');
  assertPositiveNumber(wait, 'wait');
  
  const opts = mergeOptions(DEFAULT_OPTIONS, options);
  
  if (opts.maxWait !== null) {
    assertPositiveNumber(opts.maxWait, 'options.maxWait');
  }

  let timeoutId = null;
  let lastArgs = null;
  let lastThis = null;
  let lastCallTime = 0;
  let lastExecuteTime = 0;
  let result;

  function invokeFunc(time) {
    const args = lastArgs;
    const thisArg = lastThis;
    lastArgs = null;
    lastThis = null;
    lastExecuteTime = time;
    result = fn.apply(thisArg, args);
    return result;
  }

  function shouldInvoke(time) {
    const timeSinceLastCall = time - lastCallTime;
    const timeSinceLastExecute = time - lastExecuteTime;

    return (
      lastCallTime === 0 ||
      timeSinceLastCall >= wait ||
      (opts.maxWait !== null && timeSinceLastExecute >= opts.maxWait)
    );
  }

  function remainingWait(time) {
    const timeSinceLastCall = time - lastCallTime;
    const timeSinceLastExecute = time - lastExecuteTime;
    const timeWaiting = wait - timeSinceLastCall;

    if (opts.maxWait === null) {
      return timeWaiting;
    }

    return Math.min(timeWaiting, opts.maxWait - timeSinceLastExecute);
  }

  function timerExpired() {
    const time = now();
    if (shouldInvoke(time)) {
      return trailingEdge(time);
    }
    timeoutId = setTimeout(timerExpired, remainingWait(time));
  }

  function trailingEdge(time) {
    timeoutId = null;
    if (opts.trailing && lastArgs) {
      return invokeFunc(time);
    }
    lastArgs = null;
    lastThis = null;
    return result;
  }

  function leadingEdge(time) {
    lastExecuteTime = time;
    timeoutId = setTimeout(timerExpired, wait);
    return opts.leading ? invokeFunc(time) : result;
  }

  function debounced(...args) {
    const time = now();
    const isInvoking = shouldInvoke(time);

    lastArgs = args;
    lastThis = this;
    lastCallTime = time;

    if (isInvoking) {
      if (timeoutId === null) {
        return leadingEdge(time);
      }
      if (opts.maxWait !== null) {
        timeoutId = setTimeout(timerExpired, wait);
        return invokeFunc(time);
      }
    }

    if (timeoutId === null) {
      timeoutId = setTimeout(timerExpired, wait);
    }

    return result;
  }

  debounced.cancel = function() {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
    lastCallTime = 0;
    lastExecuteTime = 0;
    lastArgs = null;
    lastThis = null;
    timeoutId = null;
  };

  debounced.flush = function() {
    if (timeoutId === null) {
      return result;
    }
    return trailingEdge(now());
  };

  debounced.pending = function() {
    return timeoutId !== null;
  };

  return debounced;
}
