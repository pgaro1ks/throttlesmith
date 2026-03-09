/**
 * Throttle implementation with configurable modes
 */

import { assertFunction, assertPositiveNumber, mergeOptions, now } from './utils.js';

const DEFAULT_OPTIONS = {
  leading: true,
  trailing: true
};

/**
 * Creates a throttled version of the provided function
 * @param {Function} fn - Function to throttle
 * @param {number} wait - Minimum time between invocations in ms
 * @param {Object} options - Configuration options
 * @param {boolean} options.leading - Execute on leading edge (default: true)
 * @param {boolean} options.trailing - Execute on trailing edge (default: true)
 * @returns {Function} Throttled function with cancel() method
 */
export function throttle(fn, wait, options = {}) {
  assertFunction(fn, 'fn');
  assertPositiveNumber(wait, 'wait');
  
  const opts = mergeOptions(DEFAULT_OPTIONS, options);
  
  let lastCallTime = 0;
  let lastExecuteTime = 0;
  let timeoutId = null;
  let lastArgs = null;
  let lastThis = null;

  function invokeFunc() {
    const args = lastArgs;
    const thisArg = lastThis;
    lastArgs = null;
    lastThis = null;
    lastExecuteTime = now();
    return fn.apply(thisArg, args);
  }

  function shouldInvoke(time) {
    const timeSinceLastExecute = time - lastExecuteTime;
    return lastExecuteTime === 0 || timeSinceLastExecute >= wait;
  }

  function trailingEdge() {
    timeoutId = null;
    if (opts.trailing && lastArgs) {
      return invokeFunc();
    }
    lastArgs = null;
    lastThis = null;
  }

  function remainingWait(time) {
    const timeSinceLastExecute = time - lastExecuteTime;
    return wait - timeSinceLastExecute;
  }

  function throttled(...args) {
    const time = now();
    const canInvoke = shouldInvoke(time);

    lastArgs = args;
    lastThis = this;
    lastCallTime = time;

    if (canInvoke) {
      if (timeoutId === null && opts.leading) {
        return invokeFunc();
      }
    }

    if (timeoutId === null && opts.trailing) {
      timeoutId = setTimeout(trailingEdge, remainingWait(time));
    }
  }

  throttled.cancel = function() {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
    lastCallTime = 0;
    lastExecuteTime = 0;
    lastArgs = null;
    lastThis = null;
    timeoutId = null;
  };

  throttled.flush = function() {
    if (timeoutId !== null && lastArgs) {
      clearTimeout(timeoutId);
      timeoutId = null;
      return invokeFunc();
    }
  };

  throttled.pending = function() {
    return timeoutId !== null;
  };

  return throttled;
}
