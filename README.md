# throttlesmith

A lightweight function throttling and debouncing library with visual debugging capabilities. Helps developers manage rate-limiting of function calls and visualize execution patterns through SVG timeline diagrams.

## Installation

```bash
npm install throttlesmith
```

## Usage

### Throttle

```javascript
import { throttle } from 'throttlesmith';

const throttled = throttle(myFunction, 200, {
	leading: true,
	trailing: true
});

throttled();
throttled.cancel();
```

### Debounce

```javascript
import { debounce } from 'throttlesmith';

const debounced = debounce(myFunction, 300, { immediate: true });

debounced();
debounced.flush();
debounced.cancel();
```

### Queue-based Throttling

```javascript
import { ThrottleQueue } from 'throttlesmith';

const queue = new ThrottleQueue(100);

queue.add(() => console.log('task 1'), { priority: 1 });
queue.add(() => console.log('task 2'), { priority: 10 });
queue.start();
```

### Visual Timeline Debugging

```javascript
import { TimelineDebugger } from 'throttlesmith';

const debugger = new TimelineDebugger();
const throttled = debugger.wrapThrottle(myFunction, 200);

throttled();
throttled();
throttled();

const svg = debugger.generateSVG();
console.log(svg);
```

## API

- `throttle(fn, wait, options)` - Throttle with leading/trailing modes
- `debounce(fn, wait, options)` - Debounce with immediate/flush support
- `ThrottleQueue` - Priority queue for batch operations
- `TimelineDebugger` - Visual SVG timeline generator

## License

MIT