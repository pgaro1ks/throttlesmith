/**
 * Visual Timeline Generator
 * Creates SVG diagrams showing call patterns vs actual executions
 */

class TimelineRecorder {
  constructor(options = {}) {
    this.events = [];
    this.startTime = null;
    this.options = {
      maxDuration: options.maxDuration || 10000,
      label: options.label || 'Timeline'
    };
  }

  start() {
    this.startTime = Date.now();
    this.events = [];
    return this;
  }

  recordCall(type = 'call') {
    if (this.startTime === null) {
      this.start();
    }
    const timestamp = Date.now() - this.startTime;
    if (timestamp <= this.options.maxDuration) {
      this.events.push({ type, timestamp });
    }
    return this;
  }

  recordExecution(type = 'execution') {
    if (this.startTime === null) {
      this.start();
    }
    const timestamp = Date.now() - this.startTime;
    if (timestamp <= this.options.maxDuration) {
      this.events.push({ type, timestamp });
    }
    return this;
  }

  recordCancel() {
    return this.recordCall('cancel');
  }

  recordFlush() {
    return this.recordCall('flush');
  }

  getEvents() {
    return [...this.events];
  }

  clear() {
    this.events = [];
    this.startTime = null;
    return this;
  }
}

class TimelineVisualizer {
  constructor(options = {}) {
    this.options = {
      width: options.width || 800,
      height: options.height || 200,
      padding: options.padding || 40,
      colors: {
        call: options.colors?.call || '#3498db',
        execution: options.colors?.execution || '#2ecc71',
        cancel: options.colors?.cancel || '#e74c3c',
        flush: options.colors?.flush || '#f39c12',
        axis: options.colors?.axis || '#333',
        grid: options.colors?.grid || '#eee',
        text: options.colors?.text || '#666'
      },
      ...options
    };
  }

