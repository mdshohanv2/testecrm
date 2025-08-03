/**
 * Test Setup Configuration
 *
 * Global test setup including:
 * - React Testing Library extensions
 * - Jest DOM matchers
 * - Global mocks
 * - Test utilities
 */

import '@testing-library/jest-dom';
import { configure } from '@testing-library/react';

// Set Jest timeout for all tests
jest.setTimeout(20000);

// Configure React Testing Library
configure({
  testIdAttribute: 'data-testid',
  // Increase timeout for async operations
  asyncUtilTimeout: 5000,
});

// Mock IndexedDB globally
const mockIDBRequest = {
  onsuccess: null,
  onerror: null,
  result: null,
  error: null,
  readyState: 'done',
  transaction: null,
  source: null,
};

const mockIDBObjectStore = {
  add: jest.fn(() => mockIDBRequest),
  put: jest.fn(() => mockIDBRequest),
  get: jest.fn(() => mockIDBRequest),
  getAll: jest.fn(() => mockIDBRequest),
  delete: jest.fn(() => mockIDBRequest),
  clear: jest.fn(() => mockIDBRequest),
  index: jest.fn(() => ({
    getAll: jest.fn(() => mockIDBRequest),
    getAllKeys: jest.fn(() => mockIDBRequest),
  })),
  createIndex: jest.fn(),
};

const mockIDBTransaction = {
  objectStore: jest.fn(() => mockIDBObjectStore),
  oncomplete: null,
  onerror: null,
  onabort: null,
  error: null,
  mode: 'readonly',
  db: null,
};

const mockIDBDatabase = {
  transaction: jest.fn(() => mockIDBTransaction),
  createObjectStore: jest.fn(() => mockIDBObjectStore),
  deleteObjectStore: jest.fn(),
  close: jest.fn(),
  version: 1,
  name: 'test-db',
  objectStoreNames: ['records', 'csvMetadata', 'settings'],
};

const mockIDBOpenRequest = {
  ...mockIDBRequest,
  onupgradeneeded: null,
  onblocked: null,
  onversionchange: null,
};

// Mock global IndexedDB
Object.defineProperty(global, 'indexedDB', {
  value: {
    open: jest.fn(() => {
      const request = { ...mockIDBOpenRequest };
      request.result = mockIDBDatabase;
      // Simulate async success
      setTimeout(() => {
        if (request.onsuccess) {
          request.onsuccess({ target: request } as any);
        }
      }, 0);
      return request;
    }),
    deleteDatabase: jest.fn(() => mockIDBRequest),
    cmp: jest.fn(),
  },
  writable: true,
});

// Mock IDB constructors
Object.defineProperty(global, 'IDBRequest', {
  value: jest.fn(() => mockIDBRequest),
  writable: true,
});

Object.defineProperty(global, 'IDBOpenDBRequest', {
  value: jest.fn(() => mockIDBOpenRequest),
  writable: true,
});

Object.defineProperty(global, 'IDBDatabase', {
  value: jest.fn(() => mockIDBDatabase),
  writable: true,
});

Object.defineProperty(global, 'IDBTransaction', {
  value: jest.fn(() => mockIDBTransaction),
  writable: true,
});

Object.defineProperty(global, 'IDBObjectStore', {
  value: jest.fn(() => mockIDBObjectStore),
  writable: true,
});

// Mock URL.createObjectURL and revokeObjectURL
Object.defineProperty(global.URL, 'createObjectURL', {
  value: jest.fn(() => 'mock-object-url'),
  writable: true,
});

Object.defineProperty(global.URL, 'revokeObjectURL', {
  value: jest.fn(),
  writable: true,
});

// Mock File constructor
Object.defineProperty(global, 'File', {
  value: class MockFile {
    private bits: any[];

    constructor(bits: any[], filename: string, options: any = {}) {
      this.bits = bits;
      this.name = filename;
      this.size = bits.reduce((acc, bit) => acc + (bit.length || bit.size || 0), 0);
      this.type = options.type || '';
      this.lastModified = options.lastModified || Date.now();
    }
    name: string;
    size: number;
    type: string;
    lastModified: number;

    text() {
      // Return the actual content passed to the File constructor
      const content = this.bits.join('');
      return Promise.resolve(content);
    }

    stream() {
      return new ReadableStream();
    }

    arrayBuffer() {
      const content = this.bits.join('');
      const buffer = new ArrayBuffer(content.length);
      const view = new Uint8Array(buffer);
      for (let i = 0; i < content.length; i++) {
        view[i] = content.charCodeAt(i);
      }
      return Promise.resolve(buffer);
    }
  },
  writable: true,
});

