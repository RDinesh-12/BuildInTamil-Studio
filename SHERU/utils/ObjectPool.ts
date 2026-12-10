/**
 * Lightweight zero-allocation object pool and in-place array compaction utilities.
 * Keeps hot combat loops free of per-frame heap allocations and `.filter()` GC spikes.
 */

export class ObjectPool<T> {
  private readonly free: T[] = [];
  private readonly factory: () => T;
  private readonly reset: (item: T) => void;
  private readonly maxSize: number;

  constructor(
    factory: () => T,
    reset: (item: T) => void,
    initialSize = 0,
    maxSize = 512,
  ) {
    this.factory = factory;
    this.reset = reset;
    this.maxSize = maxSize;
    if (initialSize > 0) {
      this.prewarm(initialSize);
    }
  }

  /** Pre-allocates pooled instances during initialization / zone load. */
  prewarm(count: number): void {
    const target = Math.min(this.maxSize, Math.max(0, count));
    while (this.free.length < target) {
      this.free.push(this.factory());
    }
  }

  /** Acquires a recycled instance or constructs a new one if the free stack is empty. */
  acquire(): T {
    const item = this.free.pop();
    return item !== undefined ? item : this.factory();
  }

  /** Resets transient references and returns the instance to the free stack. */
  release(item: T): void {
    this.reset(item);
    if (this.free.length < this.maxSize) {
      this.free.push(item);
    }
  }
}

/**
 * Updates every element in `arr` in place and recycles dead elements into `pool`
 * without allocating any temporary arrays.
 */
export function compactPoolInPlace<T>(
  arr: T[],
  updateAndKeep: (item: T) => boolean,
  pool: ObjectPool<T>,
): void {
  let writeIdx = 0;
  for (let i = 0; i < arr.length; i++) {
    const item = arr[i];
    if (updateAndKeep(item)) {
      if (writeIdx !== i) {
        arr[writeIdx] = item;
      }
      writeIdx++;
    } else {
      pool.release(item);
    }
  }
  arr.length = writeIdx;
}

/** Releases all elements in `arr` back to `pool` and clears `arr` in place. */
export function releaseAllToPool<T>(arr: T[], pool: ObjectPool<T>): void {
  for (let i = 0; i < arr.length; i++) {
    pool.release(arr[i]);
  }
  arr.length = 0;
}

/**
 * Caps active elements at `maxCount` by evicting the oldest entries in place
 * and returning them to `pool` (replaces `.splice()` allocation).
 */
export function trimOldestToPool<T>(arr: T[], maxCount: number, pool: ObjectPool<T>): void {
  const excess = arr.length - maxCount;
  if (excess <= 0) return;
  for (let i = 0; i < excess; i++) {
    pool.release(arr[i]);
  }
  const keepCount = arr.length - excess;
  for (let i = 0; i < keepCount; i++) {
    arr[i] = arr[i + excess];
  }
  arr.length = keepCount;
}
