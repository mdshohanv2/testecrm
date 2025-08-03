/**
 * Constants Configuration Tests
 *
 * Tests for application constants and configuration
 * to ensure proper values and accessibility
 */

import {
  ERROR_MESSAGES,
  S3_CONFIG,
  FILE_UPLOAD_CONFIG,
  CSV_WORKFLOW_CONFIG
} from '../constants';

describe('Application Constants', () => {
  describe('ERROR_MESSAGES', () => {
    test('should have all required error messages', () => {
      expect(ERROR_MESSAGES).toHaveProperty('FILE_TOO_LARGE');
      expect(ERROR_MESSAGES).toHaveProperty('INVALID_CSV_FORMAT');
      expect(ERROR_MESSAGES).toHaveProperty('EMPTY_CSV_FILE');
      expect(ERROR_MESSAGES).toHaveProperty('MALFORMED_CSV_DATA');
      expect(ERROR_MESSAGES).toHaveProperty('UPLOAD_FAILED');
      expect(ERROR_MESSAGES).toHaveProperty('SAME_FILE_DETECTED');
      expect(ERROR_MESSAGES).toHaveProperty('CONFLICT_DETECTED');
    });

    test('should have meaningful error messages', () => {
      expect(ERROR_MESSAGES.FILE_TOO_LARGE).toContain('File size');
      expect(ERROR_MESSAGES.INVALID_CSV_FORMAT).toContain('CSV');
      expect(ERROR_MESSAGES.EMPTY_CSV_FILE).toContain('empty');
      expect(ERROR_MESSAGES.MALFORMED_CSV_DATA).toContain('format');
      expect(ERROR_MESSAGES.UPLOAD_FAILED).toContain('upload');
      expect(ERROR_MESSAGES.SAME_FILE_DETECTED).toContain('same');
      expect(ERROR_MESSAGES.CONFLICT_DETECTED).toContain('conflict');
    });

    test('should be non-empty strings', () => {
      Object.values(ERROR_MESSAGES).forEach(message => {
        expect(typeof message).toBe('string');
        expect(message.length).toBeGreaterThan(0);
      });
    });
  });

  describe('S3_CONFIG', () => {
    test('should have required S3 configuration', () => {
      expect(S3_CONFIG).toHaveProperty('BASE_URL');
      expect(S3_CONFIG).toHaveProperty('IMAGE_PATH');
    });

    test('should have valid URL format', () => {
      expect(S3_CONFIG.BASE_URL).toMatch(/^https?:\/\//);
      expect(S3_CONFIG.BASE_URL).not.toEndWith('/');
    });

    test('should have valid image path', () => {
      expect(typeof S3_CONFIG.IMAGE_PATH).toBe('string');
      expect(S3_CONFIG.IMAGE_PATH.length).toBeGreaterThan(0);
      expect(S3_CONFIG.IMAGE_PATH).not.toStartWith('/');
    });
  });

  describe('FILE_UPLOAD_CONFIG', () => {
    test('should have file upload configuration', () => {
      expect(FILE_UPLOAD_CONFIG).toHaveProperty('MAX_FILE_SIZE');
      expect(FILE_UPLOAD_CONFIG).toHaveProperty('ACCEPTED_FORMATS');
      expect(FILE_UPLOAD_CONFIG).toHaveProperty('REQUIRED_COLUMNS');
      expect(FILE_UPLOAD_CONFIG).toHaveProperty('UPLOAD_TIMEOUT');
    });

    test('should have reasonable file size limit', () => {
      expect(typeof FILE_UPLOAD_CONFIG.MAX_FILE_SIZE).toBe('number');
      expect(FILE_UPLOAD_CONFIG.MAX_FILE_SIZE).toBeGreaterThan(0);
      expect(FILE_UPLOAD_CONFIG.MAX_FILE_SIZE).toBeLessThan(100 * 1024 * 1024); // Less than 100MB
    });

    test('should accept CSV format', () => {
      expect(Array.isArray(FILE_UPLOAD_CONFIG.ACCEPTED_FORMATS)).toBe(true);
      expect(FILE_UPLOAD_CONFIG.ACCEPTED_FORMATS).toContain('text/csv');
    });

    test('should have required CSV columns', () => {
      expect(Array.isArray(FILE_UPLOAD_CONFIG.REQUIRED_COLUMNS)).toBe(true);
      expect(FILE_UPLOAD_CONFIG.REQUIRED_COLUMNS).toContain('ID');
      expect(FILE_UPLOAD_CONFIG.REQUIRED_COLUMNS).toContain('User ID');
      expect(FILE_UPLOAD_CONFIG.REQUIRED_COLUMNS).toContain('Check-In Date');
      expect(FILE_UPLOAD_CONFIG.REQUIRED_COLUMNS).toContain('Check-In Photo');
    });

    test('should have reasonable upload timeout', () => {
      expect(typeof FILE_UPLOAD_CONFIG.UPLOAD_TIMEOUT).toBe('number');
      expect(FILE_UPLOAD_CONFIG.UPLOAD_TIMEOUT).toBeGreaterThan(0);
      expect(FILE_UPLOAD_CONFIG.UPLOAD_TIMEOUT).toBeLessThan(60000); // Less than 1 minute
    });
  });

  describe('CSV_WORKFLOW_CONFIG', () => {
    test('should have workflow configuration', () => {
      expect(CSV_WORKFLOW_CONFIG).toHaveProperty('ALWAYS_SHOW_UPLOAD_FIRST');
      expect(CSV_WORKFLOW_CONFIG).toHaveProperty('ENABLE_SMART_CONTINUATION');
      expect(CSV_WORKFLOW_CONFIG).toHaveProperty('ENABLE_CONFLICT_RESOLUTION');
      expect(CSV_WORKFLOW_CONFIG).toHaveProperty('HASH_ALGORITHM');
      expect(CSV_WORKFLOW_CONFIG).toHaveProperty('METADATA_VERSION');
    });

    test('should have boolean workflow flags', () => {
      expect(typeof CSV_WORKFLOW_CONFIG.ALWAYS_SHOW_UPLOAD_FIRST).toBe('boolean');
      expect(typeof CSV_WORKFLOW_CONFIG.ENABLE_SMART_CONTINUATION).toBe('boolean');
      expect(typeof CSV_WORKFLOW_CONFIG.ENABLE_CONFLICT_RESOLUTION).toBe('boolean');
    });

    test('should have valid hash algorithm', () => {
      expect(typeof CSV_WORKFLOW_CONFIG.HASH_ALGORITHM).toBe('string');
      expect(CSV_WORKFLOW_CONFIG.HASH_ALGORITHM).toBe('simple');
    });

    test('should have valid metadata version', () => {
      expect(typeof CSV_WORKFLOW_CONFIG.METADATA_VERSION).toBe('string');
      expect(CSV_WORKFLOW_CONFIG.METADATA_VERSION).toMatch(/^\d+\.\d+$/);
    });
  });

  describe('Configuration Consistency', () => {
    test('should have consistent file size references', () => {
      const fileSizeInMessage = ERROR_MESSAGES.FILE_TOO_LARGE;
      expect(fileSizeInMessage).toBeTruthy();
      expect(FILE_UPLOAD_CONFIG.MAX_FILE_SIZE).toBeGreaterThan(0);
    });

    test('should have CSV references in multiple configs', () => {
      expect(ERROR_MESSAGES.INVALID_CSV_FORMAT).toContain('CSV');
      expect(FILE_UPLOAD_CONFIG.ACCEPTED_FORMATS).toContain('text/csv');
      expect(FILE_UPLOAD_CONFIG.REQUIRED_COLUMNS.length).toBeGreaterThan(0);
    });

    test('should have workflow config alignment', () => {
      if (CSV_WORKFLOW_CONFIG.ENABLE_SMART_CONTINUATION) {
        expect(CSV_WORKFLOW_CONFIG.HASH_ALGORITHM).toBeTruthy();
        expect(CSV_WORKFLOW_CONFIG.METADATA_VERSION).toBeTruthy();
      }

      if (CSV_WORKFLOW_CONFIG.ENABLE_CONFLICT_RESOLUTION) {
        expect(ERROR_MESSAGES.CONFLICT_DETECTED).toBeTruthy();
        expect(ERROR_MESSAGES.SAME_FILE_DETECTED).toBeTruthy();
      }
    });
  });

  describe('Environment Configuration', () => {
    test('should handle different environments', () => {
      // Test that constants work in test environment
      expect(S3_CONFIG.BASE_URL).toBeTruthy();
      expect(FILE_UPLOAD_CONFIG.MAX_FILE_SIZE).toBeGreaterThan(0);
      expect(Object.keys(ERROR_MESSAGES).length).toBeGreaterThan(0);
    });

    test('should be immutable', () => {
      const originalMaxSize = FILE_UPLOAD_CONFIG.MAX_FILE_SIZE;

      // Attempt to modify (should fail silently or throw in strict mode)
      try {
        (FILE_UPLOAD_CONFIG as any).MAX_FILE_SIZE = 999;
      } catch (error) {
        // Expected in strict mode
      }

      // Should remain unchanged
      expect(FILE_UPLOAD_CONFIG.MAX_FILE_SIZE).toBe(originalMaxSize);
    });
  });

  describe('Type Safety', () => {
    test('should have consistent types', () => {
      // All error messages should be strings
      Object.values(ERROR_MESSAGES).forEach(message => {
        expect(typeof message).toBe('string');
      });

      // Config values should have expected types
      expect(typeof S3_CONFIG.BASE_URL).toBe('string');
      expect(typeof S3_CONFIG.IMAGE_PATH).toBe('string');
      expect(typeof FILE_UPLOAD_CONFIG.MAX_FILE_SIZE).toBe('number');
      expect(Array.isArray(FILE_UPLOAD_CONFIG.ACCEPTED_FORMATS)).toBe(true);
      expect(Array.isArray(FILE_UPLOAD_CONFIG.REQUIRED_COLUMNS)).toBe(true);
    });

    test('should export all expected constants', () => {
      expect(ERROR_MESSAGES).toBeDefined();
      expect(S3_CONFIG).toBeDefined();
      expect(FILE_UPLOAD_CONFIG).toBeDefined();
      expect(CSV_WORKFLOW_CONFIG).toBeDefined();
    });
  });
});