// Mock FileReader
Object.defineProperty(global, 'FileReader', {
  value: class MockFileReader {
    readAsText = jest.fn((file) => {
      setTimeout(() => {
        this.result = 'ID,User ID,Check-In Date,Check-In Photo\n1,user123,2024-12-01,image.jpg';
        if (this.onload) {
          this.onload({ target: this } as any);
        }
      }, 0);
    });

    readAsDataURL = jest.fn();
    readAsArrayBuffer = jest.fn();
    readAsBinaryString = jest.fn();
    abort = jest.fn();

    result: string | ArrayBuffer | null = null;
    error: any = null;
    readyState: number = 0;

    onload: ((event: any) => void) | null = null;
    onerror: ((event: any) => void) | null = null;
    onabort: ((event: any) => void) | null = null;
    onloadstart: ((event: any) => void) | null = null;
    onloadend: ((event: any) => void) | null = null;
    onprogress: ((event: any) => void) | null = null;

    static readonly EMPTY = 0;
    static readonly LOADING = 1;
    static readonly DONE = 2;
  },
  writable: true,
});

// Mock window.scrollTo
Object.defineProperty(window, 'scrollTo', {
  value: jest.fn(),
  writable: true,
});

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
  writable: true,
});

// Mock IntersectionObserver
Object.defineProperty(global, 'IntersectionObserver', {
  value: class MockIntersectionObserver {
    constructor(callback: any, options?: any) {
      this.callback = callback;
      this.options = options;
    }

    callback: any;
    options: any;

    observe = jest.fn();
    unobserve = jest.fn();
    disconnect = jest.fn();
  },
  writable: true,
});

// Mock ResizeObserver
Object.defineProperty(global, 'ResizeObserver', {
  value: class MockResizeObserver {
    constructor(callback: any) {
      this.callback = callback;
    }

    callback: any;

    observe = jest.fn();
    unobserve = jest.fn();
    disconnect = jest.fn();
  },
  writable: true,
});

// Suppress console warnings during tests
const originalWarn = console.warn;
const originalError = console.error;

beforeEach(() => {
  // Clean up DOM before each test
  document.head.innerHTML = '';
  document.body.innerHTML = '';

  // Ensure we have a proper document structure
  const div = document.createElement('div');
  div.setAttribute('id', 'root');
  document.body.appendChild(div);

  console.warn = jest.fn();
  console.error = jest.fn();
});

afterEach(() => {
  // Clean up DOM after each test
  document.head.innerHTML = '';
  document.body.innerHTML = '';

  console.warn = originalWarn;
  console.error = originalError;
});

// Global test utilities
export const createMockFile = (name: string, content: string, type: string = 'text/csv'): File => {
  return new File([content], name, { type });
};

export const createMockCSVContent = (recordCount: number = 5): string => {
  const headers = 'ID,User ID,Check-In Date,Check-In Photo';
  const records = Array.from({ length: recordCount }, (_, i) =>
    `${i + 1},user${Math.floor(i / 2) + 1},2024-12-${String((i % 30) + 1).padStart(2, '0')},image${i + 1}.jpg`
  );
  return [headers, ...records].join('\n');
};

export const waitForIndexedDB = () => new Promise(resolve => setTimeout(resolve, 0));

// Enhanced testing utilities
export const mockIndexedDBOperation = (operation: string, result: any, delay: number = 0) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(result);
    }, delay);
  });
};

// Performance testing helpers
export const measurePerformance = async (fn: () => Promise<void> | void): Promise<number> => {
  const start = performance.now();
  await fn();
  const end = performance.now();
  return end - start;
};

// Memory leak detection
export const detectMemoryLeaks = () => {
  // Simple check for common memory leak patterns
  const startMemory = (performance as any).memory?.usedJSHeapSize || 0;

  return {
    check: () => {
      const currentMemory = (performance as any).memory?.usedJSHeapSize || 0;
      const memoryGrowth = currentMemory - startMemory;

      // Flag if memory grew by more than 50MB
      if (memoryGrowth > 50 * 1024 * 1024) {
        console.warn(`Potential memory leak detected: ${memoryGrowth} bytes`);
      }

      return memoryGrowth;
    }
  };
};
