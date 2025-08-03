/**
 * Type Definition Tests
 *
 * Tests for TypeScript interfaces and type definitions
 * to ensure type safety and data structure integrity
 */

import { CheckInRecord, CSVMetadata } from '../types';

describe('Type Definitions', () => {
  describe('CheckInRecord Interface', () => {
    test('should have all required properties', () => {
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

      expect(typeof validRecord.id).toBe('string');
      expect(typeof validRecord.user_id).toBe('string');
      expect(typeof validRecord.check_in_date).toBe('string');
      expect(typeof validRecord.file_name).toBe('string');
      expect(typeof validRecord.issues).toBe('object');
    });

    test('should allow optional issues properties', () => {
      const recordWithPartialIssues: CheckInRecord = {
        id: '1',
        user_id: 'user123',
        check_in_date: '2024-12-01',
        file_name: 'image.jpg',
        issues: {
          irrelevant: true
          // person_mismatch and screen are optional
        }
      };

      expect(recordWithPartialIssues.issues).toHaveProperty('irrelevant');
      expect(recordWithPartialIssues.issues.irrelevant).toBe(true);
      expect(recordWithPartialIssues.issues.person_mismatch).toBeUndefined();
      expect(recordWithPartialIssues.issues.screen).toBeUndefined();
    });

    test('should allow undefined issues object', () => {
      const recordWithoutIssues: CheckInRecord = {
        id: '1',
        user_id: 'user123',
        check_in_date: '2024-12-01',
        file_name: 'image.jpg'
        // issues is optional
      };

      expect(recordWithoutIssues.issues).toBeUndefined();
    });

    test('should validate issue boolean types', () => {
      const record: CheckInRecord = {
        id: '1',
        user_id: 'user123',
        check_in_date: '2024-12-01',
        file_name: 'image.jpg',
        issues: {
          irrelevant: true,
          person_mismatch: false,
          screen: true
        }
      };

      expect(typeof record.issues?.irrelevant).toBe('boolean');
      expect(typeof record.issues?.person_mismatch).toBe('boolean');
      expect(typeof record.issues?.screen).toBe('boolean');
    });
  });

  describe('CSVMetadata Interface', () => {
    test('should have all required properties', () => {
      const validMetadata: CSVMetadata = {
        fileName: 'test.csv',
        fileSize: 1024,
        recordCount: 10,
        uploadTimestamp: Date.now(),
        lastModified: Date.now(),
        contentHash: 'abc123'
      };

      expect(validMetadata).toHaveProperty('fileName');
      expect(validMetadata).toHaveProperty('fileSize');
      expect(validMetadata).toHaveProperty('recordCount');
      expect(validMetadata).toHaveProperty('uploadTimestamp');
      expect(validMetadata).toHaveProperty('lastModified');
      expect(validMetadata).toHaveProperty('contentHash');

      expect(typeof validMetadata.fileName).toBe('string');
      expect(typeof validMetadata.fileSize).toBe('number');
      expect(typeof validMetadata.recordCount).toBe('number');
      expect(typeof validMetadata.uploadTimestamp).toBe('number');
      expect(typeof validMetadata.lastModified).toBe('number');
      expect(typeof validMetadata.contentHash).toBe('string');
    });

    test('should validate numeric properties', () => {
      const metadata: CSVMetadata = {
        fileName: 'large-file.csv',
        fileSize: 5242880, // 5MB
        recordCount: 1000,
        uploadTimestamp: 1703980800000, // Dec 30, 2023
        lastModified: 1703980800000,
        contentHash: 'def456'
      };

      expect(metadata.fileSize).toBeGreaterThan(0);
      expect(metadata.recordCount).toBeGreaterThanOrEqual(0);
      expect(metadata.uploadTimestamp).toBeGreaterThan(0);
      expect(metadata.lastModified).toBeGreaterThan(0);
    });

    test('should validate string properties', () => {
      const metadata: CSVMetadata = {
        fileName: 'data.csv',
        fileSize: 100,
        recordCount: 5,
        uploadTimestamp: Date.now(),
        lastModified: Date.now(),
        contentHash: 'hash123'
      };

      expect(metadata.fileName).toMatch(/\.csv$/);
      expect(metadata.contentHash).toHaveLength(7);
      expect(metadata.fileName.length).toBeGreaterThan(0);
      expect(metadata.contentHash.length).toBeGreaterThan(0);
    });
  });

  describe('Type Compatibility', () => {
    test('should work with array operations', () => {
      const records: CheckInRecord[] = [
        {
          id: '1',
          user_id: 'user1',
          check_in_date: '2024-12-01',
          file_name: 'img1.jpg',
          issues: { irrelevant: false, person_mismatch: false, screen: false }
        },
        {
          id: '2',
          user_id: 'user2',
          check_in_date: '2024-12-02',
          file_name: 'img2.jpg',
          issues: { irrelevant: true, person_mismatch: false, screen: false }
        }
      ];

      expect(Array.isArray(records)).toBe(true);
      expect(records).toHaveLength(2);

      const filteredRecords = records.filter(r => r.issues?.irrelevant);
      expect(filteredRecords).toHaveLength(1);
      expect(filteredRecords[0].id).toBe('2');
    });

    test('should work with object spread operations', () => {
      const originalRecord: CheckInRecord = {
        id: '1',
        user_id: 'user123',
        check_in_date: '2024-12-01',
        file_name: 'image.jpg',
        issues: { irrelevant: false, person_mismatch: false, screen: false }
      };

      const updatedRecord: CheckInRecord = {
        ...originalRecord,
        issues: {
          ...originalRecord.issues,
          irrelevant: true
        }
      };

      expect(updatedRecord.id).toBe(originalRecord.id);
      expect(updatedRecord.issues?.irrelevant).toBe(true);
      expect(updatedRecord.issues?.person_mismatch).toBe(false);
      expect(originalRecord.issues?.irrelevant).toBe(false); // Original unchanged
    });

    test('should work with partial updates', () => {
      const record: CheckInRecord = {
        id: '1',
        user_id: 'user123',
        check_in_date: '2024-12-01',
        file_name: 'image.jpg'
      };

      const partialUpdate: Partial<CheckInRecord> = {
        issues: { irrelevant: true, person_mismatch: false, screen: false }
      };

      const updatedRecord: CheckInRecord = { ...record, ...partialUpdate };

      expect(updatedRecord.issues).toBeDefined();
      expect(updatedRecord.issues?.irrelevant).toBe(true);
      expect(updatedRecord.id).toBe('1'); // Other properties preserved
    });
  });

  describe('Edge Cases', () => {
    test('should handle empty string values', () => {
      const recordWithEmptyStrings: CheckInRecord = {
        id: '',
        user_id: '',
        check_in_date: '',
        file_name: ''
      };

      expect(typeof recordWithEmptyStrings.id).toBe('string');
      expect(typeof recordWithEmptyStrings.user_id).toBe('string');
      expect(recordWithEmptyStrings.id).toHaveLength(0);
      expect(recordWithEmptyStrings.user_id).toHaveLength(0);
    });

    test('should handle zero values in metadata', () => {
      const metadataWithZeros: CSVMetadata = {
        fileName: 'empty.csv',
        fileSize: 0,
        recordCount: 0,
        uploadTimestamp: 0,
        lastModified: 0,
        contentHash: '0'
      };

      expect(metadataWithZeros.fileSize).toBe(0);
      expect(metadataWithZeros.recordCount).toBe(0);
      expect(metadataWithZeros.uploadTimestamp).toBe(0);
      expect(metadataWithZeros.lastModified).toBe(0);
    });

    test('should handle nested object access safely', () => {
      const recordWithoutIssues: CheckInRecord = {
        id: '1',
        user_id: 'user123',
        check_in_date: '2024-12-01',
        file_name: 'image.jpg'
      };

      // Safe access with optional chaining
      expect(recordWithoutIssues.issues?.irrelevant).toBeUndefined();
      expect(recordWithoutIssues.issues?.person_mismatch).toBeUndefined();
      expect(recordWithoutIssues.issues?.screen).toBeUndefined();
    });
  });

  describe('Type Guards and Validation', () => {
    test('should validate record structure', () => {
      const isValidRecord = (obj: any): obj is CheckInRecord => {
        return (
          typeof obj === 'object' &&
          typeof obj.id === 'string' &&
          typeof obj.user_id === 'string' &&
          typeof obj.check_in_date === 'string' &&
          typeof obj.file_name === 'string' &&
          (obj.issues === undefined || typeof obj.issues === 'object')
        );
      };

      const validRecord = {
        id: '1',
        user_id: 'user123',
        check_in_date: '2024-12-01',
        file_name: 'image.jpg'
      };

      const invalidRecord = {
        id: 123, // Should be string
        user_id: 'user123',
        check_in_date: '2024-12-01'
        // Missing file_name
      };

      expect(isValidRecord(validRecord)).toBe(true);
      expect(isValidRecord(invalidRecord)).toBe(false);
    });

    test('should validate metadata structure', () => {
      const isValidMetadata = (obj: any): obj is CSVMetadata => {
        return (
          typeof obj === 'object' &&
          typeof obj.fileName === 'string' &&
          typeof obj.fileSize === 'number' &&
          typeof obj.recordCount === 'number' &&
          typeof obj.uploadTimestamp === 'number' &&
          typeof obj.lastModified === 'number' &&
          typeof obj.contentHash === 'string'
        );
      };

      const validMetadata = {
        fileName: 'test.csv',
        fileSize: 1024,
        recordCount: 10,
        uploadTimestamp: Date.now(),
        lastModified: Date.now(),
        contentHash: 'abc123'
      };

      const invalidMetadata = {
        fileName: 'test.csv',
        fileSize: '1024', // Should be number
        recordCount: 10
        // Missing required fields
      };

      expect(isValidMetadata(validMetadata)).toBe(true);
      expect(isValidMetadata(invalidMetadata)).toBe(false);
    });
  });
});