  generateSVG(recorder, title = '') {
    const events = recorder.getEvents();
    const { width, height, padding, colors } = this.options;
    const innerWidth = width - padding * 2;
    const innerHeight = height - padding * 2;

    if (events.length === 0) {
      return this._generateEmptySVG(title);
    }

    const maxTime = Math.max(...events.map(e => e.timestamp), 1000);
    const timeScale = innerWidth / maxTime;

    const calls = events.filter(e => e.type === 'call');
    const executions = events.filter(e => e.type === 'execution');
    const cancels = events.filter(e => e.type === 'cancel');
    const flushes = events.filter(e => e.type === 'flush');

    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">`;
    
    // Background
    svg += `<rect width="${width}" height="${height}" fill="white"/>`;

    // Title
    if (title) {
      svg += `<text x="${width / 2}" y="20" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="${colors.text}">${this._escapeXml(title)}</text>`;
    }

    // Grid lines
    const gridLines = 5;
    for (let i = 0; i <= gridLines; i++) {
      const x = padding + (innerWidth / gridLines) * i;
      svg += `<line x1="${x}" y1="${padding}" x2="${x}" y2="${height - padding}" stroke="${colors.grid}" stroke-width="1"/>`;
      const timeLabel = Math.round((maxTime / gridLines) * i);
      svg += `<text x="${x}" y="${height - padding + 15}" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" fill="${colors.text}">${timeLabel}ms</text>`;
    }

    // Axis
    svg += `<line x1="${padding}" y1="${height - padding}" x2="${width - padding}" y2="${height - padding}" stroke="${colors.axis}" stroke-width="2"/>`;

    // Row labels
    const callY = padding + innerHeight * 0.25;
    const execY = padding + innerHeight * 0.75;

    svg += `<text x="${padding - 5}" y="${callY + 4}" text-anchor="end" font-family="Arial, sans-serif" font-size="11" fill="${colors.text}">Calls</text>`;
    svg += `<text x="${padding - 5}" y="${execY + 4}" text-anchor="end" font-family="Arial, sans-serif" font-size="11" fill="${colors.text}">Exec</text>`;

    // Row lines
    svg += `<line x1="${padding}" y1="${callY}" x2="${width - padding}" y2="${callY}" stroke="${colors.grid}" stroke-width="1" stroke-dasharray="4,4"/>`;
    svg += `<line x1="${padding}" y1="${execY}" x2="${width - padding}" y2="${execY}" stroke="${colors.grid}" stroke-width="1" stroke-dasharray="4,4"/>`;

    // Draw calls
    calls.forEach(event => {
      const x = padding + event.timestamp * timeScale;
      svg += `<circle cx="${x}" cy="${callY}" r="6" fill="${colors.call}" opacity="0.8"/>`;
      svg += `<line x1="${x}" y1="${callY + 6}" x2="${x}" y2="${execY - 6}" stroke="${colors.call}" stroke-width="1" stroke-dasharray="2,2" opacity="0.4"/>`;
    });

    // Draw executions
    executions.forEach(event => {
      const x = padding + event.timestamp * timeScale;
      svg += `<rect x="${x - 6}" y="${execY - 6}" width="12" height="12" fill="${colors.execution}" opacity="0.8"/>`;
    });

    // Draw cancels
    cancels.forEach(event => {
      const x = padding + event.timestamp * timeScale;
      svg += `<line x1="${x - 5}" y1="${callY - 5}" x2="${x + 5}" y2="${callY + 5}" stroke="${colors.cancel}" stroke-width="2"/>`;
      svg += `<line x1="${x - 5}" y1="${callY + 5}" x2="${x + 5}" y2="${callY - 5}" stroke="${colors.cancel}" stroke-width="2"/>`;
    });

    // Draw flushes
    flushes.forEach(event => {
      const x = padding + event.timestamp * timeScale;
      svg += `<polygon points="${x},${callY - 8} ${x - 6},${callY + 4} ${x + 6},${callY + 4}" fill="${colors.flush}" opacity="0.8"/>`;
    });

    // Legend
    const legendY = height - 12;
    const legendItems = [
      { label: 'Call', color: colors.call, shape: 'circle' },
      { label: 'Execution', color: colors.execution, shape: 'rect' },
      { label: 'Cancel', color: colors.cancel, shape: 'x' },
      { label: 'Flush', color: colors.flush, shape: 'triangle' }
    ];

    let legendX = padding;
    legendItems.forEach(item => {
      if (item.shape === 'circle') {
        svg += `<circle cx="${legendX}" cy="${legendY}" r="4" fill="${item.color}"/>`;
      } else if (item.shape === 'rect') {
        svg += `<rect x="${legendX - 4}" y="${legendY - 4}" width="8" height="8" fill="${item.color}"/>`;
      } else if (item.shape === 'x') {
        svg += `<line x1="${legendX - 3}" y1="${legendY - 3}" x2="${legendX + 3}" y2="${legendY + 3}" stroke="${item.color}" stroke-width="2"/>`;
        svg += `<line x1="${legendX - 3}" y1="${legendY + 3}" x2="${legendX + 3}" y2="${legendY - 3}" stroke="${item.color}" stroke-width="2"/>`;
      } else if (item.shape === 'triangle') {
        svg += `<polygon points="${legendX},${legendY - 4} ${legendX - 4},${legendY + 2} ${legendX + 4},${legendY + 2}" fill="${item.color}"/>`;
      }
      svg += `<text x="${legendX + 10}" y="${legendY + 3}" font-family="Arial, sans-serif" font-size="9" fill="${colors.text}">${item.label}</text>`;
      legendX += 70;
    });

    svg += '</svg>';
    return svg;
  }

  _generateEmptySVG(title) {
    const { width, height, colors } = this.options;
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">`;
    svg += `<rect width="${width}" height="${height}" fill="white"/>`;
    if (title) {
      svg += `<text x="${width / 2}" y="20" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="${colors.text}">${this._escapeXml(title)}</text>`;
    }
    svg += `<text x="${width / 2}" y="${height / 2}" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="${colors.text}">No events recorded</text>`;
    svg += '</svg>';
    return svg;
  }

  _escapeXml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }
}

function createTimeline(options = {}) {
  const recorder = new TimelineRecorder(options);
  const visualizer = new TimelineVisualizer(options);

  return {
    recorder,
    visualizer,
    start: () => recorder.start(),
    recordCall: (type) => recorder.recordCall(type),
    recordExecution: (type) => recorder.recordExecution(type),
    recordCancel: () => recorder.recordCancel(),
    recordFlush: () => recorder.recordFlush(),
    getEvents: () => recorder.getEvents(),
    clear: () => recorder.clear(),
    toSVG: (title) => visualizer.generateSVG(recorder, title)
  };
}

module.exports = {
  TimelineRecorder,
  TimelineVisualizer,
  createTimeline
};