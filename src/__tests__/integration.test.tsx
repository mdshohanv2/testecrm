/**
 * Integration Tests
 *
 * End-to-end integration tests covering complete user workflows:
 * - CSV upload to audit completion
 * - User navigation and issue flagging
 * - Data persistence and recovery
 * - Export functionality
 * - Reset and cleanup
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import App from '../App';
import { indexedDBManager } from '../utils/indexedDB';

// Mock IndexedDB with more realistic behavior
const mockDB = {
  records: new Map(),
  metadata: null,
  settings: new Map(),
};

jest.mock('../utils/indexedDB', () => ({
  indexedDBManager: {
    init: jest.fn().mockResolvedValue(undefined),
    getAllRecords: jest.fn().mockImplementation(() =>
      Promise.resolve(Array.from(mockDB.records.values()))
    ),
    saveAllRecords: jest.fn().mockImplementation((records) => {
      mockDB.records.clear();
      records.forEach((record: any) => mockDB.records.set(record.id, record));
      return Promise.resolve();
    }),
    updateRecord: jest.fn().mockImplementation((record) => {
      mockDB.records.set(record.id, record);
      return Promise.resolve();
    }),
    getRecordsByUserId: jest.fn().mockImplementation((userId) => {
      const records = Array.from(mockDB.records.values()).filter(
        (record: any) => record.user_id === userId
      );
      return Promise.resolve(records);
    }),
    getAllUserIds: jest.fn().mockImplementation(() => {
      const userIds = Array.from(new Set(
        Array.from(mockDB.records.values()).map((record: any) => record.user_id)
      ));
      return Promise.resolve(userIds.sort());
    }),
    getCSVMetadata: jest.fn().mockImplementation(() =>
      Promise.resolve(mockDB.metadata)
    ),
    saveCSVMetadata: jest.fn().mockImplementation((metadata) => {
      mockDB.metadata = metadata;
      return Promise.resolve();
    }),
    getSetting: jest.fn().mockImplementation((key) =>
      Promise.resolve(mockDB.settings.get(key) || null)
    ),
    saveSetting: jest.fn().mockImplementation((key, value) => {
      if (value === null) {
        mockDB.settings.delete(key);
      } else {
        mockDB.settings.set(key, value);
      }
      return Promise.resolve();
    }),
    clearAll: jest.fn().mockImplementation(() => {
      mockDB.records.clear();
      mockDB.metadata = null;
      mockDB.settings.clear();
      return Promise.resolve();
    }),
    close: jest.fn()
  },
  SETTINGS_KEYS: {
    CURRENT_USER: 'currentUser',
    HAS_CHANGES: 'hasChanges',
    UPLOAD_TIMESTAMP: 'uploadTimestamp'
  }
}));

// Mock ImageReview with more realistic behavior
jest.mock('../components/ImageReview', () => {
  return {
    __esModule: true,
    default: ({ records, currentUserId, onUpdateIssues, onNextUser, onPreviousUser, navigationState }: any) => {
      const currentUserRecords = records.filter((r: any) => r.user_id === currentUserId);

      return (
        <div data-testid="image-review">
          <div data-testid="navigation-header">
            <button
              data-testid="previous-user"
              onClick={onPreviousUser}
              disabled={!navigationState.hasPrevious}
            >
              Previous User
            </button>
            <span data-testid="user-info">
              User ID: {currentUserId} ({navigationState.currentIndex} of {navigationState.totalUsers})
            </span>
            <button
              data-testid="next-user"
              onClick={onNextUser}
              disabled={!navigationState.hasNext}
            >
              Next User
            </button>
          </div>

          <div data-testid="images-grid">
            {currentUserRecords.map((record: any) => (
              <div key={record.id} data-testid={`image-${record.id}`}>
                <img src={`/images/${record.file_name}`} alt={`Check-in ${record.id}`} />
                <div data-testid="issue-buttons">
                  <button
                    data-testid={`irrelevant-${record.id}`}
                    onClick={() => onUpdateIssues(record.id, {
                      ...record.issues,
                      irrelevant: !record.issues?.irrelevant
                    })}
                    style={{
                      backgroundColor: record.issues?.irrelevant ? 'red' : 'blue'
                    }}
                  >
                    Irrelevant
                  </button>
                  <button
                    data-testid={`person-mismatch-${record.id}`}
                    onClick={() => onUpdateIssues(record.id, {
                      ...record.issues,
                      person_mismatch: !record.issues?.person_mismatch
                    })}
                    style={{
                      backgroundColor: record.issues?.person_mismatch ? 'red' : 'blue'
                    }}
                  >
                    Person Mismatch
                  </button>
                  <button
                    data-testid={`screen-${record.id}`}
                    onClick={() => onUpdateIssues(record.id, {
                      ...record.issues,
                      screen: !record.issues?.screen
                    })}
                    style={{
                      backgroundColor: record.issues?.screen ? 'red' : 'blue'
                    }}
                  >
                    Screen
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    },
    clearImageCache: jest.fn()
  };
});

// Sample CSV content for testing
const sampleCSVContent = `ID,User ID,Check-In Date,Check-In Photo
1,user001,2024-12-01,image001.jpg
2,user001,2024-12-02,image002.jpg
3,user002,2024-12-01,image003.jpg
4,user002,2024-12-02,image004.jpg
5,user003,2024-12-01,image005.jpg`;

const createMockFile = (name: string, content: string) => {
  return new File([content], name, { type: 'text/csv' });
};

describe('Integration Tests', () => {
  beforeEach(() => {
    // Clear mock database
    mockDB.records.clear();
    mockDB.metadata = null;
    mockDB.settings.clear();

    jest.clearAllMocks();

    // Mock DOM methods for CSV export
    global.URL.createObjectURL = jest.fn(() => 'mock-url');
    global.URL.revokeObjectURL = jest.fn();

    const mockA = {
      href: '',
      download: '',
      click: jest.fn(),
    };
    jest.spyOn(document, 'createElement').mockImplementation((tag) => {
      if (tag === 'a') return mockA as any;
      // Return a basic mock element for other tags
      return {
        setAttribute: jest.fn(),
        getAttribute: jest.fn(),
        appendChild: jest.fn(),
        removeChild: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
        click: jest.fn(),
        tagName: tag.toUpperCase(),
      } as any;
    });
    jest.spyOn(document.body, 'appendChild').mockImplementation(() => mockA as any);
    jest.spyOn(document.body, 'removeChild').mockImplementation(() => mockA as any);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Complete Audit Workflow', () => {
    test('should complete full audit workflow: upload -> navigate -> flag -> export', async () => {
      const user = userEvent.setup();

      // Step 1: Upload CSV
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Upload CSV File')).toBeInTheDocument();
      });

      const file = createMockFile('test.csv', sampleCSVContent);
      const fileInput = screen.getByRole('button', { name: /choose file/i })
        .parentElement?.querySelector('input[type="file"]') as HTMLInputElement;

      await act(async () => {
        await user.upload(fileInput, file);
      });

      // Should process CSV and show success
      await waitFor(() => {
        expect(screen.getByText(/CSV file uploaded successfully/i)).toBeInTheDocument();
      });

      // Should automatically show main interface
      await waitFor(() => {
        expect(screen.getByTestId('image-review')).toBeInTheDocument();
      });

      // Step 2: Verify initial state
      expect(screen.getByTestId('user-info')).toHaveTextContent('User ID: user001 (1 of 3)');
      expect(screen.getByTestId('image-1')).toBeInTheDocument();
      expect(screen.getByTestId('image-2')).toBeInTheDocument();

      // Step 3: Flag some issues
      await act(async () => {
        await user.click(screen.getByTestId('irrelevant-1'));
      });

      await act(async () => {
        await user.click(screen.getByTestId('person-mismatch-2'));
      });

      // Step 4: Navigate to next user
      await act(async () => {
        await user.click(screen.getByTestId('next-user'));
      });

      expect(screen.getByTestId('user-info')).toHaveTextContent('User ID: user002 (2 of 3)');
      expect(screen.getByTestId('image-3')).toBeInTheDocument();
      expect(screen.getByTestId('image-4')).toBeInTheDocument();

      // Step 5: Flag more issues
      await act(async () => {
        await user.click(screen.getByTestId('screen-3'));
      });

      // Step 6: Navigate to last user
      await act(async () => {
        await user.click(screen.getByTestId('next-user'));
      });

      expect(screen.getByTestId('user-info')).toHaveTextContent('User ID: user003 (3 of 3)');
      expect(screen.getByTestId('image-5')).toBeInTheDocument();

      // Step 7: Export CSV
      expect(screen.getByText('Export to CSV')).toBeInTheDocument();

      await act(async () => {
        await user.click(screen.getByText('Export to CSV'));
      });

      // Should trigger download
      expect(global.URL.createObjectURL).toHaveBeenCalled();
      expect(document.createElement).toHaveBeenCalledWith('a');

      // Verify data integrity
      const allRecords = Array.from(mockDB.records.values());
      expect(allRecords).toHaveLength(5);

      const record1 = allRecords.find((r: any) => r.id === '1');
      const record2 = allRecords.find((r: any) => r.id === '2');
      const record3 = allRecords.find((r: any) => r.id === '3');

      expect(record1?.issues?.irrelevant).toBe(true);
      expect(record2?.issues?.person_mismatch).toBe(true);
      expect(record3?.issues?.screen).toBe(true);
    });

    test('should handle session persistence and recovery', async () => {
      const user = userEvent.setup();

      // Step 1: Upload and make some changes
      render(<App />);

      const file = createMockFile('test.csv', sampleCSVContent);
      const fileInput = screen.getByRole('button', { name: /choose file/i })
        .parentElement?.querySelector('input[type="file"]') as HTMLInputElement;

      await act(async () => {
        await user.upload(fileInput, file);
      });

      await waitFor(() => {
        expect(screen.getByTestId('image-review')).toBeInTheDocument();
      });

      // Make some changes
      await act(async () => {
        await user.click(screen.getByTestId('irrelevant-1'));
      });

      // Step 2: Simulate app restart by re-rendering
      const { unmount } = render(<App />);
      unmount();

      render(<App />);

      // Should show previous session card
      await waitFor(() => {
        expect(screen.getByText('Previous Session Found')).toBeInTheDocument();
      });

      // Step 3: Continue previous session
      await act(async () => {
        await user.click(screen.getByText('Continue Previous Session'));
      });

      await waitFor(() => {
        expect(screen.getByTestId('image-review')).toBeInTheDocument();
      });

      // Should restore previous state
      expect(screen.getByTestId('user-info')).toHaveTextContent('User ID: user001');

      // Changes should be preserved
      const allRecords = Array.from(mockDB.records.values());
      const record1 = allRecords.find((r: any) => r.id === '1');
      expect(record1?.issues?.irrelevant).toBe(true);
    });

    test('should handle complete reset workflow', async () => {
      const user = userEvent.setup();

      // Step 1: Set up data and make changes
      render(<App />);

      const file = createMockFile('test.csv', sampleCSVContent);
      const fileInput = screen.getByRole('button', { name: /choose file/i })
        .parentElement?.querySelector('input[type="file"]') as HTMLInputElement;

      await act(async () => {
        await user.upload(fileInput, file);
      });

      await waitFor(() => {
        expect(screen.getByTestId('image-review')).toBeInTheDocument();
      });

      // Make changes
      await act(async () => {
        await user.click(screen.getByTestId('irrelevant-1'));
      });

      // Step 2: Reset app
      await act(async () => {
        await user.click(screen.getByText('Reset App'));
      });

      expect(screen.getByText('Reset Application?')).toBeInTheDocument();

      await act(async () => {
        await user.click(screen.getByRole('button', { name: /continue/i }));
      });

      expect(screen.getByText('Final Confirmation')).toBeInTheDocument();

      await act(async () => {
        await user.click(screen.getByRole('button', { name: /reset app/i }));
      });

      // Step 3: Should return to upload interface
      await waitFor(() => {
        expect(screen.getByText('Upload CSV File')).toBeInTheDocument();
      });

      // All data should be cleared
      expect(mockDB.records.size).toBe(0);
      expect(mockDB.metadata).toBeNull();
      expect(mockDB.settings.size).toBe(0);
    });
  });

  describe('Error Recovery Scenarios', () => {
    test('should recover from CSV upload errors', async () => {
      const user = userEvent.setup();
      render(<App />);

      // Upload invalid CSV
      const invalidFile = createMockFile('invalid.csv', 'invalid,content');
      const fileInput = screen.getByRole('button', { name: /choose file/i })
        .parentElement?.querySelector('input[type="file"]') as HTMLInputElement;

      await act(async () => {
        await user.upload(fileInput, invalidFile);
      });

      // Should show error
      await waitFor(() => {
        expect(screen.getByText(/No valid records found/i)).toBeInTheDocument();
      });

      // Should still allow new upload
      const validFile = createMockFile('valid.csv', sampleCSVContent);

      await act(async () => {
        await user.upload(fileInput, validFile);
      });

      // Should process successfully
      await waitFor(() => {
        expect(screen.getByTestId('image-review')).toBeInTheDocument();
      });
    });

    test('should handle database errors gracefully', async () => {
      const user = userEvent.setup();

      // Mock database error
      const originalSaveAllRecords = indexedDBManager.saveAllRecords;
      (indexedDBManager.saveAllRecords as jest.Mock).mockRejectedValueOnce(
        new Error('Database error')
      );

      render(<App />);

      const file = createMockFile('test.csv', sampleCSVContent);
      const fileInput = screen.getByRole('button', { name: /choose file/i })
        .parentElement?.querySelector('input[type="file"]') as HTMLInputElement;

      await act(async () => {
        await user.upload(fileInput, file);
      });

      // Should show error message
      await waitFor(() => {
        expect(screen.getByText(/Error processing the CSV file/i)).toBeInTheDocument();
      });

      // Restore original function
      (indexedDBManager.saveAllRecords as jest.Mock).mockImplementation(originalSaveAllRecords);

      // Should be able to retry
      await act(async () => {
        await user.upload(fileInput, file);
      });

      await waitFor(() => {
        expect(screen.getByTestId('image-review')).toBeInTheDocument();
      });
    });
  });

  describe('Data Consistency', () => {
    test('should maintain data consistency across operations', async () => {
      const user = userEvent.setup();
      render(<App />);

      // Upload CSV
      const file = createMockFile('test.csv', sampleCSVContent);
      const fileInput = screen.getByRole('button', { name: /choose file/i })
        .parentElement?.querySelector('input[type="file"]') as HTMLInputElement;

      await act(async () => {
        await user.upload(fileInput, file);
      });

      await waitFor(() => {
        expect(screen.getByTestId('image-review')).toBeInTheDocument();
      });

      // Make multiple changes rapidly
      await act(async () => {
        await user.click(screen.getByTestId('irrelevant-1'));
        await user.click(screen.getByTestId('next-user'));
        await user.click(screen.getByTestId('screen-3'));
        await user.click(screen.getByTestId('previous-user'));
        await user.click(screen.getByTestId('person-mismatch-2'));
      });

      // All changes should be persisted correctly
      const allRecords = Array.from(mockDB.records.values());
      expect(allRecords).toHaveLength(5);

      const record1 = allRecords.find((r: any) => r.id === '1');
      const record2 = allRecords.find((r: any) => r.id === '2');
      const record3 = allRecords.find((r: any) => r.id === '3');

      expect(record1?.issues?.irrelevant).toBe(true);
      expect(record2?.issues?.person_mismatch).toBe(true);
      expect(record3?.issues?.screen).toBe(true);
    });

    test('should handle concurrent user navigation and flagging', async () => {
      const user = userEvent.setup();
      render(<App />);

      const file = createMockFile('test.csv', sampleCSVContent);
      const fileInput = screen.getByRole('button', { name: /choose file/i })
        .parentElement?.querySelector('input[type="file"]') as HTMLInputElement;

      await act(async () => {
        await user.upload(fileInput, file);
      });

      await waitFor(() => {
        expect(screen.getByTestId('image-review')).toBeInTheDocument();
      });

      // Simulate rapid user interactions
      const actions = [
        () => user.click(screen.getByTestId('irrelevant-1')),
        () => user.click(screen.getByTestId('next-user')),
        () => user.click(screen.getByTestId('irrelevant-3')),
        () => user.click(screen.getByTestId('previous-user')),
        () => user.click(screen.getByTestId('screen-2')),
      ];

      // Execute all actions
      await Promise.all(actions.map(action => act(action)));

      // Data should remain consistent
      const allRecords = Array.from(mockDB.records.values());
      expect(allRecords).toHaveLength(5);

      // All records should have valid structure
      allRecords.forEach((record: any) => {
        expect(record).toHaveProperty('id');
        expect(record).toHaveProperty('user_id');
        expect(record).toHaveProperty('check_in_date');
        expect(record).toHaveProperty('file_name');
        expect(record).toHaveProperty('issues');
      });
    });
  });

  describe('Performance Under Load', () => {
    test('should handle large datasets efficiently', async () => {
      const user = userEvent.setup();

      // Create large CSV dataset
      const largeCSVContent = [
        'ID,User ID,Check-In Date,Check-In Photo',
        ...Array.from({ length: 1000 }, (_, i) =>
          `${i + 1},user${(i % 100) + 1},2024-12-01,image${i + 1}.jpg`
        )
      ].join('\n');

      render(<App />);

      const file = createMockFile('large.csv', largeCSVContent);
      const fileInput = screen.getByRole('button', { name: /choose file/i })
        .parentElement?.querySelector('input[type="file"]') as HTMLInputElement;

      const startTime = Date.now();

      await act(async () => {
        await user.upload(fileInput, file);
      });

      await waitFor(() => {
        expect(screen.getByTestId('image-review')).toBeInTheDocument();
      }, { timeout: 10000 });

      const endTime = Date.now();
      const processingTime = endTime - startTime;

      // Should process within reasonable time (10 seconds)
      expect(processingTime).toBeLessThan(10000);

      // Should load correct amount of data
      expect(mockDB.records.size).toBe(1000);

      // Should show correct user count
      expect(screen.getByTestId('user-info')).toHaveTextContent('(1 of 100)');
    });

    test('should maintain responsiveness during bulk operations', async () => {
      const user = userEvent.setup();
      render(<App />);

      // Upload moderate dataset
      const moderateCSVContent = [
        'ID,User ID,Check-In Date,Check-In Photo',
        ...Array.from({ length: 100 }, (_, i) =>
          `${i + 1},user001,2024-12-${String(i % 30 + 1).padStart(2, '0')},image${i + 1}.jpg`
        )
      ].join('\n');

      const file = createMockFile('moderate.csv', moderateCSVContent);
      const fileInput = screen.getByRole('button', { name: /choose file/i })
        .parentElement?.querySelector('input[type="file"]') as HTMLInputElement;

      await act(async () => {
        await user.upload(fileInput, file);
      });

      await waitFor(() => {
        expect(screen.getByTestId('image-review')).toBeInTheDocument();
      });

      // Perform bulk operations and navigation
      const startTime = Date.now();

      await act(async () => {
        // Flag many images rapidly
        for (let i = 1; i <= 10; i++) {
          const button = screen.queryByTestId(`irrelevant-${i}`);
          if (button) {
            await user.click(button);
          }
        }
      });

      const endTime = Date.now();
      const operationTime = endTime - startTime;

      // Should remain responsive (less than 2 seconds for 10 operations)
      expect(operationTime).toBeLessThan(2000);

      // All changes should be persisted
      const flaggedRecords = Array.from(mockDB.records.values()).filter(
        (record: any) => record.issues?.irrelevant
      );
      expect(flaggedRecords.length).toBeGreaterThan(0);
    });
  });
});
