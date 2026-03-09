/**
 * Utility functions for ThrottleSmith
 */

/**
 * Validates that a value is a function
 * @param {*} fn - Value to validate
 * @param {string} name - Parameter name for error message
 * @throws {TypeError} If value is not a function
 */
export function assertFunction(fn, name = 'callback') {
  if (typeof fn !== 'function') {
    throw new TypeError(
      `ThrottleSmith: Expected ${name} to be a function, got ${typeof fn}`
    );
  }
}

/**
 * Validates that a value is a positive number
 * @param {*} value - Value to validate
 * @param {string} name - Parameter name for error message
 * @throws {TypeError} If value is not a positive number
 */
export function assertPositiveNumber(value, name = 'wait') {
  if (typeof value !== 'number' || value < 0 || !Number.isFinite(value)) {
    throw new TypeError(
      `ThrottleSmith: Expected ${name} to be a positive number, got ${value}`
    );
  }
}

/**
 * Creates a no-op function
 * @returns {Function} Empty function
 */
export function noop() {}

/**
 * Gets current timestamp using performance API if available
 * @returns {number} Current timestamp in milliseconds
 */
export function now() {
  if (typeof performance !== 'undefined' && performance.now) {
    return performance.now();
  }
  return Date.now();
}

/**
 * Merges default options with user-provided options
 * @param {Object} defaults - Default option values
 * @param {Object} options - User-provided options
 * @returns {Object} Merged options
 */
export function mergeOptions(defaults, options = {}) {
  const result = { ...defaults };
  
  for (const key of Object.keys(options)) {
    if (options[key] !== undefined) {
      result[key] = options[key];
    }
  }
  
  return result;
}
