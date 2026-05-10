// typescript
// Minimal browser shim for node:async_hooks.AsyncLocalStorage
// Provides the common API surface used by libraries but does not replicate Node's async context semantics.

export class AsyncLocalStorage<T = unknown> {
  private _store: T | undefined = undefined;

  // Return the current store (undefined in this simple shim)
  getStore(): T | undefined {
    return this._store;
  }

  // Run callback with a temporary store value
  run(store: T, callback: (...args: any[]) => any, ...args: any[]) {
    const previous = this._store;
    try {
      this._store = store;
      return callback(...args);
    } finally {
      this._store = previous;
    }
  }

  // Set the current store for the current synchronous execution context
  enterWith(store: T) {
    this._store = store;
  }

  // No-op for disabling (keeps API compatibility)
  disable() {
    this._store = undefined;
  }
}