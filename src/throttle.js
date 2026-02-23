export function throttle(fn, wait, options = {}) {
	const { leading = true, trailing = true } = options;
	
	let timeoutId = null;
	let lastCallTime = 0;
	let lastArgs = null;
	let lastThis = null;
	let isLeadingInvoked = false;
	
	function invokeFunc() {
		const args = lastArgs;
		const thisArg = lastThis;
		lastArgs = null;
		lastThis = null;
		return fn.apply(thisArg, args);
	}
	
	function trailingEdge() {
		timeoutId = null;
		if (trailing && lastArgs) {
			isLeadingInvoked = false;
			return invokeFunc();
		}
		lastArgs = null;
		lastThis = null;
	}
	
	function shouldInvoke(time) {
		const timeSinceLastCall = time - lastCallTime;
		return lastCallTime === 0 || timeSinceLastCall >= wait;
	}
	
	function remainingWait(time) {
		return wait - (time - lastCallTime);
	}
	
	function throttled(...args) {
		const time = Date.now();
		const isInvoking = shouldInvoke(time);
		
		lastArgs = args;
		lastThis = this;
		
		if (isInvoking) {
			if (timeoutId === null) {
				lastCallTime = time;
				if (leading) {
					isLeadingInvoked = true;
					const result = invokeFunc();
					if (trailing) {
						timeoutId = setTimeout(trailingEdge, wait);
					}
					return result;
				}
				timeoutId = setTimeout(trailingEdge, wait);
			}
		} else if (timeoutId === null && trailing) {
			timeoutId = setTimeout(trailingEdge, remainingWait(time));
		}
		
		return undefined;
	}
	
	throttled.cancel = function() {
		if (timeoutId !== null) {
			clearTimeout(timeoutId);
		}
		lastCallTime = 0;
		lastArgs = null;
		lastThis = null;
		timeoutId = null;
		isLeadingInvoked = false;
	};
	
	throttled.flush = function() {
		if (timeoutId !== null && lastArgs) {
			clearTimeout(timeoutId);
			return trailingEdge();
		}
		return undefined;
	};
	
	return throttled;
}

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
	
	return debounced;
}