import { throttle } from './throttle.js';
import { debounce } from './debounce.js';

export class TimelineDebugger {
	constructor() {
		this.events = [];
		this.startTime = null;
	}
	
	reset() {
		this.events = [];
		this.startTime = null;
	}
	
	recordCall(name) {
		if (this.startTime === null) {
			this.startTime = Date.now();
		}
		
		this.events.push({
			type: 'call',
			name,
			time: Date.now() - this.startTime
		});
	}
	
	recordExecution(name) {
		if (this.startTime === null) {
			this.startTime = Date.now();
		}
		
		this.events.push({
			type: 'execution',
			name,
			time: Date.now() - this.startTime
		});
	}
	
	wrapThrottle(fn, wait, options = {}) {
		const name = fn.name || 'anonymous';
		const self = this;
		
		const wrapped = function(...args) {
			self.recordExecution(name);
			return fn.apply(this, args);
		};
		
		const throttled = throttle(wrapped, wait, options);
		
		return function(...args) {
			self.recordCall(name);
			return throttled.apply(this, args);
		};
	}
	
	wrapDebounce(fn, wait, options = {}) {
		const name = fn.name || 'anonymous';
		const self = this;
		
		const wrapped = function(...args) {
			self.recordExecution(name);
			return fn.apply(this, args);
		};
		
		const debounced = debounce(wrapped, wait, options);
		
		return function(...args) {
			self.recordCall(name);
			return debounced.apply(this, args);
		};
	}
	
	generateSVG(options = {}) {
		const {
			width = 800,
			height = 150,
			padding = 40,
			callColor = '#3498db',
			executionColor = '#2ecc71'
		} = options;
		
		if (this.events.length === 0) {
			return this.createEmptySVG(width, height);
		}
		
		const maxTime = Math.max(...this.events.map(e => e.time));
		const timelineWidth = width - padding * 2;
		const scale = maxTime > 0 ? timelineWidth / maxTime : 1;
		
		const calls = this.events.filter(e => e.type === 'call');
		const executions = this.events.filter(e => e.type === 'execution');
		
		let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">`;
		svg += `<rect width="${width}" height="${height}" fill="#f8f9fa"/>`;
		
		svg += `<line x1="${padding}" y1="50" x2="${width - padding}" y2="50" stroke="#dee2e6" stroke-width="2"/>`;
		svg += `<text x="10" y="55" font-size="12" fill="#6c757d">Calls</text>`;
		
		svg += `<line x1="${padding}" y1="100" x2="${width - padding}" y2="100" stroke="#dee2e6" stroke-width="2"/>`;
		svg += `<text x="10" y="105" font-size="12" fill="#6c757d">Exec</text>`;
		
		calls.forEach(event => {
			const x = padding + event.time * scale;
			svg += `<circle cx="${x}" cy="50" r="6" fill="${callColor}"/>`;
		});
		
		executions.forEach(event => {
			const x = padding + event.time * scale;
			svg += `<circle cx="${x}" cy="100" r="6" fill="${executionColor}"/>`;
		});
		
		svg += `<text x="${padding}" y="130" font-size="10" fill="#6c757d">0ms</text>`;
		svg += `<text x="${width - padding - 30}" y="130" font-size="10" fill="#6c757d">${maxTime}ms</text>`;
		
		svg += `<circle cx="${padding}" cy="20" r="5" fill="${callColor}"/>`;
		svg += `<text x="${padding + 10}" y="24" font-size="10" fill="#495057">Calls (${calls.length})</text>`;
		svg += `<circle cx="${padding + 100}" cy="20" r="5" fill="${executionColor}"/>`;
		svg += `<text x="${padding + 110}" y="24" font-size="10" fill="#495057">Executions (${executions.length})</text>`;
		
		svg += '</svg>';
		
		return svg;
	}
	
	creatEmptySVG(width, height) {
		return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="${width}" height="${height}" fill="#f8f9fa"/><text x="${width/2}" y="${height/2}" text-anchor="middle" fill="#6c757d">No events recorded</text></svg>`;
	}
	
	createEmptySVG(width, height) {
		return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="${width}" height="${height}" fill="#f8f9fa"/><text x="${width/2}" y="${height/2}" text-anchor="middle" fill="#6c757d">No events recorded</text></svg>`;
	}
	
	getStats() {
		const calls = this.events.filter(e => e.type === 'call').length;
		const executions = this.events.filter(e => e.type === 'execution').length;
		
		return {
			totalCalls: calls,
			totalExecutions: executions,
			reductionRate: calls > 0 ? ((calls - executions) / calls * 100).toFixed(2) + '%' : '0%',
			duration: this.events.length > 0 ? Math.max(...this.events.map(e => e.time)) : 0
		};
	}
}