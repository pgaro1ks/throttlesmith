/**
 * ThrottleSmith - A lightweight function throttling and debouncing library
 * with visual debugging capabilities
 */

const { throttle } = require('./throttle');
const { debounce } = require('./debounce');
const { ThrottleQueue } = require('./queue');
const { TimelineRecorder, TimelineVisualizer, createTimeline } = require('./timeline');

module.exports = {
  // Core functions
  throttle,
  debounce,
  
  // Queue-based throttling
  ThrottleQueue,
  
  // Visual debugging
  TimelineRecorder,
  TimelineVisualizer,
  createTimeline
};