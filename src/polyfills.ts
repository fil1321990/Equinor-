// Browser Polyfills for maximum compatibility across older mobile phones, WebViews, and desktop browsers

// 1. globalThis polyfill
if (typeof globalThis === 'undefined') {
  (function () {
    if (typeof self !== 'undefined') {
      (self as any).globalThis = self;
    } else if (typeof window !== 'undefined') {
      (window as any).globalThis = window;
    } else if (typeof global !== 'undefined') {
      (global as any).globalThis = global;
    }
  })();
}

// 2. crypto.randomUUID polyfill (iOS Safari < 15.4, Chrome < 92, In-App WebViews)
if (typeof window !== 'undefined') {
  if (!window.crypto) {
    (window as any).crypto = {};
  }
  if (!window.crypto.randomUUID) {
    window.crypto.randomUUID = function randomUUID(): `${string}-${string}-${string}-${string}-${string}` {
      if (typeof window.crypto.getRandomValues === 'function') {
        const buf = new Uint8Array(16);
        window.crypto.getRandomValues(buf);
        buf[6] = (buf[6] & 0x0f) | 0x40; // Version 4
        buf[8] = (buf[8] & 0x3f) | 0x80; // Variant 1
        const hex = Array.from(buf, b => b.toString(16).padStart(2, '0')).join('');
        return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}` as `${string}-${string}-${string}-${string}-${string}`;
      }
      // Ultimate fallback using Math.random
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      }) as `${string}-${string}-${string}-${string}-${string}`;
    };
  }
}

// 3. structuredClone polyfill (Safari < 15.4, Android WebView < 98)
if (typeof window !== 'undefined' && typeof window.structuredClone !== 'function') {
  window.structuredClone = function <T>(obj: T): T {
    if (obj === undefined) return undefined as any;
    try {
      return JSON.parse(JSON.stringify(obj));
    } catch {
      return obj;
    }
  };
}

// 4. Array.prototype.at polyfill (iOS Safari < 15.4, Chrome < 92)
if (!Array.prototype.at) {
  Array.prototype.at = function (n: number) {
    n = Math.trunc(n) || 0;
    if (n < 0) n += this.length;
    if (n < 0 || n >= this.length) return undefined;
    return this[n];
  };
}

// 5. String.prototype.replaceAll polyfill
if (!String.prototype.replaceAll) {
  String.prototype.replaceAll = function (str: string | RegExp, newSubstr: any) {
    if (Object.prototype.toString.call(str) === '[object RegExp]') {
      return this.replace(str, newSubstr);
    }
    return this.replace(new RegExp(String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), newSubstr);
  };
}

// 6. Object.hasOwn polyfill
if (!Object.hasOwn) {
  Object.hasOwn = function (object: any, property: PropertyKey): boolean {
    return object != null && Object.prototype.hasOwnProperty.call(object, property);
  };
}

// 7. Promise.allSettled polyfill
if (!Promise.allSettled) {
  Promise.allSettled = function <T>(promises: Array<Promise<T> | T>) {
    return Promise.all(
      promises.map(p =>
        Promise.resolve(p).then(
          value => ({ status: 'fulfilled' as const, value }),
          reason => ({ status: 'rejected' as const, reason })
        )
      )
    );
  };
}

// 8. Safe LocalStorage wrapper to prevent SecurityError in Incognito / Strict WebViews
export const safeLocalStorage = {
  getItem(key: string): string | null {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string): void {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch {
      // Ignore quota or security errors gracefully
    }
  },
  removeItem(key: string): void {
    try {
      if (window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Ignore
    }
  },
  clear(): void {
    try {
      if (window.localStorage) {
        window.localStorage.clear();
      }
    } catch {
      // Ignore
    }
  }
};

// 9. Suppress unhandled promise rejections that could crash early script loading
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', function (event) {
    console.warn('Unhandled promise rejection caught:', event.reason);
  });
}

export {};
