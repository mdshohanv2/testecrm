/**
 * App Component Tests
 *
 * Comprehensive tests for the main App component including:
 * - Component rendering
 * - State management
 * - CSV upload functionality
 * - User navigation
 * - Button interactions
 * - IndexedDB integration
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import App from '../App';
import { indexedDBManager } from '../utils/indexedDB';
import { CheckInRecord, CSVMetadata } from '../types';

// Mock IndexedDB
jest.mock('../utils/indexedDB', () => ({
  indexedDBManager: {
    init: jest.fn().mockResolvedValue(undefined),
    getAllRecords: jest.fn().mockResolvedValue([]),
    saveAllRecords: jest.fn().mockResolvedValue(undefined),
    updateRecord: jest.fn().mockResolvedValue(undefined),
    getRecordsByUserId: jest.fn().mockResolvedValue([]),
    getAllUserIds: jest.fn().mockResolvedValue([]),
    getCSVMetadata: jest.fn().mockResolvedValue(null),
    saveCSVMetadata: jest.fn().mockResolvedValue(undefined),
    getSetting: jest.fn().mockResolvedValue(null),
    saveSetting: jest.fn().mockResolvedValue(undefined),
    clearAll: jest.fn().mockResolvedValue(undefined),
    close: jest.fn()
  },
  SETTINGS_KEYS: {
    CURRENT_USER: 'currentUser',
    HAS_CHANGES: 'hasChanges',
    UPLOAD_TIMESTAMP: 'uploadTimestamp'
  }
}));

// Mock ImageReview component
jest.mock('../components/ImageReview', () => {
  return {
    __esModule: true,
    default: ({ currentUserId, onUpdateIssues, onNextUser, onPreviousUser, navigationState }: any) => (
      <div data-testid="image-review">
        <div data-testid="current-user-id">{currentUserId}</div>
        <button data-testid="previous-user" onClick={onPreviousUser} disabled={!navigationState.hasPrevious}>
          Previous User
        </button>
        <button data-testid="next-user" onClick={onNextUser} disabled={!navigationState.hasNext}>
          Next User
        </button>
        <button
          data-testid="flag-irrelevant"
          onClick={() => onUpdateIssues('test-id', { irrelevant: true })}
        >
          Flag Irrelevant
        </button>
      </div>
    ),
    clearImageCache: jest.fn()
  };
});

// Mock file for testing
const createMockFile = (name: string, content: string, type: string = 'text/csv') => {
  const file = new File([content], name, { type });
  return file;
};

// Sample test data
const sampleCSVContent = `ID,User ID,Check-In Date,Check-In Photo
1,user123,2024-12-01,image1.jpg
2,user123,2024-12-02,image2.jpg
3,user456,2024-12-01,image3.jpg`;

const sampleRecords: CheckInRecord[] = [
  {
    id: '1',
    user_id: 'user123',
    check_in_date: '2024-12-01',
    file_name: 'image1.jpg',
    issues: { irrelevant: false, person_mismatch: false, screen: false }
  },
  {
    id: '2',
    user_id: 'user123',
    check_in_date: '2024-12-02',
    file_name: 'image2.jpg',
    issues: { irrelevant: false, person_mismatch: false, screen: false }
  },
  {
    id: '3',
    user_id: 'user456',
    check_in_date: '2024-12-01',
    file_name: 'image3.jpg',
    issues: { irrelevant: false, person_mismatch: false, screen: false }
  }
];

const sampleCSVMetadata: CSVMetadata = {
  fileName: 'test.csv',
  fileSize: 1024,
  recordCount: 3,
  uploadTimestamp: Date.now(),
  lastModified: Date.now(),
  contentHash: 'abc123'
};

describe('App Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Initial Rendering', () => {
    test('should render loading state initially', async () => {
      render(<App />);

      expect(screen.getByText('Loading...')).toBeInTheDocument();
    });

    test('should show upload interface when no data exists', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('eCRM Check-in Audit System')).toBeInTheDocument();
        expect(screen.getByText('Upload CSV File')).toBeInTheDocument();
      });
    });

    test('should show previous session card when data exists', async () => {
      (indexedDBManager.getAllRecords as jest.Mock).mockResolvedValue(sampleRecords);
      (indexedDBManager.getCSVMetadata as jest.Mock).mockResolvedValue(sampleCSVMetadata);
      (indexedDBManager.getSetting as jest.Mock).mockImplementation((key: string) => {
        if (key === 'currentUser') return Promise.resolve('user123');
        if (key === 'hasChanges') return Promise.resolve(false);
        return Promise.resolve(null);
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Previous Session Found')).toBeInTheDocument();
        expect(screen.getByText('Continue Previous Session')).toBeInTheDocument();
        expect(screen.getByText('Upload New CSV')).toBeInTheDocument();
      });
    });
  });

  describe('CSV Upload Functionality', () => {
    test('should handle CSV file upload via drag and drop', async () => {
      const user = userEvent.setup();
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Upload CSV File')).toBeInTheDocument();
      });

      const file = createMockFile('test.csv', sampleCSVContent);
      const uploadArea = screen.getByText('Upload CSV File').closest('div');

      await act(async () => {
        fireEvent.drop(uploadArea!, {
          dataTransfer: {
            files: [file]
          }
        });
      });

      await waitFor(() => {
        expect(indexedDBManager.saveAllRecords).toHaveBeenCalledWith(
          expect.arrayContaining([
            expect.objectContaining({ user_id: 'user123' }),
            expect.objectContaining({ user_id: 'user456' })
          ])
        );
      });
    });

    test('should handle CSV file upload via file picker', async () => {
      const user = userEvent.setup();
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Choose File')).toBeInTheDocument();
      });

      const file = createMockFile('test.csv', sampleCSVContent);
      const fileInput = screen.getByRole('button', { name: /choose file/i })
        .parentElement?.querySelector('input[type="file"]') as HTMLInputElement;

      await act(async () => {
        await user.upload(fileInput, file);
      });

      await waitFor(() => {
        expect(indexedDBManager.saveAllRecords).toHaveBeenCalled();
      });
    });

    test('should show error for invalid CSV format', async () => {
      const user = userEvent.setup();
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Choose File')).toBeInTheDocument();
      });

      const invalidFile = createMockFile('test.txt', 'invalid content', 'text/plain');
      const fileInput = screen.getByRole('button', { name: /choose file/i })
        .parentElement?.querySelector('input[type="file"]') as HTMLInputElement;

      await act(async () => {
        await user.upload(fileInput, invalidFile);
      });

      await waitFor(() => {
        expect(screen.getByText(/Please select a CSV file/i)).toBeInTheDocument();
      });
    });

    test('should show error for empty CSV file', async () => {
      const user = userEvent.setup();
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Choose File')).toBeInTheDocument();
      });

      const emptyFile = createMockFile('empty.csv', '');
      const fileInput = screen.getByRole('button', { name: /choose file/i })
        .parentElement?.querySelector('input[type="file"]') as HTMLInputElement;

      await act(async () => {
        await user.upload(fileInput, emptyFile);
      });

      await waitFor(() => {
        expect(screen.getByText(/No valid records found in the CSV file/i)).toBeInTheDocument();
      });
    });
  });

  describe('Session Management', () => {
    test('should continue previous session when clicked', async () => {
      const user = userEvent.setup();
      (indexedDBManager.getAllRecords as jest.Mock).mockResolvedValue(sampleRecords);
      (indexedDBManager.getCSVMetadata as jest.Mock).mockResolvedValue(sampleCSVMetadata);
      (indexedDBManager.getSetting as jest.Mock).mockImplementation((key: string) => {
        if (key === 'currentUser') return Promise.resolve('user123');
        return Promise.resolve(null);
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Continue Previous Session')).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(screen.getByText('Continue Previous Session'));
      });

      await waitFor(() => {
        expect(screen.getByTestId('image-review')).toBeInTheDocument();
      });
    });

    test('should clear session when "Upload New CSV" is clicked', async () => {
      const user = userEvent.setup();
      (indexedDBManager.getAllRecords as jest.Mock).mockResolvedValue(sampleRecords);
      (indexedDBManager.getCSVMetadata as jest.Mock).mockResolvedValue(sampleCSVMetadata);

      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Upload New CSV')).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(screen.getByText('Upload New CSV'));
      });

      expect(indexedDBManager.clearAll).toHaveBeenCalled();
    });
  });

  describe('User Navigation', () => {
    beforeEach(() => {
      (indexedDBManager.getAllRecords as jest.Mock).mockResolvedValue(sampleRecords);
      (indexedDBManager.getCSVMetadata as jest.Mock).mockResolvedValue(sampleCSVMetadata);
      (indexedDBManager.getSetting as jest.Mock).mockImplementation((key: string) => {
        if (key === 'currentUser') return Promise.resolve('user123');
        return Promise.resolve(null);
      });
    });

    test('should navigate to next user', async () => {
      const user = userEvent.setup();
      render(<App />);

      // Continue previous session
      await waitFor(() => {
        expect(screen.getByText('Continue Previous Session')).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(screen.getByText('Continue Previous Session'));
      });

      await waitFor(() => {
        expect(screen.getByTestId('image-review')).toBeInTheDocument();
      });

      // Click next user
      const nextButton = screen.getByTestId('next-user');
      await act(async () => {
        await user.click(nextButton);
      });

      // Should save current user setting
      expect(indexedDBManager.saveSetting).toHaveBeenCalledWith('currentUser', expect.any(String));
    });

    test('should navigate to previous user', async () => {
      const user = userEvent.setup();
      (indexedDBManager.getSetting as jest.Mock).mockImplementation((key: string) => {
        if (key === 'currentUser') return Promise.resolve('user456'); // Start with second user
        return Promise.resolve(null);
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Continue Previous Session')).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(screen.getByText('Continue Previous Session'));
      });

      await waitFor(() => {
        expect(screen.getByTestId('image-review')).toBeInTheDocument();
      });

      const previousButton = screen.getByTestId('previous-user');
      await act(async () => {
        await user.click(previousButton);
      });

      expect(indexedDBManager.saveSetting).toHaveBeenCalledWith('currentUser', expect.any(String));
    });
  });

  describe('Issue Flagging', () => {
    beforeEach(() => {
      (indexedDBManager.getAllRecords as jest.Mock).mockResolvedValue(sampleRecords);
      (indexedDBManager.getCSVMetadata as jest.Mock).mockResolvedValue(sampleCSVMetadata);
      (indexedDBManager.getSetting as jest.Mock).mockImplementation((key: string) => {
        if (key === 'currentUser') return Promise.resolve('user123');
        return Promise.resolve(null);
      });
    });

    test('should flag image as irrelevant', async () => {
      const user = userEvent.setup();
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Continue Previous Session')).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(screen.getByText('Continue Previous Session'));
      });

      await waitFor(() => {
        expect(screen.getByTestId('image-review')).toBeInTheDocument();
      });

      const flagButton = screen.getByTestId('flag-irrelevant');
      await act(async () => {
        await user.click(flagButton);
      });

      // Should update record in IndexedDB
      await waitFor(() => {
        expect(indexedDBManager.updateRecord).toHaveBeenCalledWith(
          expect.objectContaining({
            id: '1',
            issues: expect.objectContaining({ irrelevant: true })
          })
        );
      });
    });
  });

  describe('Export Functionality', () => {
    beforeEach(() => {
      // Clean up any existing DOM elements
      document.body.innerHTML = '';

      (indexedDBManager.getAllRecords as jest.Mock).mockResolvedValue(sampleRecords);
      (indexedDBManager.getCSVMetadata as jest.Mock).mockResolvedValue(sampleCSVMetadata);
      (indexedDBManager.getSetting as jest.Mock).mockImplementation((key: string) => {
        if (key === 'currentUser') return Promise.resolve('user123');
        if (key === 'hasChanges') return Promise.resolve(true);
        return Promise.resolve(null);
      });

      // Mock URL.createObjectURL and related methods
      global.URL.createObjectURL = jest.fn(() => 'mock-url');
      global.URL.revokeObjectURL = jest.fn();

      // Mock document.createElement and click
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
      // Clean up DOM
      document.body.innerHTML = '';
    });

    test('should export CSV when Export button is clicked', async () => {
      const user = userEvent.setup();
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Continue Previous Session')).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(screen.getByText('Continue Previous Session'));
      });

      await waitFor(() => {
        expect(screen.getByText('Export to CSV')).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(screen.getByText('Export to CSV'));
      });

      expect(global.URL.createObjectURL).toHaveBeenCalled();
      expect(document.createElement).toHaveBeenCalledWith('a');
    });
  });

  describe('Reset Functionality', () => {
    beforeEach(() => {
      (indexedDBManager.getAllRecords as jest.Mock).mockResolvedValue(sampleRecords);
      (indexedDBManager.getCSVMetadata as jest.Mock).mockResolvedValue(sampleCSVMetadata);
      (indexedDBManager.getSetting as jest.Mock).mockImplementation((key: string) => {
        if (key === 'currentUser') return Promise.resolve('user123');
        if (key === 'hasChanges') return Promise.resolve(true);
        return Promise.resolve(null);
      });
    });

    test('should show reset confirmation dialog', async () => {
      const user = userEvent.setup();
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Continue Previous Session')).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(screen.getByText('Continue Previous Session'));
      });

      await waitFor(() => {
        expect(screen.getByText('Reset App')).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(screen.getByText('Reset App'));
      });

      await waitFor(() => {
        expect(screen.getByText('Reset Application?')).toBeInTheDocument();
      });
    });

    test('should proceed through both confirmation dialogs', async () => {
      const user = userEvent.setup();
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Continue Previous Session')).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(screen.getByText('Continue Previous Session'));
      });

      await waitFor(() => {
        expect(screen.getByText('Reset App')).toBeInTheDocument();
      });

      // First dialog
      await act(async () => {
        await user.click(screen.getByText('Reset App'));
      });

      await waitFor(() => {
        expect(screen.getByText('Reset Application?')).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(screen.getByRole('button', { name: /continue/i }));
      });

      // Second dialog
      await waitFor(() => {
        expect(screen.getByText('Final Confirmation')).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(screen.getByRole('button', { name: /reset app/i }));
      });

      // Should clear all data
      expect(indexedDBManager.clearAll).toHaveBeenCalled();
    });

    test('should cancel reset on first dialog', async () => {
      const user = userEvent.setup();
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Continue Previous Session')).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(screen.getByText('Continue Previous Session'));
      });

      await waitFor(() => {
        expect(screen.getByText('Reset App')).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(screen.getByText('Reset App'));
      });

      await waitFor(() => {
        expect(screen.getByText('Reset Application?')).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(screen.getByRole('button', { name: /cancel/i }));
      });

      // Should not clear data
      expect(indexedDBManager.clearAll).not.toHaveBeenCalled();
      await waitFor(() => {
        expect(screen.queryByText('Reset Application?')).not.toBeInTheDocument();
      });
    });
  });

  describe('Error Handling', () => {
    test('should handle IndexedDB initialization errors', async () => {
      (indexedDBManager.getAllRecords as jest.Mock).mockRejectedValue(new Error('DB Error'));

      render(<App />);

      // Should still render upload interface despite error
      await waitFor(() => {
        expect(screen.getByText('Upload CSV File')).toBeInTheDocument();
      });
    });

    test('should handle CSV processing errors', async () => {
      const user = userEvent.setup();
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Choose File')).toBeInTheDocument();
      });

      const malformedCSV = createMockFile('test.csv', 'invalid,csv,data\nwith,missing,columns');
      const fileInput = screen.getByRole('button', { name: /choose file/i })
        .parentElement?.querySelector('input[type="file"]') as HTMLInputElement;

      await act(async () => {
        await user.upload(fileInput, malformedCSV);
      });

      await waitFor(() => {
        expect(screen.getByText(/No valid records found/i)).toBeInTheDocument();
      });
    });
  });

  describe('Performance', () => {
    test('should handle large datasets efficiently', async () => {
      const largeDataset = Array.from({ length: 1000 }, (_, i) => ({
        id: `test-${i}`,
        user_id: `user${i % 100}`,
        check_in_date: '2024-12-01',
        file_name: `image${i}.jpg`,
        issues: { irrelevant: false, person_mismatch: false, screen: false }
      }));

      (indexedDBManager.getAllRecords as jest.Mock).mockResolvedValue(largeDataset);
      (indexedDBManager.getCSVMetadata as jest.Mock).mockResolvedValue(sampleCSVMetadata);

      const startTime = Date.now();
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Previous Session Found')).toBeInTheDocument();
      });

      const endTime = Date.now();

      // Should render within reasonable time
      expect(endTime - startTime).toBeLessThan(5000);
    });
  });
});
