export class ThrottleQueue {
	constructor(intervalMs = 100) {
		this.intervalMs = intervalMs;
		this.queue = [];
		this.isRunning = false;
		this.timeoutId = null;
		this.isPaused = false;
	}
	
	add(fn, options = {}) {
		const { priority = 0, context = null, args = [] } = options;
		
		const task = {
			fn,
			priority,
			context,
			args,
			addedAt: Date.now()
		};
		
		this.queue.push(task);
		this.queue.sort((a, b) => b.priority - a.priority);
		
		return this;
	}
	
	start() {
		if (this.isRunning) return this;
		
		this.isRunning = true;
		this.isPaused = false;
		this.processNext();
		
		return this;
	}
	
	stop() {
		this.isRunning = false;
		this.isPaused = false;
		
		if (this.timeoutId !== null) {
			clearTimeout(this.timeoutId);
			this.timeoutId = null;
		}
		
		return this;
	}
	
	pause() {
		this.isPaused = true;
		
		if (this.timeoutId !== null) {
			clearTimeout(this.timeoutId);
			this.timeoutId = null;
		}
		
		return this;
	}
	
	resume() {
		if (!this.isRunning || !this.isPaused) return this;
		
		this.isPaused = false;
		this.processNext();
		
		return this;
	}
	
	clear() {
		this.queue = [];
		return this;
	}
	
	processNext() {
		if (!this.isRunning || this.isPaused || this.queue.length === 0) {
			if (this.queue.length === 0) {
				this.isRunning = false;
			}
			return;
		}
		
		const task = this.queue.shift();
		
		try {
			task.fn.apply(task.context, task.args);
		} catch (error) {
			if (this.onError) {
				this.onError(error, task);
			}
		}
		
		this.timeoutId = setTimeout(() => {
			this.processNext();
		}, this.intervalMs);
	}
	
	get size() {
		return this.queue.length;
	}
	
	get running() {
		return this.isRunning && !this.isPaused;
	}
}