export function debounce(fn, wait, options = {}) {
	const { immediate = false } = options;
	
	let timeoutId = null;
	let lastArgs = null;
	let lastThis = null;
	let result = undefined;
	
	function invokeFunc() {
		const args = lastArgs;
		const thisArg = lastThis;
		lastArgs = null;
		lastThis = null;
		result = fn.apply(thisArg, args);
		return result;
	}
	
	function trailingEdge() {
		timeoutId = null;
		if (!immediate && lastArgs) {
			return invokeFunc();
		}
		lastArgs = null;
		lastThis = null;
	}
	
	function debounced(...args) {
		lastArgs = args;
		lastThis = this;
		
		const callNow = immediate && timeoutId === null;
		
		if (timeoutId !== null) {
			clearTimeout(timeoutId);
		}
		
		timeoutId = setTimeout(trailingEdge, wait);
		
		if (callNow) {
			return invokeFunc();
		}
		
		return result;
	}
	
	debounced.cancel = function() {
		if (timeoutId !== null) {
			clearTimeout(timeoutId);
		}
		timeoutId = null;
		lastArgs = null;
		lastThis = null;
	};
	
	debounced.flush = function() {
		if (timeoutId !== null) {
			clearTimeout(timeoutId);
			if (lastArgs) {
				return invokeFunc();
			}
			timeoutId = null;
		}
		return result;
	};
	
	debounced.pending = function() {
		return timeoutId !== null;
	};
	
	return debounced;
}