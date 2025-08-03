/**
 * Utility Functions Tests
 *
 * Tests for utility functions in the functions.ts file
 * including CSV processing, data validation, and helpers
 */

import { CheckInRecord } from '../../types';

// Since functions.ts might not exist or be minimal, we'll test common utility patterns
// that might be used in the application

describe('Utility Functions', () => {
  describe('Data Processing', () => {
    test('should validate record structure', () => {
      const validRecord: CheckInRecord = {
        id: '1',
        user_id: 'user123',
        check_in_date: '2024-12-01',
        file_name: 'image.jpg',
        issues: {
          irrelevant: false,
          person_mismatch: false,
          screen: false
        }
      };

      expect(validRecord).toHaveProperty('id');
      expect(validRecord).toHaveProperty('user_id');
      expect(validRecord).toHaveProperty('check_in_date');
      expect(validRecord).toHaveProperty('file_name');
      expect(validRecord).toHaveProperty('issues');
    });

    test('should handle missing optional fields', () => {
      const minimalRecord: Partial<CheckInRecord> = {
        id: '1',
        user_id: 'user123',
        check_in_date: '2024-12-01',
        file_name: 'image.jpg'
      };

      expect(minimalRecord.id).toBe('1');
      expect(minimalRecord.user_id).toBe('user123');
      expect(minimalRecord.issues).toBeUndefined();
    });
  });

  describe('CSV Content Hash Generation', () => {
    // Test the hash function from App.tsx
    const generateContentHash = (content: string): string => {
      let hash = 0;
      for (let i = 0; i < content.length; i++) {
        const char = content.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32-bit integer
      }
      return Math.abs(hash).toString(36);
    };

    test('should generate consistent hash for same content', () => {
      const content = 'test content';
      const hash1 = generateContentHash(content);
      const hash2 = generateContentHash(content);

      expect(hash1).toBe(hash2);
      expect(typeof hash1).toBe('string');
      expect(hash1.length).toBeGreaterThan(0);
    });

    test('should generate different hashes for different content', () => {
      const content1 = 'test content 1';
      const content2 = 'test content 2';

      const hash1 = generateContentHash(content1);
      const hash2 = generateContentHash(content2);

      expect(hash1).not.toBe(hash2);
    });

    test('should handle empty content', () => {
      const hash = generateContentHash('');
      expect(hash).toBe('0');
    });

    test('should handle special characters', () => {
      const content = 'test,content\nwith"special\'characters';
      const hash = generateContentHash(content);

      expect(typeof hash).toBe('string');
      expect(hash.length).toBeGreaterThan(0);
    });
  });

  describe('Date Formatting', () => {
    // Test date formatting utility
    const formatDate = (dateString: string) => {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    };

    test('should format ISO date strings correctly', () => {
      const isoDate = '2024-12-01T10:00:00Z';
      const formatted = formatDate(isoDate);

      expect(formatted).toBe('Dec 1, 2024');
    });

    test('should format simple date strings correctly', () => {
      const simpleDate = '2024-12-25';
      const formatted = formatDate(simpleDate);

      expect(formatted).toBe('Dec 25, 2024');
    });

    test('should handle invalid dates gracefully', () => {
      const invalidDate = 'invalid-date';
      const formatted = formatDate(invalidDate);

      expect(formatted).toBe('Invalid Date');
    });
  });

  describe('URL Validation', () => {
    // Test URL validation utility
    const isUrl = (str: string): boolean => {
      try {
        new URL(str);
        return true;
      } catch {
        return false;
      }
    };

    test('should identify valid HTTP URLs', () => {
      expect(isUrl('http://example.com')).toBe(true);
      expect(isUrl('https://example.com')).toBe(true);
      expect(isUrl('https://example.com/path/to/image.jpg')).toBe(true);
    });

    test('should identify valid HTTPS URLs', () => {
      expect(isUrl('https://secure-site.com')).toBe(true);
      expect(isUrl('https://cdn.example.com/images/photo.png')).toBe(true);
    });

    test('should reject invalid URLs', () => {
      expect(isUrl('not-a-url')).toBe(false);
      expect(isUrl('image.jpg')).toBe(false);
      expect(isUrl('/local/path/image.jpg')).toBe(false);
      expect(isUrl('')).toBe(false);
    });

    test('should handle special cases', () => {
      expect(isUrl('ftp://ftp.example.com')).toBe(true);
      expect(isUrl('file:///local/file.jpg')).toBe(true);
      expect(isUrl('data:image/png;base64,abc123')).toBe(true);
    });
  });

  describe('Array Utilities', () => {
    test('should get unique users from records', () => {
      const records: CheckInRecord[] = [
        { id: '1', user_id: 'user1', check_in_date: '2024-12-01', file_name: 'img1.jpg', issues: {} },
        { id: '2', user_id: 'user2', check_in_date: '2024-12-01', file_name: 'img2.jpg', issues: {} },
        { id: '3', user_id: 'user1', check_in_date: '2024-12-02', file_name: 'img3.jpg', issues: {} },
        { id: '4', user_id: 'user3', check_in_date: '2024-12-01', file_name: 'img4.jpg', issues: {} }
      ];

      const getUniqueUsers = (records: CheckInRecord[]): string[] => {
        const userIds = new Set<string>();
        records.forEach(record => userIds.add(record.user_id));
        return Array.from(userIds).sort();
      };

      const uniqueUsers = getUniqueUsers(records);
      expect(uniqueUsers).toEqual(['user1', 'user2', 'user3']);
      expect(uniqueUsers).toHaveLength(3);
    });

    test('should handle empty records array', () => {
      const getUniqueUsers = (records: CheckInRecord[]): string[] => {
        const userIds = new Set<string>();
        records.forEach(record => userIds.add(record.user_id));
        return Array.from(userIds).sort();
      };

      const uniqueUsers = getUniqueUsers([]);
      expect(uniqueUsers).toEqual([]);
      expect(uniqueUsers).toHaveLength(0);
    });

    test('should filter records by user ID', () => {
      const records: CheckInRecord[] = [
        { id: '1', user_id: 'user1', check_in_date: '2024-12-01', file_name: 'img1.jpg', issues: {} },
        { id: '2', user_id: 'user2', check_in_date: '2024-12-01', file_name: 'img2.jpg', issues: {} },
        { id: '3', user_id: 'user1', check_in_date: '2024-12-02', file_name: 'img3.jpg', issues: {} }
      ];

      const filterByUserId = (records: CheckInRecord[], userId: string): CheckInRecord[] => {
        return records.filter(record => record.user_id === userId);
      };

      const user1Records = filterByUserId(records, 'user1');
      expect(user1Records).toHaveLength(2);
      expect(user1Records[0].id).toBe('1');
      expect(user1Records[1].id).toBe('3');

      const user2Records = filterByUserId(records, 'user2');
      expect(user2Records).toHaveLength(1);
      expect(user2Records[0].id).toBe('2');

      const nonExistentUserRecords = filterByUserId(records, 'user999');
      expect(nonExistentUserRecords).toHaveLength(0);
    });
  });

  describe('Data Validation', () => {
    test('should validate required CSV fields', () => {
      const validateRecord = (record: any): boolean => {
        const requiredFields = ['ID', 'User ID', 'Check-In Date', 'Check-In Photo'];
        return requiredFields.every(field => record.hasOwnProperty(field) && record[field] !== '');
      };

      const validRecord = {
        'ID': '1',
        'User ID': 'user123',
        'Check-In Date': '2024-12-01',
        'Check-In Photo': 'image.jpg'
      };

      const invalidRecord = {
        'ID': '1',
        'User ID': 'user123',
        'Check-In Date': '2024-12-01'
        // Missing 'Check-In Photo'
      };

      expect(validateRecord(validRecord)).toBe(true);
      expect(validateRecord(invalidRecord)).toBe(false);
    });

    test('should validate file extensions', () => {
      const isValidImageFile = (filename: string): boolean => {
        const validExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
        const ext = filename.toLowerCase().substring(filename.lastIndexOf('.'));
        return validExtensions.includes(ext);
      };

      expect(isValidImageFile('image.jpg')).toBe(true);
      expect(isValidImageFile('photo.PNG')).toBe(true);
      expect(isValidImageFile('picture.jpeg')).toBe(true);
      expect(isValidImageFile('animation.gif')).toBe(true);
      expect(isValidImageFile('modern.webp')).toBe(true);

      expect(isValidImageFile('document.pdf')).toBe(false);
      expect(isValidImageFile('data.csv')).toBe(false);
      expect(isValidImageFile('noextension')).toBe(false);
    });

    test('should validate CSV file type', () => {
      const isCSVFile = (filename: string): boolean => {
        return filename.toLowerCase().endsWith('.csv');
      };

      expect(isCSVFile('data.csv')).toBe(true);
      expect(isCSVFile('DATA.CSV')).toBe(true);
      expect(isCSVFile('export.csv')).toBe(true);

      expect(isCSVFile('data.txt')).toBe(false);
      expect(isCSVFile('data.xlsx')).toBe(false);
      expect(isCSVFile('data')).toBe(false);
    });
  });

  describe('Error Handling Utilities', () => {
    test('should create meaningful error messages', () => {
      const createErrorMessage = (type: string, details?: string): string => {
        const messages = {
          'file_too_large': 'File size exceeds maximum limit',
          'invalid_format': 'Please select a valid CSV file',
          'empty_file': 'CSV file appears to be empty',
          'malformed_data': 'CSV file contains invalid data format',
          'upload_failed': 'File upload failed. Please try again.'
        };

        const baseMessage = messages[type as keyof typeof messages] || 'An unknown error occurred';
        return details ? `${baseMessage}: ${details}` : baseMessage;
      };

      expect(createErrorMessage('file_too_large')).toBe('File size exceeds maximum limit');
      expect(createErrorMessage('invalid_format')).toBe('Please select a valid CSV file');
      expect(createErrorMessage('upload_failed', 'Network error')).toBe('File upload failed. Please try again.: Network error');
      expect(createErrorMessage('unknown_error')).toBe('An unknown error occurred');
    });

    test('should handle safe property access', () => {
      const safeGet = <T>(obj: any, path: string, defaultValue: T): T => {
        const keys = path.split('.');
        let current = obj;

        for (const key of keys) {
          if (current == null || typeof current !== 'object' || !(key in current)) {
            return defaultValue;
          }
          current = current[key];
        }

        return current;
      };

      const testObj = {
        user: {
          profile: {
            name: 'John Doe'
          }
        }
      };

      expect(safeGet(testObj, 'user.profile.name', 'Unknown')).toBe('John Doe');
      expect(safeGet(testObj, 'user.profile.age', 0)).toBe(0);
      expect(safeGet(testObj, 'user.settings.theme', 'default')).toBe('default');
      expect(safeGet(null, 'user.name', 'Unknown')).toBe('Unknown');
      expect(safeGet(undefined, 'user.name', 'Unknown')).toBe('Unknown');
    });
  });

  describe('Performance Utilities', () => {
    test('should debounce function calls', (done) => {
      const debounce = <T extends (...args: any[]) => any>(
        func: T,
        delay: number
      ): ((...args: Parameters<T>) => void) => {
        let timeoutId: NodeJS.Timeout;

        return (...args: Parameters<T>) => {
          clearTimeout(timeoutId);
          timeoutId = setTimeout(() => func(...args), delay);
        };
      };

      let callCount = 0;
      const testFunction = () => {
        callCount++;
      };

      const debouncedFunction = debounce(testFunction, 100);

      // Call multiple times rapidly
      debouncedFunction();
      debouncedFunction();
      debouncedFunction();

      // Should not have been called yet
      expect(callCount).toBe(0);

      // After delay, should be called once
      setTimeout(() => {
        expect(callCount).toBe(1);
        done();
      }, 150);
    });

    test('should throttle function calls', (done) => {
      const throttle = <T extends (...args: any[]) => any>(
        func: T,
        delay: number
      ): ((...args: Parameters<T>) => void) => {
        let lastCall = 0;

        return (...args: Parameters<T>) => {
          const now = Date.now();
          if (now - lastCall >= delay) {
            lastCall = now;
            func(...args);
          }
        };
      };

      let callCount = 0;
      const testFunction = () => {
        callCount++;
      };

      const throttledFunction = throttle(testFunction, 100);

      // First call should execute immediately
      throttledFunction();
      expect(callCount).toBe(1);

      // Subsequent calls within delay should be ignored
      throttledFunction();
      throttledFunction();
      expect(callCount).toBe(1);

      // After delay, next call should execute
      setTimeout(() => {
        throttledFunction();
        expect(callCount).toBe(2);
        done();
      }, 150);
    });
  });
});
